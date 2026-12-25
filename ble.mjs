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
// CODAL v0.3.5 exposes the Event Service in pairing mode, before MakeCode
// gets to run startUartService(). Its protected MicroBitEvent value can be
// read to let the OS request a bond. Never write events or request DFU.
const events='e95d93af-251d-470a-a062-fa1922dfa9a8'
const eventValue='e95d9775-251d-470a-a062-fa1922dfa9a8'
export function chooseBoard(bluetooth,pairing=false){
  const prefix={namePrefix:'BBC micro:bit'}
  return bluetooth.requestDevice(pairing
    ?{filters:[prefix],optionalServices:[service,events]}
    :{filters:[prefix,{services:[service]}],optionalServices:[service]})
}
const issues={
  link:'No s’ha pogut obrir la connexió. Tanca les altres connexions i comprova la vinculació.',
  timeout:'La placa no ha respost a temps. Hem tancat l’intent. Pots tornar-ho a provar.',
  service:'El canal UART encara no està disponible. Si veus les barres, ves al pas 1 per vincular la placa.',
  channels:'El servei UART és visible, però falta un canal per enviar o rebre. Torna a connectar.',
  notify:'La placa té UART, però el navegador no pot rebre respostes. Revisa la vinculació i els permisos.',
  pairing:'No s’ha pogut comprovar la vinculació. Si veus el tic, espera que desaparegui i prova «Connecta».',
  access:'Cal donar permís de Bluetooth a BlaiBot. Obre la pàgina amb HTTPS.'
}
function issue(stage,cause){
  const denied=cause?.name==='SecurityError'||cause?.name==='NotAllowedError'
  return Object.assign(Error(denied?issues.access:issues[stage]),{stage:denied?'access':stage,cause})
}
function optionalLookup(e){
  if(e?.name!=='NotFoundError'&&e?.name!=='NotSupportedError')throw e
}
const sameId=(item,id)=>item?.uuid?.toLowerCase()===id
async function findService(server,id,check){
  if(typeof server.getPrimaryService==='function'){
    try{
      const result=await server.getPrimaryService(id)
      if(result&&(!result.uuid||sameId(result,id)))return result
    }catch(e){optionalLookup(e)}
  }
  if(typeof server.getPrimaryServices==='function'){
    check()
    try{return (await server.getPrimaryServices()).find(item=>sameId(item,id))}
    catch(e){optionalLookup(e)}
  }
}
async function discover(server,check){
  // Some adapters initially return an incomplete list. Retry discovery once
  // on this connection only. Never retry a write, reconnect or choose a peer.
  for(let attempt=0;attempt<2;attempt++){
    if(attempt)await new Promise(resolve=>setTimeout(resolve,300))
    check()
    if(server.connected===false)throw issue('link')
    const uart=await findService(server,service,check)
    if(uart)return uart
  }
  throw issue('service')
}
const writable=c=>c?.properties?.write||c?.properties?.writeWithoutResponse
const readable=c=>c?.properties?.indicate||c?.properties?.notify
function byProperties(chars){
  const rx=chars.find(writable)
  const tx=chars.find(c=>c!==rx&&readable(c))
  return rx&&tx?{rx,tx}:null
}
async function uartChannels(uart,check){
  let listed=[]
  if(typeof uart.getCharacteristics==='function'){
    try{listed=Array.from(await uart.getCharacteristics()||[])}
    catch(e){optionalLookup(e)}
  }
  // Prefer the actual GATT properties: Nordic and micro:bit swap TX/RX.
  listed=listed.filter(c=>c&&(!c.uuid||channels.some(id=>sameId(c,id))))
  const found=byProperties(listed)
  if(found)return found
  const exact=[]
  for(const id of channels){
    let c=listed.find(item=>sameId(item,id))
    if(typeof uart.getCharacteristic==='function'){
      check()
      try{
        const result=await uart.getCharacteristic(id)
        if(result&&(!result.uuid||sameId(result,id)))c=result
      }catch(e){optionalLookup(e)}
    }
    exact.push(c)
  }
  const recovered=byProperties(exact)
  if(recovered)return recovered
  // Some mobile implementations omit the properties object completely.
  // Only infer direction for the two exact UUIDs, never from list order.
  const [first,second]=exact
  if(!first||!second||first===second)throw issue('channels')
  const [tx,rx]=writable(first)||readable(second)?[second,first]:[first,second]
  if(writable(tx)||readable(rx))throw issue('channels')
  // An explicit read-only or unsupported channel is not a missing property.
  if(!readable(tx)&&(tx.properties?.notify!==undefined||tx.properties?.indicate!==undefined||tx.properties?.read))
    throw issue('channels')
  if(!writable(rx)&&(rx.properties?.write!==undefined||rx.properties?.writeWithoutResponse!==undefined||rx.properties?.read))
    throw issue('channels')
  return {rx,tx}
}
export async function connectUart(gatt,check=()=>{}){
  let stage='link'
  try{
    const server=await gatt.connect()
    check()
    stage='service'
    const uart=await discover(server,check)
    check()
    stage='channels'
    const {rx,tx}=await uartChannels(uart,check)
    if(!writer(rx))throw issue('channels')
    if(typeof tx.startNotifications!=='function'||typeof tx.addEventListener!=='function'||typeof tx.removeEventListener!=='function')
      throw issue('notify')
    return {rx,tx}
  }catch(e){throw e.stage?e:issue(stage,e)}
}

// CODAL delays bonding events. Give the OS and the board time to finish
// after the protected read, or finish early if the board disconnects itself.
function waitForBond(device,signal){
  if(!device.gatt.connected||signal.aborted)return
  return new Promise(resolve=>{
    const timer=setTimeout(done,4500)
    function done(){
      clearTimeout(timer)
      device.removeEventListener?.('gattserverdisconnected',done)
      signal.removeEventListener('abort',done)
      resolve()
    }
    device.addEventListener?.('gattserverdisconnected',done)
    signal.addEventListener('abort',done)
  })
}

// Keep exactly one selected board in this tab. Establishing a connection
// subscribes to UART, but sends no bytes and never starts a program.
export class BoardLink{
  constructor(provider=()=>navigator.bluetooth){
    this.provider=provider
    this.link=null
    this.attempt=null
    this.changed=()=>{}
  }
  get connected(){return !!this.link?.device.gatt.connected}
  get opening(){return !!this.attempt}
  get name(){return this.link?.device.name||'BBC micro:bit'}
  // Pairing is a separate, user-initiated read. Never treat a successful
  // read as proof that the UART receiver is running.
  async pair(onChoose,onResponse,signal){
    if(this.connected)throw Error('La placa ja està connectada.')
    return this.open({pairing:true,onChoose,onResponse,signal})
  }
  async connect(options={}){
    if(this.connected)return this.link
    return this.open(options)
  }
  async open({pairing=false,onChoose=()=>{},onResponse=()=>{},selected,signal}){
    if(signal?.aborted)throw Error('Connexió cancel·lada.')
    if(this.opening)throw Error('Hi ha una connexió en curs. Cancel·la-la abans de tornar-ho a provar.')
    if(this.link)this.disconnect()
    const controller=new AbortController()
    const job=this.attempt={}
    let timer
    // Bluetooth promises can remain pending even after disconnect(). Release
    // the UI immediately. A late result must never own a replacement session.
    const release=(cancelPending=false)=>{
      const {device}=job
      if(!device)return
      const same=other=>other&&(device.gatt===other.gatt||device.id&&device.id===other.id)
      if(same(this.attempt?.device)||same(this.link?.device))return
      // Some browsers can also cancel a connect() before connected turns true.
      try{if(cancelPending||device.gatt.connected)device.gatt.disconnect()}catch{}
    }
    const check=()=>{
      if(this.attempt!==job){
        release()
        throw Error('Connexió cancel·lada.')
      }
    }
    const interrupted=new Promise((_,reject)=>{
      job.cancel=(reason=new DOMException('Connexió cancel·lada.','AbortError'))=>{
        if(this.attempt!==job)return
        this.attempt=null
        reject(reason)
        controller.abort()
        release(true)
      }
    })
    const cancel=()=>job.cancel()
    signal?.addEventListener('abort',cancel,{once:true})
    const start=async()=>{
      const device=selected||await chooseBoard(this.provider(),pairing)
      check()
      if(!device?.gatt)throw issue('link')
      job.device=device
      timer=setTimeout(()=>job.cancel(issue('timeout')),pairing?25000:12000)
      onChoose(device)
      check()
      if(pairing){
        try{
          const server=await device.gatt.connect()
          check()
          const eventService=await findService(server,events,check)
          check()
          if(!eventService)throw issue('pairing')
          const value=await eventService.getCharacteristic(eventValue)
          check()
          if(value.uuid&&!sameId(value,eventValue))throw issue('pairing')
          await value.readValue()
          check()
          clearTimeout(timer)
          onResponse()
          await waitForBond(device,controller.signal)
          return device
        }catch(e){throw issue('pairing',e)}
      }
      const {rx,tx}=await connectUart(device.gatt,check)
      check()
      try{await tx.startNotifications()}catch(e){throw issue('notify',e)}
      return {device,rx,tx}
    }
    try{
      const result=await Promise.race([start(),interrupted])
      check()
      if(pairing)return result
      const {device,rx,tx}=result
      if(!device.gatt.connected)throw issue('link')
      const lost=()=>{if(this.link?.device===device)this.disconnect(true)}
      device.addEventListener?.('gattserverdisconnected',lost)
      this.link={device,rx,tx,lost}
      this.changed('connected')
      return this.link
    }finally{
      clearTimeout(timer)
      signal?.removeEventListener('abort',cancel)
      if(this.attempt===job)this.attempt=null
      release()
    }
  }
  cancelOpening(){this.attempt?.cancel()}
  disconnect(lost=false){
    this.cancelOpening()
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
  if(rx.properties?.write&&typeof rx.writeValueWithResponse==='function')return rx.writeValueWithResponse
  if(rx.properties?.writeWithoutResponse&&typeof rx.writeValueWithoutResponse==='function')return rx.writeValueWithoutResponse
  if(typeof rx.writeValue==='function')return rx.writeValue
  if(rx.properties?.write===undefined&&typeof rx.writeValueWithResponse==='function')return rx.writeValueWithResponse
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
