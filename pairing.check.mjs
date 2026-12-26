// Real browser discovery and chooser using Chromium's emulated Bluetooth adapter.
// No access to nearby hardware, OS trust settings or persistent browser state.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {barHeights,BoardLink,service,connectUart,writeUart} from './ble.mjs'

assert.deepEqual(barHeights('BBC micro:bit [zupit]'),[1,1,4,3,5])
assert.deepEqual(barHeights('BBC micro:bit [TAZOV]'),[5,5,1,2,2])
for(const name of ['BBC micro:bit','BBC micro:bit [blait]','[zupit]','BBC micro:bit [zupit]x'])assert.equal(barHeights(name),null)

const eventService='e95d93af-251d-470a-a062-fa1922dfa9a8'
const eventValue='e95d9775-251d-470a-a062-fa1922dfa9a8'
const indicates='6e400002-b5a3-f393-e0a9-e50e24dcca9e'
const receives='6e400003-b5a3-f393-e0a9-e50e24dcca9e'
const missing=()=>{throw new DOMException('missing','NotFoundError')}
const denied=()=>{throw new DOMException('denied','SecurityError')}
const server=s=>({connected:true,async connect(){return s}})
const tx=Object.assign(new EventTarget(),{uuid:indicates,properties:{indicate:true},async startNotifications(){}})
let writes=0
const rx={uuid:receives,properties:{write:true},async writeValueWithResponse(){writes++}}
const uart={uuid:service.toUpperCase(),async getCharacteristics(){return [rx,tx]}}
const forService=uart=>server({async getPrimaryService(){return uart}})
const fails=stage=>e=>e.stage===stage
await assert.rejects(connectUart(server({getPrimaryService:missing})),fails('service'))
await assert.rejects(connectUart(server({getPrimaryService:denied,getPrimaryServices:()=>[uart]})),fails('access'))
await assert.rejects(connectUart(server({getPrimaryService:missing,getPrimaryServices:()=>[{...uart,uuid:eventService}]})),fails('service'))
await assert.rejects(connectUart(forService({getCharacteristics:()=>[rx]})),fails('channels'))
await assert.rejects(connectUart(forService({getCharacteristics:()=>[tx,{...rx,properties:{read:true}}]})),fails('channels'))
await assert.rejects(connectUart(forService({getCharacteristics:()=>[{...rx,uuid:eventValue},tx]})),fails('channels'))
await assert.rejects(connectUart(forService({getCharacteristics:()=>[rx,{...tx,startNotifications:null}]})),fails('notify'))
assert.deepEqual(await connectUart(server({getPrimaryService:missing,getPrimaryServices:()=>[uart]})),{rx,tx})
let discovery=0
assert.deepEqual(await connectUart(server({getPrimaryService:()=>++discovery===1?missing():uart})),{rx,tx})
assert.equal(discovery,2)
assert.deepEqual(await connectUart(forService({getCharacteristics:()=>[rx],getCharacteristic:id=>id===indicates?tx:rx})),{rx,tx})
const alternateRx={...rx,uuid:indicates},alternateTx=Object.assign(new EventTarget(),{...tx,uuid:receives})
assert.deepEqual(await connectUart(forService({getCharacteristics:()=>[alternateRx,alternateTx]})),{rx:alternateRx,tx:alternateTx})
assert.equal(writes,0)
const basicTx=Object.assign(new EventTarget(),{uuid:indicates.toUpperCase(),async startNotifications(){}})
const basicRx={uuid:receives,async writeValue(){writes++}}
const mobile=await connectUart(forService({getCharacteristics:()=>[basicRx,basicTx]}))
assert.equal(mobile.tx,basicTx)
await writeUart(mobile.rx,new Uint8Array([0]))
assert.equal(writes,1)
let resolveRead,started
const reading=new Promise(resolve=>started=resolve)
const delayed=new Promise(resolve=>resolveRead=resolve)
let closed=0,reads=0
const gatt={
  connected:false,
  connect(){this.connected=true;return this},
  disconnect(){this.connected=false;closed++},
  getPrimaryService(id){
    if(id===service)return missing()
    assert.equal(id,eventService)
    return {getCharacteristic(key){
      assert.equal(key,eventValue)
      return {readValue(){reads++;started();return delayed},writeValue:assert.fail}
    }}
  }
}
const pending=new BoardLink(()=>({requestDevice(options){
  assert.deepEqual(options.optionalServices,[service,eventService])
  return {gatt}
}}))
const readingNow=pending.pair()
await reading
await assert.rejects(pending.connect(),/en curs/)
pending.disconnect()
assert.equal(pending.opening,false)
await assert.rejects(readingNow,{name:'AbortError'})
resolveRead()
assert.equal(pending.connected,false)
assert.equal(reads,1)
assert.equal(closed,1)

// Do not rely on the platform to settle a picker or GATT promise after cancel.
const nextTurn=()=>new Promise(resolve=>setImmediate(resolve))
let chooseLate,respondLate,aborts=0
const lateBoard={gatt:{...gatt,connected:false,disconnect(){
  if(this.connected)gatt.disconnect.call(this)
  else aborts++
},connect(){
  return new Promise(resolve=>{respondLate=()=>{this.connected=true;resolve(this)}})
}}}
const stalled=new BoardLink(()=>({requestDevice:()=>new Promise(r=>chooseLate=r)}))
const picker=stalled.connect({onChoose:assert.fail})
stalled.disconnect()
await assert.rejects(picker,{name:'AbortError'})
const stale=stalled.connect({selected:lateBoard})
chooseLate(lateBoard)
await nextTurn()
assert.equal(stalled.opening,true)
stalled.cancelOpening()
await assert.rejects(stale,{name:'AbortError'})
assert.equal(aborts,1)
respondLate()
await nextTurn()
assert.equal(closed,2)
assert.equal(lateBoard.gatt.connected,false)
assert.equal(stalled.opening,false)

async function retryOnPhone(browser,url,errors){
  const phone=await browser.newPage({viewport:{width:384,height:758},isMobile:true,hasTouch:true,
    userAgent:'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/150.0.0.0 Mobile Safari/537.36'})
  phone.on('pageerror',e=>errors.push(e.message))
  phone.setDefaultTimeout(4500)
  await phone.clock.install()
  await phone.addInitScript(()=>{
    // Hold each connection until we opt to answer. Reuse the very same device.
    const device=Object.assign(new EventTarget(),{name:'BBC micro:bit [blait]'})
    const tx=Object.assign(new EventTarget(),{properties:{notify:true},startNotifications(){window.listens++}})
    const rx={properties:{write:true},writeValue(){window.writes++}}
    window.listens=window.writes=0
    window.answers=[]
    device.gatt={
      connected:false,
      connect(){return new Promise(resolve=>window.answers.push(()=>{this.connected=true;resolve(this)}))},
      getPrimaryService(){return {getCharacteristics:()=>[tx,rx]}},
      disconnect(){this.connected=false;device.dispatchEvent(new Event('gattserverdisconnected'))}
    }
    Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>device}})
  })
  const tap=id=>phone.tap('#'+id)
  try{
    await phone.goto(url+'#vincula')
    await tap('pairBoard')
    await tap('pairCancel')
    assert.match(await phone.innerText('#pairStatus'),/cancel·lat/)
    await tap('goCheck')
    await tap('checkBoard')
    await phone.waitForSelector('#pairCancel')
    await phone.clock.fastForward(12500)
    await phone.waitForSelector('#pairStatus[data-error=true]')
    assert.match(await phone.innerText('#pairStatus'),/^B2/)
    assert.match(await phone.innerText('#systemPair'),/Android.*\[blait\]/)
    await tap('systemDone')
    await tap('checkBoard')
    await tap('pairGuide .close')
    await tap('toRemote')
    await tap('padReal')
    await tap('armConfirm')
    await tap('armCancel')
    await tap('armConfirm')
    await tap('armPad .close')
    await tap('padReal')
    await tap('armConfirm')
    await phone.waitForFunction(()=>window.answers.length===6)
    await phone.evaluate(()=>window.answers[2]())
    assert.equal(await phone.getAttribute('#padSim','aria-pressed'),'true')
    assert.ok(await phone.isVisible('#armCancel'))
    await phone.evaluate(()=>window.answers[5]())
    await phone.waitForSelector('#padReal[aria-pressed=true]')
    await phone.evaluate(()=>{for(const i of [0,1,3,4])window.answers[i]()})
    assert.equal(await phone.innerText('#connectRobot'),'Connectat')
    assert.deepEqual(await phone.evaluate(()=>[window.listens,window.writes]),[1,0])
    await tap('padSim')
    await tap('connectRobot')
    await tap('linkBoard')
    await tap('robot .close')
    await tap('connectRobot')
    await tap('cancelLink')
    await tap('toFree')
    await tap('sendNow')
    if(await phone.isVisible('#sendChoice'))await tap('useBluetooth')
    await tap('cancelLink')
    await tap('liveStart')
    await phone.check('#readyLive')
    await tap('runLive')
    await phone.waitForFunction(()=>window.answers.length===9)
    await tap('stopLive')
    await phone.waitForSelector('#exitLive')
    await phone.evaluate(()=>window.answers.slice(6).forEach(done=>done()))
    assert.equal(await phone.innerText('#connectRobot'),'Connecta')
    assert.deepEqual(await phone.evaluate(()=>[window.listens,window.writes]),[1,0])
    console.log('Android simulat · cancel·lació, temps límit, respostes tardanes i reintent al comandament OK')
  }finally{await phone.close()}
}

// Drive reboot timing and stale service tables without waiting on real hardware.
async function afterPair(browser,url,errors){
  const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4800)
  await p.clock.install()
  await p.addInitScript(({service,eventService,eventValue})=>{
    const state=window.steps={choices:0,opens:0,reads:0,subs:0,writes:[],normalAt:3}
    const tx=Object.assign(new EventTarget(),{properties:{indicate:true},startNotifications(){state.subs++}})
    const rx={properties:{write:true},writeValueWithResponse(bytes){
      const line=new TextDecoder().decode(bytes)
      state.writes.push(line)
      if(!/^B\?[0-9a-f]{8}\n$/.test(line))throw Error('unexpected command')
      for(const value of ['B43:12345678:0\nB4','3:'+line.slice(2,10)+':2\n']){
        tx.value=new TextEncoder().encode(value)
        tx.dispatchEvent(new Event('characteristicvaluechanged'))
      }
    }}
    const device=Object.assign(new EventTarget(),{name:'BBC micro:bit [zupit]'})
    device.gatt={
      connected:false,
      connect(){this.connected=true;state.opens++;return this},
      getPrimaryService(id){
        if(id===service&&state.opens>=state.normalAt)return {uuid:id,getCharacteristics:()=>[rx,tx]}
        if(id===eventService)return {uuid:id,getCharacteristic:uuid=>({
          uuid,readValue(){if(uuid!==eventValue)throw Error('event');state.reads++}
        })}
        throw new DOMException('missing','NotFoundError')
      },
      disconnect(){this.connected=false;device.dispatchEvent(new Event('gattserverdisconnected'))}
    }
    Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>{state.choices++;return device}}})
  },{service,eventService,eventValue})
  const state=()=>p.evaluate(()=>window.steps)
  const start=async()=>{
    await p.goto(url+'#vincula')
    await p.click('#pairBoard')
    await p.waitForFunction(()=>window.steps.reads===1)
    await p.clock.fastForward(4800)
    await p.waitForSelector('#pairWait')
    assert.deepEqual(await p.locator('#waitPattern i.on').evaluateAll(nodes=>[0,1,2,3,4].map(
      i=>nodes.filter(n=>[...n.parentElement.children].indexOf(n)%5===i).length)),[1,1,4,3,5])
  }
  try{
    await start()
    await p.clock.fastForward(9500)
    assert.equal((await state()).opens,1)
    await p.clock.fastForward(5500)
    await p.waitForFunction(()=>window.steps.opens===2)
    await p.clock.fastForward(400)
    await p.waitForFunction(()=>document.querySelector('#pairStatus').textContent.includes('arrencant'))
    await p.clock.fastForward(1500)
    await p.waitForSelector('#pairReady')
    assert.deepEqual(await state(),{choices:1,opens:3,subs:1,reads:1,writes:[],normalAt:3})
    await p.click('#pairProbe')
    await p.waitForFunction(()=>document.querySelector('#readyDetail').textContent.includes('Cutebot Pro V2'))
    assert.equal((await state()).writes.length,1)
    await p.click('#pairDone')
    await p.waitForSelector('#padSpeed')
    await p.click('#connectRobot')
    assert.match(await p.innerText('#probeResult'),/v4\.3.*Cutebot Pro V2/)
    for(const action of ['#pairGuide .close','#pairUsb','#stillBars']){
      await p.reload()
      await start()
      await p.click(action)
      if(action==='#pairUsb')await p.waitForSelector('#cable')
      await p.clock.fastForward(30000)
      assert.deepEqual(await state(),{choices:1,opens:1,reads:1,subs:0,writes:[],normalAt:3})
    }
    await p.reload()
    await start()
    await p.evaluate(()=>window.steps.normalAt=2)
    await p.click('#checkEarly')
    await p.waitForSelector('#pairReady')
    await p.clock.fastForward(22000)
    assert.deepEqual(await state(),{choices:1,opens:2,reads:1,subs:1,writes:[],normalAt:2})
    await p.reload()
    await p.evaluate(()=>window.steps.normalAt=1)
    await p.click('#pairBoard')
    await p.waitForSelector('#pairReady')
    assert.deepEqual(await state(),{choices:1,opens:1,reads:0,subs:1,writes:[],normalAt:1})
    console.log('Reinici després de vincular, patró, comprovació de la mateixa placa, cancel·lació i receptor OK')
  }finally{await p.close()}
}

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-features=WebBluetooth']})
const address='00:00:00:01:02:03',name='BBC micro:bit [blait]'
const url=process.env.URL||pathToFileURL('dist/BlaiBot.html').href
const errors=[],operations=[],prompts=new Set()
try{
  const p=await browser.newPage({viewport:{width:1366,height:768},userAgent:'Mozilla/5.0 (X11; CrOS x86_64 16093.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'})
  const control=await browser.newBrowserCDPSession()
  const tab=await p.context().newCDPSession(p)
  const em=(name,params)=>control.send('BluetoothEmulation.'+name,params)
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7500)
  await em('enable',{state:'powered-on',leSupported:true})
  await tab.send('DeviceAccess.enable')
  const failed=e=>errors.push(e.message)
  control.on('BluetoothEmulation.gattOperationReceived',op=>{
    em('simulateGATTOperationResponse',{...op,code:0}).catch(failed)
  })
  control.on('BluetoothEmulation.characteristicOperationReceived',({characteristicId,type})=>{
    operations.push([type,characteristicId])
    em('simulateCharacteristicOperationResponse',{type,characteristicId,code:0,...(type==='read'?{data:'AAAAAA=='}:{})}).catch(failed)
  })
  tab.on('DeviceAccess.deviceRequestPrompted',({id,devices})=>{
    const mock=devices.find(device=>device.id===address)
    if(!mock||prompts.has(id))return
    prompts.add(id)
    tab.send('DeviceAccess.selectPrompt',{id,deviceId:mock.id}).catch(failed)
  })
  await em('simulatePreconnectedPeripheral',{address,name,manufacturerData:[],knownServiceUuids:[eventService]})
  const events=await em('addService',{address,serviceUuid:eventService})
  const event=await em('addCharacteristic',{...events,characteristicUuid:eventValue,properties:{read:true,notify:true}})
  await p.goto(url+'#vincula')
  await p.waitForSelector('#pairBoard')
  assert.match(await p.textContent('#systemPair'),/Chromebook/)
  assert.equal(prompts.size,0)
  assert.deepEqual(operations,[])
  await p.click('#pairVoice .speak')
  await p.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  await p.click('#pairGuide .close')
  await p.click('#connectRobot')
  await p.waitForSelector('#pairStatus[data-error=true]')
  assert.match(await p.innerText('#pairStatus'),/U1.*UART/)
  assert.equal(await p.innerText('#connectRobot'),'Connecta')
  assert.deepEqual(operations,[])
  await p.click('#goPair')
  await p.click('#pairBoard')
  await p.waitForFunction(()=>document.querySelector('#pairStatus').textContent.includes('ha respost'))
  assert.ok(await p.isVisible('#pairCancel'))
  assert.ok(!await p.isVisible('#checkBoard'))
  await p.waitForSelector('#checkEarly:enabled')
  assert.match(await p.innerText('#pairStatus'),/ha respost/)
  assert.ok(!await p.isVisible('#checkBoard'))
  await p.click('#stillBars')
  assert.ok(await p.isVisible('#systemDone'))
  assert.match(await p.innerText('#systemPair'),/Chromebook/)
  await p.click('#systemDone')
  assert.deepEqual(operations,[['read',event.characteristicId]])
  assert.equal(await p.innerText('#connectRobot'),'Connecta')
  assert.equal(prompts.size,1)
  await p.click('#checkVoice .speak')
  await p.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  for(const [w,h] of [[320,568],[375,812],[768,1024],[1366,768]]){
    await p.setViewportSize({width:w,height:h})
    assert.ok(await p.locator('#pairGuide').evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.clientWidth<=innerWidth))
  }
  // In application mode the same board now exposes UART. A missing
  // characteristic and a missing indication descriptor are different faults.
  const uart=await em('addService',{address,serviceUuid:service})
  const tx=await em('addCharacteristic',{...uart,characteristicUuid:indicates,properties:{indicate:true}})
  await p.click('#checkBoard')
  await p.waitForFunction(()=>document.querySelector('#pairStatus').textContent.startsWith('U2'))
  await em('addCharacteristic',{...uart,characteristicUuid:receives,properties:{write:true,writeWithoutResponse:true}})
  await p.click('#checkBoard')
  await p.waitForFunction(()=>document.querySelector('#pairStatus').textContent.startsWith('U3'))
  await em('addDescriptor',{...tx,descriptorUuid:'00002902-0000-1000-8000-00805f9b34fb'})
  await p.click('#checkBoard')
  await p.waitForSelector('#pairReady')
  assert.deepEqual(operations,[['read',event.characteristicId],['subscribe-to-notifications',tx.characteristicId]])
  assert.equal(prompts.size,1)
  assert.equal(await p.innerText('#connectRobot'),'Connectat')
  await p.click('#pairDone')
  await p.waitForSelector('#padSpeed')
  assert.equal(await p.getAttribute('#padSim','aria-pressed'),'true')
  assert.equal(operations.length,2)
  await p.click('#connectRobot')
  await p.click('#linkBoard')
  assert.equal(await p.innerText('#connectRobot'),'Connecta')
  await p.click('#robot .close')
  await em('removeService',uart)
  await p.click('#padReal')
  await p.click('#armConfirm')
  await p.waitForSelector('#armHelp')
  await p.click('#armHelp')
  assert.match(await p.innerText('#pairStatus'),/U1/)
  await p.click('#pairGuide .close')
  await p.goto(url+'#cor')
  await p.click('#sendNow')
  if(await p.isVisible('#sendChoice'))await p.click('#useBluetooth')
  await p.waitForSelector('#delivery[data-state=error]')
  await p.click('#deliveryHelp')
  assert.match(await p.innerText('#pairStatus'),/U1/)
  assert.equal(await p.innerText('#chosenBoard'),name)
  await p.click('#pairGuide .close')
  await p.click('#liveStart')
  await p.check('#readyLive')
  await p.click('#runLive')
  await p.waitForSelector('#liveHelp')
  await p.click('#liveHelp')
  assert.match(await p.innerText('#pairStatus'),/U1/)
  assert.equal(await p.innerText('#chosenBoard'),name)
  assert.ok(!operations.some(([kind])=>kind==='write'))
  await retryOnPhone(browser,url,errors)
  await afterPair(browser,url,errors)
  assert.deepEqual(errors,[])
  console.log('Chromium Web Bluetooth · vinculació, UART, canals, indicacions, comandament, enviament i directe sense ordres OK')
}finally{await browser.close()}
