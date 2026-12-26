// Playwright with a radio double. Real movement is also checked with the
// MakeCode receiver and both simulated I2C protocols in check.mjs.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {advance,centre,scan,command} from './steering.mjs'
const original=centre()
assert.equal(scan(original).cm,71)
advance(original,'F',30,1)
assert.ok(scan(original).cm<71)
advance(original,'L',30,1)
assert.ok(original.a<0)
for(const v of [0,5,61,99,-30,NaN,'20',20.5])assert.throws(()=>command('F',v))
for(const op of ['F','B','L','R','G','H'])assert.equal(command(op,30),op+'30'+'W02'.repeat(40))
for(const op of ['','E','N','F01','S','toString'])assert.throws(()=>command(op,35))

function radio(){
  const device=Object.assign(new EventTarget(),{name:'BBC micro:bit [blai]'})
  const tx=Object.assign(new EventTarget(),{properties:{notify:true},async startNotifications(){window.listeners++}})
  window.calls=window.listeners=0
  window.lines=[]
  window.testMode='normal'
  window.opened=false
  window.running=false
  let timer,reply
  const stop=()=>{clearTimeout(timer);clearTimeout(reply);window.opened=window.running=false}
  const echo=s=>{
    if(!device.gatt.connected)return
    for(const fragment of [s.slice(0,2),s.slice(2)+'\n']){
      tx.value=new DataView(new TextEncoder().encode(fragment).buffer)
      tx.dispatchEvent(new Event('characteristicvaluechanged'))
    }
  }
  window.pressB=()=>{stop();echo('STOPPED')}
  window.lose=()=>device.gatt.disconnect()
  const rx={properties:{write:true},async writeValueWithResponse(payload){
    const s=new TextDecoder().decode(payload).trimEnd()
    window.lines.push(s)
    if(s==='LIVE4'||s==='LIVE4P'){
      if(window.opened){echo('BUSY');return}
      window.opened=true
      if(window.testMode==='slow')reply=setTimeout(()=>echo('READY4'),130)
      else echo(s==='LIVE4P'?'READY4P':'READY4')
    }else if(s==='!')echo('~10:24')
    else if(s==='STOP4'){
      stop()
      if(window.testMode!=='noStop')echo('STOPPED')
    }else if(s==='DONE4'){
      stop()
      echo('DONE')
    }else if(s[0]===':'){
      if(!window.opened)throw Error('Order outside LIVE4')
      const id=s.slice(1,3)
      if(s[3]==='W'||s[3]==='N'){
        if(s[3]==='W'&&!s.endsWith('W02'))throw Error('Unbounded movement')
        window.running=s[3]==='W'
        echo('@'+id)
        timer=setTimeout(()=>{window.running=false;echo('='+id)},200)
      }else if(s[3]==='D')echo('='+id+':1:147')
      else echo('='+id)
    }else if(s.startsWith('END')&&window.testMode==='noEnd')echo('ERR')
    else echo(s)
  }}
  device.gatt={
    connected:false,
    async connect(){
      this.connected=true
      return {async getPrimaryService(){return {async getCharacteristics(){return [tx,rx]}}}}
    },
    disconnect(){stop();this.connected=false;device.dispatchEvent(new Event('gattserverdisconnected'))}
  }
  Object.defineProperty(navigator,'bluetooth',{value:{async requestDevice(){
    window.calls++
    if(window.testMode==='denied')throw new DOMException('Denied','NotAllowedError')
    return device
  }}})
}
const browser=await chromium.launch({executablePath:process.env.CHROME})
const url=process.env.URL||pathToFileURL('dist/BlaiBot.html').href
const errors=[]
async function setup(w,h,bt=true){
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:true})
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>errors.push(e.message))
  if(bt)await p.addInitScript(radio)
  else await p.addInitScript(()=>Object.defineProperties(navigator,{bluetooth:{value:undefined},platform:{value:'MacIntel'},maxTouchPoints:{value:5}}))
  return p
}
async function point(p,selector){
  const box=await p.locator(selector).boundingBox()
  return {x:box.x+box.width/2,y:box.y+box.height/2}
}
async function touch(p){
  const cdp=await p.context().newCDPSession(p)
  return async(type,...selectors)=>{
    const points=await Promise.all(selectors.map(s=>point(p,s)))
    await cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points.map((pt,i)=>({...pt,id:i+1}))})
  }
}
try{
  const c=await setup(820,1080,false)
  await c.goto(url)
  await c.click('#toRemote')
  await c.waitForSelector('#padSpeed')
  assert.equal(await c.getAttribute('#padSim','aria-pressed'),'true')
  await c.click('#padReal')
  assert.ok(await c.isVisible('#appleSteps'))
  assert.match(await c.innerText('#appleAction'),/comandament/)
  await c.click('#robot .close')
  await c.click('#padSpeaker .speak')
  await c.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  const tap=await touch(c)
  const pos=()=>c.getAttribute('#padUnit','transform')
  const start=await pos()
  await tap('Start','[data-drive=F]')
  await c.waitForFunction(()=>document.querySelector('#padRoute').getAttribute('points').includes(' '))
  await tap('End')
  const end=await pos()
  assert.notEqual(start,end)
  await c.waitForTimeout(100)
  assert.equal(end,await pos())
  await c.click('#padScan')
  assert.match(await c.innerText('#padDistance'),/cm/)
  assert.ok(await c.locator('#padRay').evaluate(path=>getComputedStyle(path).display!=='none'&&path.getTotalLength()>0))
  await c.click('#padLights')
  assert.ok(await c.isVisible('#padLightCones'))
  await c.click('#padHorn')
  await c.waitForSelector('#padHorn:enabled')
  await c.click('#padReset')
  assert.equal(await pos(),start)
  await c.keyboard.down('ArrowLeft')
  await c.waitForTimeout(95)
  await c.keyboard.up('ArrowLeft')
  assert.notEqual(await pos(),start)
  for(const [w,h] of [[320,568],[375,812],[393,852],[768,1024],[820,1180],[1024,768],[1280,800]]){
    await c.setViewportSize({width:w,height:h})
    assert.ok(await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.ok(await c.locator('#directions button').evaluateAll(ns=>ns.every(n=>n.offsetHeight>=44&&n.scrollWidth<=n.clientWidth+1)))
  }
  await c.close()

  const p=await setup(820,1080)
  const tapPad=await touch(p)
  const waitMoving=()=>p.waitForFunction(()=>window.running)
  const waitStopped=async()=>{
    await p.waitForSelector('#padSpeed:enabled')
    assert.ok(!await p.evaluate(()=>window.running||window.opened))
    assert.ok(!await p.isVisible('#directions .pressed'))
  }
  const lines=()=>p.evaluate(()=>window.lines.filter(x=>x!=='!'))
  const clear=mode=>p.evaluate(m=>{window.lines=[];window.testMode=m},mode||'normal')
  const arm=async()=>{
    await p.click('#padReal')
    await p.click('#armConfirm')
    await p.waitForSelector('#padReal[aria-pressed=true]')
  }
  await p.goto(url+'#taller')
  await p.click('#sendNow')
  assert.ok(await p.isVisible('#sendChoice'))
  await p.click('#useBluetooth')
  await p.waitForSelector('#delivery[data-state=sent]')
  assert.deepEqual(await lines(),['BEGIN3','+F35W10S00','END9'])
  assert.deepEqual(await p.locator('#delivery kbd').allTextContents(),['A','B'])
  await p.click('#sendNow')
  await p.waitForSelector('#sendNow:enabled')
  assert.equal(await p.evaluate(()=>window.calls),1)
  await p.click('#toRemote')
  await clear()
  await arm()
  assert.deepEqual(await lines(),[])
  assert.equal(await p.evaluate(()=>window.calls),1)
  const F='[data-drive=F]'
  await tapPad('Start',F)
  await waitMoving()
  await p.waitForFunction(()=>window.lines.includes(':02W02'))
  await tapPad('End')
  await waitStopped()
  assert.deepEqual((await lines()).slice(0,4),['LIVE4',':00F30',':01W02',':02W02'])
  assert.equal((await lines()).at(-1),'STOP4')
  assert.equal(await p.evaluate(()=>window.listeners),1)
  for(const ending of ['Cancel','outside','two','blur','Escape','space','button','hidden']){
    await clear()
    if(ending==='button'||ending==='Escape'||ending==='space'){
      await p.keyboard.down('ArrowRight')
      await waitMoving()
      if(ending==='button')await p.click('#padStop')
      else await p.keyboard.press(ending==='space'?'Space':'Escape')
      await p.keyboard.up('ArrowRight')
    }else{
      await tapPad('Start',F)
      await waitMoving()
      if(ending==='outside')await tapPad('Move','[data-drive=L]')
      if(ending==='two')await tapPad('Start',F,'[data-drive=R]')
      if(ending==='blur')await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
      if(ending==='hidden')await p.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))
        delete document.hidden
      })
      if(ending!=='Cancel')await p.waitForFunction(()=>window.lines.includes('STOP4'))
      await tapPad(ending==='Cancel'?'Cancel':'End')
    }
    await waitStopped()
    assert.equal((await lines()).at(-1),'STOP4',ending)
    assert.equal((await lines()).filter(x=>x==='LIVE4').length,1)
    if(ending==='hidden')await arm()
  }
  await clear('slow')
  await tapPad('Start',F)
  await p.waitForFunction(()=>window.lines.includes('LIVE4'))
  await tapPad('End')
  await waitStopped()
  assert.deepEqual(await lines(),['LIVE4','STOP4'])
  await clear()
  for(const [id,line] of [['Lights',':00Q07'],['Lights',':00Q00'],['Horn',':00N04'],['Scan',':00D20']]){
    await p.click('#pad'+id)
    await waitStopped()
    assert.ok((await lines()).includes(line))
  }
  assert.equal(await p.innerText('#padDistance'),'14,7 cm')
  assert.equal(await p.evaluate(()=>window.calls),1)
  // Keep the key down beyond the hold limit. Keyboard auto-repeat must not
  // start another movement after the controller has requested a stop.
  await clear()
  await p.keyboard.down('ArrowUp')
  await waitMoving()
  await p.waitForFunction(()=>window.lines.includes('STOP4'),null,{timeout:10000})
  await waitStopped()
  await p.keyboard.down('ArrowUp')
  await p.keyboard.up('ArrowUp')
  assert.equal((await lines()).filter(x=>x==='LIVE4').length,1)
  assert.equal((await lines()).at(-1),'STOP4')
  assert.ok((await lines()).filter(x=>x.endsWith('W02')).length<=40)
  await p.evaluate(()=>{const slider=document.querySelector('#padSpeed');slider.value='55';slider.dispatchEvent(new Event('input'))})
  await clear('noStop')
  await tapPad('Start','[data-drive=H]')
  await waitMoving()
  await tapPad('End')
  await waitStopped()
  assert.ok((await lines()).includes(':00H55'))
  assert.equal((await lines()).filter(s=>s==='STOP4').length,1)
  assert.equal(await p.getAttribute('#padSim','aria-pressed'),'true')
  assert.ok(await p.isVisible('#padWarning'))
  for(const event of ['lose','pressB']){
    await clear()
    await arm()
    await p.keyboard.down('ArrowDown')
    await waitMoving()
    await p.evaluate(name=>window[name](),event)
    await waitStopped()
    await p.keyboard.up('ArrowDown')
    await p.waitForSelector('#padSim[aria-pressed=true]')
    assert.ok(await p.isVisible('#padWarning'))
    const saved=await lines()
    await p.keyboard.press('ArrowDown')
    assert.deepEqual(await lines(),saved)
  }
  await arm()
  await p.keyboard.down('ArrowDown')
  await waitMoving()
  await p.evaluate(()=>{location.hash='taller'})
  await p.waitForSelector('#sendNow:enabled')
  await p.keyboard.up('ArrowDown')
  assert.ok(!await p.evaluate(()=>window.running))
  await clear()
  await p.click('#connectRobot')
  await p.waitForSelector('#robotTools.connected')
  assert.deepEqual(await lines(),[])
  await clear('noEnd')
  await p.click('#sendNow')
  await p.waitForSelector('#delivery[data-state=error]')
  assert.equal(await p.innerText('#connectRobot'),'Connecta')
  assert.equal(await p.locator('#delivery kbd').count(),0)
  await clear('denied')
  await p.click('#sendNow')
  await p.waitForFunction(()=>document.querySelector('#deliveryText').textContent.includes('permís'))
  await p.close()
  assert.deepEqual(errors,[])
  console.log('Comandament tàctil i teclat, sonar, gestos, aturada, pèrdua de connexió, botó B i enviament directe OK')
}finally{await browser.close()}
