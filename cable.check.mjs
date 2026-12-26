// Real application and MakeCode program, simulated ports. No hardware needed.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {transformSync} from 'esbuild'
import {chromium} from 'playwright'
import MemoryMap from 'nrf-intel-hex'
import {BoardLink} from './ble.mjs'
import {programHex,prepareUpdate} from './receiver.mjs'
import {openCable,stopByCable} from './cable.mjs'
import {upload} from './core.mjs'
import {logoCode,pulseCode} from './transfer.mjs'

const bytes=await readFile('web/BlaiBot.hex')
const firmware=await readFile('firmware/main.ts','utf8')
const original=MemoryMap.fromHex(bytes.toString())
const flash=Buffer.from(original.slicePad(0,512*1024))
const marker='BLAIBOT44['
const start=flash.indexOf(marker)+marker.length
assert.ok(start>marker.length)
assert.equal(flash.subarray(start,start+1500).toString(),'.'.repeat(1500))
const program=async code=>{
  const hex=await programHex(bytes,code)
  const memory=MemoryMap.fromHex(hex)
  const expected=Buffer.from(flash)
  expected.write(code,start)
  assert.deepEqual(Buffer.from(memory.slicePad(0,512*1024)),expected)
  assert.deepEqual(memory.slicePad(0x10001000,64),original.slicePad(0x10001000,64))
  assert.equal(hex.length,bytes.length)
  assert.ok(hex.endsWith(':00000001FF\r\n'))
  return hex
}
const heart=await program('E01'),walk=await program('F35W10S00')
await program('S00'.repeat(99))
await program('E01'.repeat(500))
await program('Z00E01W05E00W05')
for(const bad of ['','E00\n','S00'.repeat(501),'S0','...','Z99','F30:01','M04é','F20\nW01'])await assert.rejects(programHex(bytes,bad))
const damaged=Buffer.from(bytes)
damaged[10]^=1
await assert.rejects(programHex(damaged,'E01'),/image/)
let flashed=0
const target={status:'Connected',initialize(){},connect(){},getBoardVersion:()=>'V2',getDevice:()=>target,
  async flash(source,options){
    flashed++
    assert.equal(options.partial,false)
    assert.equal(await source('V2'),walk)
  }}
const commit=await prepareUpdate(target,bytes,'F35W10S00')
assert.equal(flashed,0)
await commit(()=>{})
await assert.rejects(commit(()=>{}))
assert.equal(flashed,1)
console.log('HEX autònom · 1, 3, 99 i 500 ordres, comprovació independent de la memòria i gravació confirmada OK')

// DAPLink fallback does not flash, accepts a v4.2 reply for this attempt
// and handles serial chunks split across arbitrary byte boundaries.
const handlers=new Map(),written=[]
let boardVersion='V2',disposed=0
const fake={initialize(){},connect(){this.status='Connected'},disconnect(){this.status='Disconnected'},
  getDevice(){return this},getBoardVersion:()=>boardVersion,dispose(){disposed++},flash:assert.fail,
  addEventListener:(event,fn)=>handlers.set(event,fn),
  removeEventListener:(event,fn)=>{if(handlers.get(event)===fn)handlers.delete(event)},
  async serialWrite(data){
    assert.ok(data.endsWith('\n'))
    const line=data.trim()
    written.push(line)
    let reply=line
    if(line.startsWith('B?'))reply='B42:old\nB42:'+line.slice(2)
    if(line.startsWith('HALT:'))reply='HALTED:stale\nHALTED:'+line.slice(5)
    for(const c of reply+'\n')handlers.get('serialdata')({data:c})
  }}
const usb=(signal,chosen)=>openCable(signal,chosen,{},()=>fake)
const board=new BoardLink(assert.fail)
boardVersion='V1'
await assert.rejects(board.connect({usb}),/V2/)
assert.deepEqual(written,[])
boardVersion='V2'
await board.connect({usb})
assert.ok(board.wired)
assert.deepEqual(board.link.info,{version:'v4.2'})
assert.match(written[0],/^B\?[0-9a-f]{8}$/)
await assert.rejects(upload(pulseCode,board),/v4\.4/)
assert.equal(written.length,1)
assert.ok(board.wired)
await upload('E01',board)
assert.deepEqual(written.slice(1),['BEGIN3','+E01','END3'])
await stopByCable(board)
assert.match(written.at(-1),/^HALT:[0-9a-f]{8}$/)
handlers.get('serialreset')()
assert.ok(!board.connected)
assert.equal(handlers.size,0)
await new Promise(r=>setImmediate(r))
assert.equal(disposed,2)
// A freshly plugged-in DAPLink may feed CDC before WebUSB. Only identify
// the receiver while the first bytes are lost. Do not retry program data.
let drop=1088
written.length=0
fake.serialWrite=async text=>{
  assert.match(text,/^B\?[0-9a-f]{8}\n$/)
  written.push(text)
  const data='B43:'+text.slice(2,10)+':1\n'
  if(drop<data.length)handlers.get('serialdata')({data:data.slice(drop)})
  drop=Math.max(0,drop-data.length)
}
await board.connect({usb})
assert.deepEqual(board.link.info,{version:'v4.3',robot:1})
await assert.rejects(upload('E00'.repeat(100),board),/v4\.4/)
assert.ok(board.wired)
assert.ok(written.length>72)
assert.equal(new Set(written).size,1)
await board.disconnect()
assert.equal(handlers.size,0)
console.log('WebUSB simulat · receptor, transmissió, aturada i desconnexió sense cap gravació OK')

// Exercise Web Serial with native streams and the receiver's actual command
// handlers. One profile has both methods so a wrong default is observable.
function installPort(source){
  const both=source.both
  const bare=!!source.bare
  if(bare)source=source.bare
  if(both)source=source.code
  window.btCalls=0
  window.usbCalls=[]
  window.lines=[]
  window.closes=0
  window.mode='normal'
  let inputStream,port,watchdog,handle,line
  const send=s=>{
    if(!inputStream)return
    if(window.mode==='holdChunk'&&s.startsWith('+')){
      window.chunkHeld=true
      return
    }
    for(const chunk of [s.slice(0,1),s.slice(1)])inputStream.enqueue(new TextEncoder().encode(chunk))
  }
  const hw={
    pins:{createBuffer:n=>new Uint8Array(n),setAudioPinEnabled(){},i2cReadNumber:()=>2,i2cWriteBuffer(_,buf){
      if(bare){
        if(buf[1]!==21)throw Error('Bare board received a chassis command')
        return -1
      }
      if(buf[2]===16)window.power=buf[5]+buf[6]
      return 0
    }},
    input:{temperature:()=>23,runningTime:()=>performance.now()|0,onGesture(){},onButtonPressed(){},buttonIsPressed:()=>false,logoIsPressed:()=>!!window.touched,lightLevel:()=>100,soundLevel:()=>0},
    basic:{forever:fn=>watchdog=fn,pause(){}},control:{waitMicros(){}},Button:{},NumberFormat:{},Gesture:{},
    led:{plot(){},unplot(){}},music:{setVolume(){},setBuiltInSpeakerEnabled(){},stopAllSounds(){}},
    bluetooth:{startUartService(){},onBluetoothDisconnected(){},onUartDataReceived(){},uartWriteString(){throw Error('Bluetooth write')}},
    serial:{setRxBufferSize(){},onDataReceived:(_,fn)=>handle=fn,readUntil:()=>line,writeString:send}
  }
  const state=new Function(...Object.keys(hw),source+'\nreturn ()=>({program,live,held,running})')(...Object.values(hw))
  window.receiverState=state
  setInterval(()=>watchdog(),10)
  window.unplug=()=>{inputStream=null;port.dispatchEvent(new Event('disconnect'))}
  const serial={
    async requestPort({filters}){
      usbCalls.push(filters)
      if(window.mode==='cancel')throw new DOMException('Cancel','NotFoundError')
      if(window.mode==='picker')await new Promise(done=>window.accept=done)
      port=Object.assign(new EventTarget(),{
        getInfo:()=>filters[0],
        async open(options){
          if(options.baudRate!==115200)throw Error('Baud rate')
          this.readable=new ReadableStream({start(controller){inputStream=controller}})
          this.writable=new WritableStream({write(bytes){
            line=new TextDecoder().decode(bytes).trimEnd()
            window.lines.push(line)
            if(window.mode==='stale'){send('B42:not-this\n');return}
            if(window.mode==='running'&&(line==='BEGIN3'||line.startsWith('LIVE4'))){send('BUSY\n');return}
            if(window.mode==='wrongStop'&&line.startsWith('HALT:')){send('HALTED:unrelated\n');return}
            if(window.mode==='drop'&&line.startsWith('+')){window.unplug();return}
            handle()
          }})
        },
        async close(){
          if(this.readable.locked||this.writable.locked)throw Error('Stream locked')
          window.closes++
        }
      })
      return port
    }
  }
  const bluetooth=both?{async requestDevice(){
    window.btCalls++
    throw new DOMException('Cancel','NotFoundError')
  }}:undefined
  Object.defineProperties(navigator,{serial:{value:serial},bluetooth:{value:bluetooth},usb:{value:undefined}})
}

const browser=await chromium.launch({executablePath:process.env.CHROME})
const url=process.env.URL||pathToFileURL('dist/BlaiBot.html').href
const errors=[]
try{
  const p=await browser.newPage({viewport:{width:1366,height:768}})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7500)
  await p.addInitScript(installPort,transformSync(firmware,{loader:'ts'}).code)
  const click=id=>p.click('#'+id)
  const choose=async()=>{
    await click('connectCable')
    await p.waitForSelector('#stopCable:visible')
  }
  async function download(name,expected){
    const waiting=p.waitForEvent('download')
    await click('downloadProgram')
    const file=await waiting
    assert.equal(file.suggestedFilename(),name)
    assert.equal(await readFile(await file.path(),'utf8'),expected)
    await file.delete()
  }
  await p.goto(url+'#usb',{timeout:45000})
  await p.waitForSelector('#cable[open]')
  assert.equal(await p.evaluate(()=>usbCalls.length),0)
  assert.ok(await p.isHidden('#flashProgram'))
  await download('BlaiBot-cor.hex',heart)
  await click('cableVoice .speak')
  await p.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  await click('cable .close')
  await click('toFree')
  await p.waitForSelector('#sendNow')
  await click('cableMenu')
  await download('BlaiBot-programa.hex',walk)
  await p.evaluate(()=>window.mode='cancel')
  await click('connectCable')
  await p.waitForSelector('#cableStatus[data-error=true]')
  assert.match(await p.innerText('#cableStatus'),/No has triat/)
  await p.evaluate(()=>window.mode='picker')
  await click('connectCable')
  await click('cancelCable')
  await p.evaluate(()=>{window.mode='stale';window.accept()})
  await click('connectCable')
  await p.waitForFunction(()=>window.lines.length>0)
  await click('cable .close')
  await p.waitForFunction(()=>window.closes===1)
  await click('cableMenu')
  await click('connectCable')
  await p.waitForSelector('#cableStatus[data-error=true]')
  assert.match(await p.innerText('#cableStatus'),/No ha respost el receptor USB v4\.2/)
  await p.waitForFunction(()=>window.closes===2)
  assert.ok(await p.isVisible('#downloadProgram'))
  assert.ok(await p.isHidden('#stopCable'))
  await p.evaluate(()=>window.mode='normal')
  await choose()
  assert.match(await p.innerText('#cableStatus'),/v4\.4.*Cutebot Pro V2/)
  assert.ok(await p.evaluate(()=>lines.every(l=>l.startsWith('B?'))))
  assert.deepEqual(await p.evaluate(()=>usbCalls.at(-1)),[{usbVendorId:0x0d28,usbProductId:0x0204}])
  for(const [width,height] of [[320,600],[385,758],[768,1024],[1366,768]]){
    await p.setViewportSize({width,height})
    assert.ok(await p.locator('#cable').evaluate(e=>e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth))
  }
  await click('sendCable')
  await p.waitForSelector('#delivery[data-state=sent]')
  assert.match(await p.innerText('#deliveryText'),/Enviat per USB/)
  assert.equal(await p.evaluate(()=>receiverState().program),'F35W10S00')
  assert.equal(await p.evaluate(()=>window.power),0)
  await p.evaluate(()=>window.mode='running')
  await click('sendNow')
  await p.waitForSelector('#delivery[data-state=error]')
  assert.match(await p.innerText('#deliveryText'),/Prem Atura o B/)
  assert.ok(await p.isVisible('#stopCable'))
  await click('liveStart')
  await p.check('#readyLive')
  await click('runLive')
  await p.waitForSelector('#exitLive:visible')
  assert.match(await p.innerText('#liveState'),/Prem Atura o B/)
  await click('exitLive')
  await p.evaluate(()=>window.mode='normal')
  await click('stopCable')
  await p.waitForFunction(()=>document.querySelector('#haltNotice').innerText.includes('confirmat'))
  assert.equal(await p.evaluate(()=>receiverState().program),'F35W10S00')
  await click('hideHalt')
  await click('liveStart')
  await p.check('#stepMode')
  await p.check('#readyLive')
  await click('runLive')
  await p.waitForSelector('#stepLive:visible')
  await click('stepLive')
  await p.waitForFunction(()=>document.querySelector('#events').children.length===1)
  await click('resumeLive')
  await p.waitForFunction(()=>window.power>0)
  await click('pauseLive')
  await p.waitForFunction(()=>window.power===0&&receiverState().held)
  await click('resumeLive')
  await p.waitForFunction(()=>window.power>0)
  await p.waitForSelector('#exitLive:visible')
  assert.equal(await p.evaluate(()=>window.power),0)
  assert.match(await p.innerText('#liveState'),/acabat/)
  await click('exitLive')
  await click('liveStart')
  await p.check('#autoMode')
  await p.check('#readyLive')
  await click('runLive')
  await p.waitForFunction(()=>window.power>0)
  await click('stopLive')
  await p.waitForSelector('#exitLive:visible')
  assert.equal(await p.evaluate(()=>window.power),0)
  assert.match(await p.innerText('#liveState'),/confirmat l’aturada/)
  assert.ok(await p.isVisible('#stopCable'))
  await click('exitLive')
  await click('toRemote')
  await click('padReal')
  await click('armConfirm')
  await p.waitForSelector('#padReal[aria-pressed=true]')
  await p.keyboard.down('ArrowUp')
  await p.waitForFunction(()=>window.power>0)
  await p.keyboard.up('ArrowUp')
  await p.waitForFunction(()=>!receiverState().live&&window.power===0)
  assert.equal(await p.evaluate(()=>receiverState().program),'F35W10S00')
  await p.waitForSelector('#stopCable:enabled')
  await p.evaluate(()=>window.mode='wrongStop')
  await click('stopCable')
  await p.waitForSelector('#haltNotice[data-error=true]')
  assert.match(await p.innerText('#haltNotice'),/sense confirmar/)
  assert.ok(await p.isHidden('#stopCable'))
  await click('hideHalt')
  await p.evaluate(()=>window.mode='normal')
  await click('toFree')
  await click('cableMenu')
  await choose()
  await p.evaluate(()=>window.mode='drop')
  await click('sendCable')
  await p.waitForSelector('#delivery[data-state=error]')
  assert.equal(await p.evaluate(()=>receiverState().program),'F35W10S00')
  assert.ok(await p.isHidden('#stopCable'))
  await p.evaluate(()=>window.mode='normal')
  await click('cableMenu')
  await choose()
  await click('cableLive')
  await p.check('#readyLive')
  await p.evaluate(()=>window.unplug())
  await p.waitForSelector('#runLive:disabled')
  assert.equal(await p.isChecked('#readyLive'),false)
  assert.match(await p.innerText('#liveError'),/connexió ha canviat/)
  await p.click('#liveDialog .close')
  await click('toRemote')
  await click('cableMenu')
  await choose()
  await click('useRemote')
  await click('padReal')
  await p.waitForSelector('#armPad[open]')
  await p.evaluate(()=>window.unplug())
  await p.waitForSelector('#armPad',{state:'hidden'})
  assert.equal(await p.getAttribute('#padSim','aria-pressed'),'true')
  const bare=await browser.newPage({viewport:{width:375,height:720}})
  bare.on('pageerror',e=>errors.push(e.message))
  bare.setDefaultTimeout(7500)
  await bare.addInitScript(installPort,{bare:transformSync(firmware,{loader:'ts'}).code})
  await bare.goto(url+'#taller')
  await bare.click('#cableMenu')
  await bare.click('#connectCable')
  await bare.waitForSelector('#cableHeart')
  assert.match(await bare.innerText('#cableStatus'),/v4\.4.*micro:bit sola/)
  assert.ok(await bare.isDisabled('#sendCable')&&await bare.isDisabled('#cableLive'))
  await bare.click('#cableHeart')
  await bare.waitForURL(/#cor$/)
  await bare.click('#cableMenu')
  await bare.click('#sendCable')
  await bare.waitForSelector('#delivery[data-state=sent]')
  assert.equal(await bare.evaluate(()=>receiverState().program),'E01')
  await bare.click('#cableMenu')
  await bare.click('#cableLive')
  await bare.check('#stepMode')
  await bare.check('#readyLive')
  await bare.click('#runLive')
  await bare.click('#stepLive')
  await bare.waitForSelector('#exitLive:visible')
  assert.match(await bare.innerText('#liveState'),/acabat/)
  await bare.click('#exitLive')
  await bare.click('#stopCable')
  await bare.waitForFunction(()=>document.querySelector('#haltNotice').innerText.includes('micro:bit aturat'))
  await bare.click('#hideHalt')
  await bare.click('#cableMenu')
  await bare.click('#cableLogo')
  await bare.waitForSelector('#demoPad')
  await bare.click('#heartVoice .speak')
  await bare.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  await bare.click('#heartVoice .speak')
  for(const [width,height] of [[320,568],[768,1024],[1366,800],[375,758]]){
    await bare.setViewportSize({width,height})
    assert.ok(await bare.evaluate(()=>{
      const box=id=>document.getElementById(id).getBoundingClientRect()
      return document.documentElement.scrollWidth<=innerWidth+1&&box('demoA').right<=box('matrix').left&&
        box('matrix').right<=box('demoB').left&&box('touchPad').bottom<=box('matrix').top+1
    }))
  }
  await bare.click('#demoA')
  await bare.waitForSelector('#matrix[aria-label*=somriu]')
  await bare.click('#touchPad')
  await bare.waitForSelector('#matrix[aria-label*=cor]')
  assert.match(await bare.innerText('#status'),/Toc → cor/)
  await bare.click('#touchLogo')
  await bare.waitForSelector('#matrix[aria-label*=somriu]')
  await bare.click('#demoB')
  await bare.waitForSelector('#test:enabled')
  assert.equal(await bare.evaluate(()=>receiverState().program),'E01')
  await bare.click('#cableMenu')
  const saved=bare.waitForEvent('download')
  await bare.click('#downloadProgram')
  const logoFile=await saved
  assert.equal(logoFile.suggestedFilename(),'BlaiBot-placa.hex')
  const hex=await readFile(await logoFile.path(),'utf8')
  assert.equal(hex,await program(logoCode))
  assert.equal(hex,await readFile('dist/BlaiBot-placa.hex','utf8'))
  await logoFile.delete()
  await bare.click('#sendCable')
  await bare.waitForSelector('#delivery[data-state=sent]')
  assert.equal(await bare.evaluate(()=>receiverState().program),logoCode)
  await bare.click('#liveStart')
  await bare.check('#readyLive')
  await bare.click('#runLive')
  await bare.waitForSelector('#stepLive:visible')
  await bare.evaluate(()=>window.touched=true)
  await bare.click('#stepLive')
  await bare.waitForFunction(()=>document.querySelector('#events').children.length===1)
  assert.match(await bare.innerText('#events'),/logo tocat.*Actiu/i)
  await bare.click('#stepLive')
  await bare.waitForFunction(()=>window.lines.includes(':02E01'))
  await bare.evaluate(()=>window.touched=false)
  await bare.click('#resumeLive')
  await bare.waitForFunction(()=>window.lines.includes(':10E02'))
  await bare.click('#stopLive')
  await bare.waitForSelector('#exitLive:visible')
  await bare.click('#exitLive')
  assert.equal(await bare.evaluate(()=>receiverState().program),logoCode)
  assert.ok(await bare.evaluate(()=>!lines.some(l=>l.includes('F35'))))
  // Keep the same real Web Serial adapter and simulated MakeCode receiver
  // as the child changes layout, crosses a lap in step mode and stops.
  await bare.setViewportSize({width:768,height:960})
  await bare.evaluate(()=>{location.hash='batec'})
  await bare.waitForSelector('#demoPad:visible')
  await bare.click('#toggleHeader')
  await bare.click('#toggleStage')
  assert.ok(await bare.isHidden('header')&&await bare.isHidden('#stage'))
  await bare.click('#deskTools #stopCable')
  await bare.waitForFunction(()=>document.querySelector('#haltNotice').innerText.includes('micro:bit aturat'))
  await bare.click('#hideHalt')
  await bare.click('#sendNow')
  await bare.waitForSelector('#delivery[data-state=sent]')
  assert.equal(await bare.evaluate(()=>receiverState().program),pulseCode)
  await bare.click('#liveStart')
  assert.ok(await bare.isVisible('#loopNotice'))
  await bare.check('#stepMode')
  await bare.check('#readyLive')
  await bare.click('#runLive')
  await bare.waitForSelector('#stepLive:enabled')
  assert.ok(await bare.isVisible('#stopLive'))
  assert.ok(await bare.isHidden('#deskTools'))
  assert.match(await bare.innerText('#stepCaption'),/Volta 1/i)
  for(let i=1;i<=4;i++){
    await bare.click('#stepLive')
    await bare.waitForFunction(i=>document.querySelector('#events').children.length===i&&!document.querySelector('#stepLive').disabled,i)
  }
  assert.match(await bare.innerText('#nextBlock'),/Volta 2/i)
  await bare.click('#resumeLive')
  await bare.waitForFunction(()=>document.querySelector('#events').textContent.includes('Volta 3'))
  await bare.click('#pauseLive')
  await bare.waitForSelector('#resumeLive:visible')
  assert.ok(await bare.evaluate(()=>receiverState().held))
  await bare.click('#stopLive')
  await bare.waitForSelector('#exitLive:visible')
  assert.ok(await bare.evaluate(()=>!receiverState().running&&lines.includes('AGAIN5')&&lines.includes('LIVE5RP')))
  await bare.click('#exitLive')
  assert.ok(await bare.isVisible('#deskTools #stopCable')&&await bare.isHidden('header')&&await bare.isHidden('#stage'))
  await bare.click('#toggleHeader')
  await bare.click('#cableMenu')
  const pulseDownload=bare.waitForEvent('download')
  await bare.click('#downloadProgram')
  const pulseFile=await pulseDownload
  assert.equal(pulseFile.suggestedFilename(),'BlaiBot-batec.hex')
  assert.equal(await readFile(await pulseFile.path(),'utf8'),await program(pulseCode))
  assert.equal(await readFile('dist/BlaiBot-batec.hex','utf8'),await program(pulseCode))
  await pulseFile.delete()
  await bare.click('#cable .close')
  await bare.click('#toFree')
  // The example selector exists on both routes. Wait until the temporary
  // preview has actually closed before changing the workshop's program.
  await bare.waitForSelector('#copyNotice',{state:'hidden'})
  await bare.waitForFunction(()=>document.querySelector('#labTitle').textContent==='Taller lliure')
  bare.once('dialog',d=>d.accept())
  await bare.selectOption('#examples','minute')
  await bare.waitForFunction(()=>document.querySelector('#capacity span').textContent==='120 / 500')
  // Hold an echo after the receiver has staged a fragment. A stop must
  // discard the partial transfer and keep the cable usable for a new one.
  for(const wide of [false,true]){
    if(wide)await bare.click('#toggleHeader')
    else await bare.click('#openRobot')
    await bare.evaluate(()=>{window.mode='holdChunk';window.lines=[];window.chunkHeld=false})
    await bare.click(wide?'#sendNow':'#send')
    await bare.waitForFunction(()=>window.chunkHeld)
    assert.ok(await bare.evaluate(()=>!!document.querySelector('#editor').closest('[inert]')))
    if(wide)await bare.keyboard.press('Escape')
    await bare.click(wide?'#deskTools #stopCable':'header #stopCable')
    await bare.waitForFunction(()=>document.querySelector('#haltNotice').innerText.includes('micro:bit aturat'))
    await bare.waitForSelector('#delivery[data-state=error]')
    assert.match(await bare.innerText('#deliveryText'),/interromput/)
    assert.equal(await bare.evaluate(()=>receiverState().program),pulseCode)
    assert.deepEqual(await bare.evaluate(()=>lines.map(line=>line[0])),['B','+','H'])
    assert.ok(await bare.evaluate(()=>!document.querySelector('#editor').closest('[inert]')))
    await bare.click('#hideHalt')
    if(wide)await bare.click('#toggleHeader')
  }
  await bare.evaluate(()=>{window.mode='normal'})
  await bare.click('#sendNow')
  await bare.waitForSelector('#delivery[data-state=sent]')
  assert.equal(await bare.evaluate(()=>receiverState().program),'E01W10E02W10'.repeat(30))
  assert.ok(await bare.evaluate(()=>lines.includes('END360')))
  console.log('Tauleta USB · programa llarg, Cor sense fi, botó d’aturada i pas a la volta 2 OK')
  await bare.click('#toRemote')
  await bare.click('#padReal')
  assert.ok(await bare.isDisabled('#armConfirm'))
  assert.match(await bare.innerText('#armError'),/Cutebot/)
  await bare.close()
  const dual=await browser.newPage({viewport:{width:820,height:1040},hasTouch:true})
  dual.setDefaultTimeout(7500)
  dual.on('pageerror',e=>errors.push(e.message))
  await dual.addInitScript(installPort,{both:true,code:transformSync(firmware,{loader:'ts'}).code})
  const tap=id=>dual.tap('#'+id)
  const calls=()=>dual.evaluate(()=>[usbCalls.length,btCalls])
  const pref=()=>dual.evaluate(()=>localStorage.getItem('blaiSendVia'))
  await dual.goto(url+'#intermitents',{timeout:45000})
  await tap('sendNow')
  await dual.waitForSelector('#sendChoice[open]')
  assert.deepEqual(await calls(),[0,0])
  assert.ok(await dual.isChecked('#rememberSend'))
  await tap('useUsb')
  await dual.waitForSelector('#cable[open]')
  assert.equal(await pref(),'usb')
  assert.deepEqual(await calls(),[0,0])
  const blinks='M23W03M20W03M13W03M10W03'.repeat(3)
  const file=dual.waitForEvent('download')
  await tap('downloadProgram')
  const downloaded=await file
  assert.equal(await readFile(await downloaded.path(),'utf8'),await program(blinks))
  await downloaded.delete()
  await dual.reload({timeout:45000})
  await dual.waitForSelector('#sendNow[data-method=usb]')
  assert.equal((await dual.innerText('#sendLabel')).trim(),'USB')
  await tap('sendNow')
  await dual.evaluate(()=>window.mode='cancel')
  await tap('connectCable')
  await dual.waitForSelector('#cableStatus[data-error=true]')
  assert.deepEqual(await calls(),[1,0])
  await dual.evaluate(()=>window.mode='normal')
  await tap('connectCable')
  await dual.waitForSelector('#sendCable:enabled')
  await tap('sendCable')
  await dual.waitForSelector('#delivery[data-state=sent]')
  assert.equal(await dual.evaluate(()=>receiverState().program),blinks)
  assert.match(await dual.innerText('#deliveryText'),/Enviat per USB/)
  await tap('sendNow')
  await dual.waitForFunction(()=>lines.filter(line=>line==='END72').length===2)
  assert.deepEqual(await calls(),[2,0])
  await tap('liveStart')
  await dual.check('#stepMode')
  await dual.check('#readyLive')
  await tap('runLive')
  await dual.waitForSelector('#stepLive:enabled')
  await tap('stepLive')
  await dual.waitForFunction(()=>document.querySelector('#events').children.length===1)
  assert.match(await dual.innerText('#events'),/Intermitent dret.*›/)
  await tap('resumeLive')
  await dual.waitForSelector('#exitLive:visible')
  assert.match(await dual.innerText('#events'),/Intermitent esquerre.*›/)
  assert.equal(await dual.locator('#events button').count(),24)
  await tap('exitLive')
  await tap('chooseSend')
  assert.match(await dual.innerText('#methodHint'),/USB connectat/)
  await tap('useBluetooth')
  await dual.waitForFunction(()=>btCalls===1)
  assert.equal(await pref(),'bluetooth')
  assert.deepEqual(await calls(),[2,1])
  await dual.reload({timeout:45000})
  await dual.waitForSelector('#sendNow[data-method=bluetooth]')
  assert.ok(await dual.isVisible('#sendLabel'))
  await tap('sendNow')
  await dual.waitForFunction(()=>btCalls===1)
  assert.deepEqual(await calls(),[0,1])
  await tap('chooseSend')
  await dual.uncheck('#rememberSend')
  await tap('useUsb')
  await dual.waitForSelector('#cable[open]')
  assert.equal(await pref(),'ask')
  await tap('cable .close')
  await tap('sendNow')
  await dual.waitForSelector('#sendChoice[open]')
  assert.equal(await dual.isChecked('#rememberSend'),false)
  assert.deepEqual(await calls(),[0,1])
  await dual.close()
  console.log('Tria i memòria USB/Bluetooth, cancel·lació sense canviar de via, intermitents en HEX, receptor i directe OK')
  assert.deepEqual(errors,[])
  console.log('ChromeOS simulat · .hex, port sèrie, reintent, enviament, bloc a bloc, pausa, comandament, aturada i desconnexió OK')
}finally{await browser.close()}
