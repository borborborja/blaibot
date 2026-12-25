import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

// The browser talks only to these test doubles, even if a real board is nearby.
const browser=await chromium.launch({executablePath:process.env.CHROME})
const base=process.env.URL||pathToFileURL('dist/BlaiBot.html').href
try{
 for(const width of [1280,375]){
  const p=await browser.newPage({viewport:{width,height:820}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
  p.setDefaultTimeout(4500)
  await p.addInitScript(()=>{
    window.framesSent=[]
    window.mode='normal'
    const device=new EventTarget()
    const tx=Object.assign(new EventTarget(),{properties:{notify:true},startNotifications:async()=>{}})
    function emit(text){
      if(!device.gatt.connected)return
      for(const chunk of [text.slice(0,2),text.slice(2)+'\n']){
        tx.value=new DataView(new TextEncoder().encode(chunk).buffer)
        tx.dispatchEvent(new Event('characteristicvaluechanged'))
      }
    }
    let timer
    const rx={properties:{write:true},async writeValueWithResponse(message){
      const line=new TextDecoder().decode(message).trim()
      framesSent.push(line)
      if(line==='LIVE4')emit(mode==='old'?'ERR':'READY4')
      else if(line==='!'){if(mode!=='silent')emit('~500:23')}
      else if(line==='DONE4')emit('DONE')
      else if(line==='STOP4')emit('STOPPED')
      else if(line.startsWith(':')){
        const id=line.slice(1,3)
        const op=line[3]
        if(mode==='bad')emit('=99')
        else if(op==='W'){
          emit('@'+id)
          if(mode!=='silent')timer=setTimeout(()=>emit('='+id),1100)
        }else if(op==='D')emit('='+id+':1:137')
        else emit('='+id)
      }
    }}
    device.gatt={
      connected:false,
      async connect(){
        this.connected=true
        return {async getPrimaryService(){return {async getCharacteristics(){return [tx,rx]}}}}
      },
      disconnect(){
        clearTimeout(timer)
        this.connected=false
        device.dispatchEvent(new Event('gattserverdisconnected'))
      }
    }
    Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>device}})
  })
  const click=id=>p.locator(id).click()
  const run=async(mode='normal',slow=false)=>{
    await p.evaluate(m=>{window.mode=m;window.framesSent=[]},mode)
    await click('#liveStart')
    assert.ok(await p.isDisabled('#runLive'))
    await click('#readyLive')
    if(slow)await click('#slow')
    await click('#runLive')
  }
  const lines=()=>p.evaluate(()=>framesSent.filter(s=>s!=='!'))
  await p.goto(base+'#taller')
  await run()
  await p.waitForFunction(()=>document.querySelector('#boardTemp').textContent==='23 °C')
  assert.match(await p.innerText('#motors'),/Endavant/)
  assert.match(await p.innerText('#activeBlock'),/espera/)
  assert.ok(await p.isVisible('.litBlock'))
  if(process.env.SHOTS){
    await mkdir(process.env.SHOTS,{recursive:true})
    await p.screenshot({path:process.env.SHOTS+'/live'+width+'.png'})
  }
  await p.waitForSelector('#exitLive:visible')
  assert.deepEqual(await lines(),['LIVE4',':00F35',':01W10',':02S00','DONE4'])
  assert.match(await p.innerText('#liveState'),/acabat/)
  await click('#exitLive')
  await run()
  await p.waitForFunction(()=>document.querySelector('#motors').textContent.startsWith('Endavant'))
  await click('#stopLive')
  await p.waitForSelector('#exitLive:visible')
  assert.equal((await lines()).at(-1),'STOP4')
  assert.ok(!(await lines()).includes('DONE4'))
  await click('#exitLive')
  await run('old')
  await p.waitForSelector('#exitLive:visible')
  assert.match(await p.innerText('#liveState'),/v4/)
  assert.deepEqual(await lines(),['LIVE4'])
  await click('#exitLive')
  for(const mode of ['silent','bad']){
    await run(mode)
    await p.waitForSelector('#exitLive:visible')
    assert.equal((await lines()).at(-1),'STOP4')
    assert.ok(!(await lines()).includes('DONE4'))
    await click('#exitLive')
  }
  await p.goto(base+'#projecte/radar')
  await p.waitForSelector('#guidedEditor:visible')
  await run('normal',true)
  await p.waitForSelector('#exitLive:visible')
  assert.deepEqual(await lines(),['LIVE4',':00D25',':02Q01','DONE4'])
  assert.match(await p.innerText('#lastReading'),/13.7 cm · Sí/)
  assert.equal(await p.locator('#events li').count(),2)
  await p.locator('#events button').last().click()
  assert.match(await p.innerText('#activeBlock'),/obstacle/)
  assert.ok(!await p.isVisible('#nextStep'))
  await click('#exitLive')
  assert.ok(await p.isVisible('#guide'))
  assert.deepEqual(errors,[])
  await p.close()
  console.log('Interfície en directe OK',width)
 }
}finally{await browser.close()}
