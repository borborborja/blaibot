// Browser support is independent of the board and of the USB updater.
// Only use the OS hint to choose instructions, never to deny an available API.
export function connection(nav=navigator,secure=window.isSecureContext){
  const ua=nav.userAgent||''
  const tablet=/iPad/.test(ua)||((nav.platform==='MacIntel'||/Macintosh/.test(ua))&&nav.maxTouchPoints>1)
  const apple=tablet||/iPhone|iPod/.test(ua)
  const device=tablet?'iPad':'iPhone'
  const chrome=/CriOS/.test(ua)
  const available=!!secure&&typeof nav.bluetooth?.requestDevice==='function'
  const usb=!!secure&&typeof nav.usb?.requestDevice==='function'
  return {available,apple,device,chrome,secure,usb}
}

export const service='6e400001-b5a3-f393-e0a9-e50e24dcca9e'
const channels=['6e400002','6e400003'].map(id=>id+service.slice(8))
export function chooseBoard(bluetooth){
  return bluetooth.requestDevice({filters:[{namePrefix:'BBC micro:bit'},{services:[service]}],optionalServices:[service]})
}
export async function connectUart(gatt,missing){
  const server=await gatt.connect()
  let uart
  try{uart=await server.getPrimaryService(service)}
  catch(e){if(e.name==='NotFoundError')throw Error(missing);throw e}
  const chars=[]
  if(typeof uart.getCharacteristics==='function')chars.push(...await uart.getCharacteristics())
  else if(typeof uart.getCharacteristic==='function'){
    // Some mobile implementations can only read one characteristic at a time.
    for(const id of channels)chars.push(await uart.getCharacteristic(id))
  }
  const rx=chars.find(c=>c?.properties?.write||c?.properties?.writeWithoutResponse)
  const tx=chars.find(c=>c?.properties?.indicate||c?.properties?.notify)
  if(!rx||!tx)throw Error(missing)
  if(!writer(rx))throw Error('Aquest navegador no pot enviar ordres a la placa. Prova un altre navegador amb Web Bluetooth.')
  if(typeof tx.startNotifications!=='function'||typeof tx.addEventListener!=='function'||typeof tx.removeEventListener!=='function')
    throw Error('Aquest navegador no pot rebre les confirmacions de la placa. Prova un altre navegador amb Web Bluetooth.')
  return {rx,tx}
}

// Keep exactly one selected board in this tab. Establishing a connection
// subscribes to UART, but sends no bytes and never starts a program.
export class BoardLink{
  constructor(provider=()=>navigator.bluetooth){
    this.provider=provider
    this.link=null
    this.opening=false
    this.generation=0
    this.changed=()=>{}
  }
  get connected(){return !!this.link?.device.gatt.connected}
  get name(){return this.link?.device.name||'BBC micro:bit'}
  async connect(missing='La placa no té el servei UART. Revisa el receptor BlaiBot.',onChoose=()=>{}){
    if(this.connected)return this.link
    if(this.opening)throw Error('Hi ha una connexió en curs.')
    if(this.link)this.disconnect()
    this.opening=true
    const ticket=++this.generation
    let device
    try{
      device=await chooseBoard(this.provider())
      if(ticket!==this.generation)throw Error('Connexió cancel·lada.')
      onChoose()
      if(!device?.gatt)throw Error('El navegador no ha pogut obrir la connexió Bluetooth. Revisa els permisos.')
      const {rx,tx}=await connectUart(device.gatt,missing)
      if(ticket!==this.generation)throw Error('Connexió cancel·lada.')
      await tx.startNotifications()
      if(!device.gatt.connected||ticket!==this.generation)throw Error('S’ha interromput la connexió. Torna a triar la placa.')
      const lost=()=>{if(this.link?.device===device)this.disconnect(true)}
      device.addEventListener?.('gattserverdisconnected',lost)
      this.link={device,rx,tx,lost}
      this.changed('connected')
      return this.link
    }catch(error){
      if(device?.gatt?.connected)device.gatt.disconnect()
      throw error
    }finally{this.opening=false}
  }
  disconnect(lost=false){
    this.generation++
    if(!this.link)return
    const {device,lost:listener}=this.link
    this.link=null
    device.removeEventListener?.('gattserverdisconnected',listener)
    if(device.gatt.connected)device.gatt.disconnect()
    this.changed(lost?'lost':'closed')
  }
}
export const board=new BoardLink()
// Callers supplying the bare Web Bluetooth API retain a one-shot connection.
export const linkFor=target=>target instanceof BoardLink?target:new BoardLink(()=>target)

function writer(rx){
  if(rx.properties.write&&typeof rx.writeValueWithResponse==='function')return rx.writeValueWithResponse
  if(rx.properties.writeWithoutResponse&&typeof rx.writeValueWithoutResponse==='function')return rx.writeValueWithoutResponse
  if(typeof rx.writeValue==='function')return rx.writeValue
}
export async function writeUart(rx,bytes){
  // Select exactly one method before sending. A failed write may already have
  // reached the robot, so never retry it using a different API.
  const method=writer(rx)
  if(method)return method.call(rx,bytes)
  throw Error('Aquest navegador no pot escriure a la placa. Prova un altre navegador amb Web Bluetooth.')
}

export function connectionError(e,live=false){
  if(e?.name==='NotFoundError')return live?'No s’ha pogut seleccionar la placa. Revisa la vinculació i el receptor.':'No s’ha confirmat l’enviament. Revisa la vinculació i el receptor.'
  if(e?.name==='NotAllowedError'||e?.name==='SecurityError')return 'Dona permís de Bluetooth al navegador i a BlaiBot. Obre la pàgina directament amb HTTPS.'
  if(e?.name==='NetworkError')return 'Comprova la placa. Acosta-la, desconnecta les altres aplicacions i revisa la vinculació.'
  return e?.message||'No s’ha pogut connectar. Revisa el Bluetooth i la vinculació de la placa.'
}
