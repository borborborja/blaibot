import {createUSBConnection,DeviceSelectionMode} from '@microbit/microbit-connection/usb'
import {Channel} from './channel.mjs'

const filter={usbVendorId:0x0d28,usbProductId:0x0204}
const lost='S’ha perdut la connexió USB. Comprova el cable.'
const wrong='No ha respost el receptor USB v4.2 o posterior. Grava el programa o copia el fitxer .hex a MICROBIT.'
const stopped='Aturada sense confirmar. Prem B o apaga el robot.'
const check=signal=>{if(signal.aborted)throw new DOMException('Connexió cancel·lada.','AbortError')}
const ticket=()=>crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0')

export function cableAvailable(nav=navigator,secure=window.isSecureContext){
  return !!secure&&(typeof nav.serial?.requestPort==='function'||typeof nav.usb?.requestDevice==='function')
}

export function cableError(error){
  if(error?.name==='NotFoundError'||error?.code==='no-device-selected')return 'No has triat cap placa. Pots tornar-hi.'
  if(error?.name==='SecurityError'||error?.name==='NotAllowedError')return 'Dona permís al navegador per fer servir el cable USB.'
  if(error?.code==='device-in-use'||error?.name==='NetworkError'||error?.name==='InvalidStateError')
    return 'No s’ha pogut obrir el port USB. Tanca altres pestanyes o aplicacions que facin servir la placa.'
  if(error?.code==='device-disconnected')return lost
  return error?.name==='Error'?error.message:'Revisa el cable de dades. També pots copiar el fitxer .hex a MICROBIT.'
}

// Web Serial on ChromeOS and desktop. The picker is always opened by a click.
async function serialPort(serial,signal,chosen){
  const port=await serial.requestPort({filters:[filter]})
  check(signal)
  const info=port.getInfo()
  if(info.usbVendorId!==filter.usbVendorId||info.usbProductId!==filter.usbProductId)
    throw Error('Tria el port USB de la micro:bit.')
  chosen()
  await port.open({baudRate:115200,bufferSize:512})
  let reader,writer
  const ended=()=>link.close()
  const link=new Channel('usb','micro:bit V2 · USB',
    text=>writer.write(new TextEncoder().encode(text)),async()=>{
      port.removeEventListener('disconnect',ended)
      await Promise.allSettled([reader?.cancel(),writer?.abort()])
      reader?.releaseLock()
      writer?.releaseLock()
      await port.close()
    },()=>!!port.readable&&!!port.writable)
  try{
    check(signal)
    reader=port.readable.getReader()
    writer=port.writable.getWriter()
    port.addEventListener('disconnect',ended)
    const decoder=new TextDecoder()
    async function read(){
      while(link.connected){
        const {value,done}=await reader.read()
        if(done)break
        link.receive(decoder.decode(value))
      }
    }
    void read().then(ended,ended)
    return link
  }catch(e){link.close();throw e}
}

// The micro:bit Foundation library handles the DAPLink serial bridge.
// We never invoke flash or reset here. A baud-rate change by the bridge
// itself can reboot the board, so require a fresh reply from the receiver.
async function dapLink(create,signal,chosen){
  const usb=create({deviceSelectionMode:DeviceSelectionMode.AlwaysAsk,pauseOnHidden:false,logging:{log(){},event(){},error(){}}})
  const receive=({data})=>link.receive(data)
  const ended=()=>link.close()
  const status=({status})=>{if(status!=='Connected')ended()}
  const events={status,serialreset:ended,backgrounderror:ended,serialdata:receive}
  const link=new Channel('usb','micro:bit V2 · WebUSB',text=>usb.serialWrite(text),async()=>{
    for(const [name,fn] of Object.entries(events))usb.removeEventListener(name,fn)
    try{await usb.disconnect()}finally{usb.dispose()}
  },()=>usb.status==='Connected')
  link.dap=true
  try{
    await usb.initialize()
    check(signal)
    await usb.connect({progress:stage=>{if(stage==='Connecting')chosen()}})
    check(signal)
    if(!usb.getDevice()||usb.getBoardVersion()!=='V2')throw Error('Cal una micro:bit V2. No s’hi ha enviat cap bloc.')
    for(const [name,fn] of Object.entries(events))usb.addEventListener(name,fn)
    return link
  }catch(e){link.close();throw e}
}

// A freshly opened port can contain old replies. Only a response bearing this
// request's id counts. Identification is harmless to repeat while DAPLink boots.
// Never retry a stop, transfer or movement automatically.
async function request(link,signal,halt=false){
  const id=ticket(),wireless=link.kind==='bluetooth'
  const failure=halt?stopped:wireless?'El canal UART està obert, però el receptor no ha respost. Comprova que hi ha BlaiBot v4.4 a la placa.':wrong
  const unavailable=halt?stopped:wireless?'S’ha perdut la connexió Bluetooth.':lost
  let remove,timeout,retry,buf='',finished=false
  let cancel
  try{
    check(signal)
    return await new Promise((resolve,reject)=>{
      cancel=()=>reject(new DOMException('Comprovació cancel·lada.','AbortError'))
      signal.addEventListener('abort',cancel,{once:true})
      remove=link.listen(data=>{
        buf+=data
        while(buf.includes('\n')){
          const cut=buf.indexOf('\n')
          const line=buf.slice(0,cut).replace(/\r$/,'')
          buf=buf.slice(cut+1)
          if(halt){
            if(line==='I2C:'+id)reject(Error('Error de comunicació amb els motors. Apaga el robot.'))
            if(line==='HALTED:'+id||line==='LOCAL:'+id)resolve({local:line.startsWith('LOCAL:')})
          }else if(line==='B42:'+id&&!wireless){
            resolve({version:'v4.2'})
          }else if(/^B4[34]:/.test(line)&&line.slice(4,13)===id+':'&&/^[012]$/.test(line.slice(13))){
            resolve({version:'v4.'+line[2],robot:Number(line[13])})
          }else if(wireless&&line==='ERR'){
            reject(Error('La placa ha respost, però no reconeix la prova. Per veure la versió i detectar el Cutebot, instal·la el receptor v4.4 per USB.'))
          }
        }
        if(buf.length>64)buf=buf.slice(-64)
      },()=>reject(Error(unavailable)))
      timeout=setTimeout(()=>reject(Error(failure)),halt?1200:wireless?3000:link.dap?5600:4200)
      function send(){
        if(finished||signal.aborted)return
        link.write((halt?'HALT:':'B?')+id).then(()=>{
          // On DAPLink the unused CDC endpoint can absorb the first 1088
          // bytes. Repeat only this read-only probe, only while unanswered.
          if(!halt&&!wireless&&!finished)retry=setTimeout(send,link.dap?45:500)
        },()=>reject(Error(unavailable)))
      }
      send()
    })
  }finally{
    finished=true
    clearTimeout(timeout)
    clearTimeout(retry)
    remove?.()
    if(cancel)signal.removeEventListener('abort',cancel)
  }
}

export function receiverStatus(info){
  return 'Receptor '+info.version+' · '+(info.robot===0?'El Cutebot no ha respost en arrencar. Pots fer servir la micro:bit sola.':
    info.robot?'Cutebot Pro V'+info.robot+' detectat.':'Per detectar el Cutebot, actualitza a la v4.4.')
}

export async function identify(link,signal){
  const result=await request(link,signal)
  check(signal)
  link.info=result
  return result
}

// Reuse the board the user has just flashed. Never open a second picker.
export async function checkInstalled(usb){
  const link=new Channel('usb','WebUSB',text=>usb.serialWrite(text),()=>{},()=>usb.status==='Connected')
  const receive=({data})=>link.receive(data)
  const lost=()=>link.close()
  const status=({status})=>{if(status!=='Connected')lost()}
  usb.addEventListener('serialdata',receive)
  usb.addEventListener('status',status)
  try{
    const info=await identify(link,new AbortController().signal)
    if(info.version!=='v4.4')throw Error(wrong)
    return info
  }finally{
    usb.removeEventListener('serialdata',receive)
    usb.removeEventListener('status',status)
    link.close()
  }
}

export const openDapCable=(signal,chosen)=>openCable(signal,chosen,{})
export async function openCable(signal,chosen=()=>{},nav=navigator,create=createUSBConnection){
  check(signal)
  const link=typeof nav.serial?.requestPort==='function'
    ?await serialPort(nav.serial,signal,chosen)
    :await dapLink(create,signal,chosen)
  try{
    await identify(link,signal)
    check(signal)
    if(!link.connected)throw Error(lost)
    return link
  }catch(e){link.close();throw e}
}

export async function stopByCable(board){
  if(!board.wired)throw Error(stopped)
  const link=board.link
  if(link.halting)throw Error('L’aturada ja està en curs.')
  link.halting=true
  link.cancelUpload?.()
  try{return await request(link,new AbortController().signal,true)}
  catch(e){if(board.link===link)board.disconnect();throw e}
  finally{link.halting=false}
}
