import {createUSBConnection,DeviceSelectionMode} from '@microbit/microbit-connection/usb'
import {Channel} from './channel.mjs'

const filter={usbVendorId:0x0d28,usbProductId:0x0204}
const lost='S’ha perdut la connexió USB. Comprova el cable.'
const wrong='No ha respost el receptor USB v4.2. Instal·la el programa amb els blocs o copia el fitxer .hex a MICROBIT.'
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

// WebUSB can expose DAPLink serial on devices without the Web Serial API.
// This path never invokes flash or reset.
async function dapLink(create,signal,chosen){
  const usb=create({deviceSelectionMode:DeviceSelectionMode.AlwaysAsk,pauseOnHidden:false,logging:{log(){},event(){},error(){}}})
  const receive=({data})=>link.receive(data)
  const ended=()=>link.close()
  const status=({status})=>{if(status!=='Connected')ended()}
  const events={status,serialreset:ended,backgrounderror:ended,serialdata:receive}
  const link=new Channel('usb','micro:bit V2 · USB',text=>usb.serialWrite(text),async()=>{
    for(const [name,fn] of Object.entries(events))usb.removeEventListener(name,fn)
    try{await usb.disconnect()}finally{usb.dispose()}
  },()=>usb.status==='Connected')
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
  const id=ticket(),expected=(halt?'HALTED:':'B42:')+id
  const failure=halt?stopped:wrong
  let remove,timeout,retry,buf='',finished=false
  const cancelled=()=>link.close()
  try{
    check(signal)
    signal.addEventListener('abort',cancelled,{once:true})
    await new Promise((resolve,reject)=>{
      remove=link.listen(data=>{
        buf+=data
        while(buf.includes('\n')){
          const cut=buf.indexOf('\n')
          const line=buf.slice(0,cut).replace(/\r$/,'')
          buf=buf.slice(cut+1)
          if(line===expected){finished=true;resolve();return}
          if(halt&&line==='I2C:'+id)reject(Error('Error de comunicació amb els motors. Apaga el robot.'))
        }
        if(buf.length>64)buf=buf.slice(-64)
      },()=>reject(Error(halt?stopped:lost)))
      timeout=setTimeout(()=>reject(Error(failure)),halt?1200:4200)
      function send(){
        if(finished||signal.aborted)return
        link.write((halt?'HALT:':'B?')+id).then(()=>{
          if(!halt&&!finished)retry=setTimeout(send,500)
        },()=>reject(Error(halt?stopped:lost)))
      }
      send()
    })
  }finally{
    finished=true
    clearTimeout(timeout)
    clearTimeout(retry)
    remove?.()
    signal.removeEventListener('abort',cancelled)
  }
}

export async function openCable(signal,chosen=()=>{},nav=navigator,create=createUSBConnection){
  check(signal)
  const link=typeof nav.serial?.requestPort==='function'
    ?await serialPort(nav.serial,signal,chosen)
    :await dapLink(create,signal,chosen)
  try{
    await request(link,signal)
    check(signal)
    if(!link.connected)throw Error(lost)
    return link
  }catch(e){link.close();throw e}
}

export async function stopByCable(board){
  if(!board.wired)throw Error(stopped)
  const link=board.link
  try{await request(link,new AbortController().signal,true)}
  catch(e){if(board.link===link)board.disconnect();throw e}
}
