// Real browser discovery and chooser using Chromium's emulated Bluetooth adapter.
// No access to nearby hardware, OS trust settings or persistent browser state.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {BoardLink,service,connectUart,writeUart} from './ble.mjs'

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
resolveRead()
await assert.rejects(readingNow)
assert.equal(pending.connected,false)
assert.equal(reads,1)
assert.equal(closed,1)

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
  await p.waitForSelector('#checkBoard:enabled')
  assert.match(await p.innerText('#pairStatus'),/ha respost/)
  assert.deepEqual(operations,[['read',event.characteristicId]])
  assert.equal(await p.innerText('#connectRobot'),'Connecta')
  assert.equal(prompts.size,2)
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
  assert.equal(prompts.size,2)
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
  await p.waitForSelector('#delivery[data-state=error]')
  await p.click('#deliveryHelp')
  assert.match(await p.innerText('#pairStatus'),/U1/)
  await p.click('#pairGuide .close')
  await p.click('#liveStart')
  await p.check('#readyLive')
  await p.click('#runLive')
  await p.waitForSelector('#liveHelp')
  await p.click('#liveHelp')
  assert.match(await p.innerText('#pairStatus'),/U1/)
  assert.ok(!operations.some(([kind])=>kind==='write'))
  assert.deepEqual(errors,[])
  console.log('Chromium Web Bluetooth · vinculació, UART, canals, indicacions, comandament, enviament i directe sense ordres OK')
}finally{await browser.close()}
