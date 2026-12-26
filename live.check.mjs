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
    let timer,current,held
    const finish=()=>{
      const id=current
      current=null
      emit('='+id)
    }
    const rx={properties:{write:true},async writeValueWithResponse(message){
      const line=new TextDecoder().decode(message).trim()
      framesSent.push(line)
      if(line==='LIVE4P'){
        held=true
        current=null
        emit(['old','legacy'].includes(mode)?'ERR':'READY4P')
      }
      else if(line==='LIVE4'){held=false;emit(mode==='old'?'ERR':'READY4')}
      else if(line==='!'){
        if(mode!=='silent')emit('~500:23'+(current&&!held&&mode!=='legacy'?':'+current+':750':''))
      }
      else if(line==='RESUME4'){
        if(!held)throw Error('Duplicate resume')
        held=false
        emit('PLAY')
        if(current)timer=setTimeout(finish,700)
      }
      else if(line==='PAUSE4'){
        if(held)throw Error('Duplicate pause')
        held=true
        clearTimeout(timer)
        if(mode==='boundary'&&current){emit('='+current+'\nHELD');current=null}
        else if(mode==='invalid')emit('HELD:99:9999')
        else if(mode!=='noPause')emit(current?'HELD:'+current+':700':'HELD')
      }
      else if(line==='DONE4')emit('DONE')
      else if(line==='STOP4')emit('STOPPED')
      else if(line.startsWith(':')){
        if(held)throw Error('Order while paused')
        const id=line.slice(1,3)
        const op=line[3]
        if(mode==='bad')emit('=99')
        else if(op==='W'){
          emit('@'+id)
          current=id
          if(mode!=='silent')timer=setTimeout(finish,line.endsWith('W03')?300:1100)
        }else if(op==='D')emit('='+id+(mode==='far'?':0:450':':1:137'))
        else if(op==='b')emit('='+id+':0:100')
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
    window.dropLink=()=>device.gatt.disconnect()
    window.pressB=()=>emit('STOPPED')
    window.telemetry=()=>emit('~900:24:05:1')
    Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>device}})
  })
  const click=id=>p.locator(id).click()
  const shot=async name=>{
    if(!process.env.SHOTS)return
    await mkdir(process.env.SHOTS,{recursive:true})
    await p.screenshot({path:process.env.SHOTS+'/'+name+width+'.png'})
  }
  const run=async(mode='normal',slow=false,manual=false)=>{
    await p.evaluate(m=>{window.mode=m;window.framesSent=[]},mode)
    await click('#liveStart')
    assert.ok(await p.isDisabled('#runLive'))
    await p.check(manual?'#stepMode':'#autoMode')
    if(manual){
      assert.equal(await p.innerText('#runLabel'),await p.innerText('#connectRobot')==='Connectat'?'Comença en pausa':'Connecta en pausa')
      assert.ok(await p.isHidden('#paceOption'))
      await shot('options')
    }
    await click('#readyLive')
    if(slow)await click('#slow')
    await click('#runLive')
  }
  const lines=()=>p.evaluate(()=>framesSent.filter(s=>s!=='!'))
  const paused=()=>p.waitForSelector('#stepLive:enabled')
  const moving=()=>p.waitForFunction(()=>document.querySelector('#motors').textContent.startsWith('Endavant'))
  const done=()=>p.waitForSelector('#exitLive:visible')
  const fits=async()=>assert.ok(await p.evaluate(()=>{
    const controls=['#stepLive','#resumeLive','#stopLive','#activeBlock','#explainLive']
    return document.documentElement.scrollWidth<=innerWidth+1&&controls.every(selector=>{
      const el=document.querySelector(selector)
      const {x,y,right,bottom,width,height}=el.getBoundingClientRect()
      return x>=0&&y>=0&&right<=innerWidth&&bottom<=innerHeight&&el.contains(document.elementFromPoint(x+width/2,y+height/2))
    })
  }),'Live controls visible on '+width)
  const intro=['LIVE4P','RESUME4']
  await p.goto(base+'#taller')
  await run()
  await p.waitForFunction(()=>document.querySelector('#boardTemp').textContent==='23 °C')
  assert.match(await p.innerText('#motors'),/Endavant/)
  assert.match(await p.innerText('#activeBlock'),/espera/)
  assert.ok(await p.isVisible('.litBlock'))
  await p.waitForFunction(()=>document.querySelector('#timeLeft').value===750)
  assert.equal(await p.innerText('#secondsLeft'),'Falten 0,8 s')
  await p.evaluate(()=>window.telemetry())
  assert.equal(await p.locator('#timeLeft').evaluate(e=>e.value),750)
  await shot('live')
  await p.waitForSelector('#exitLive:visible')
  assert.deepEqual(await lines(),[...intro,':00F35',':01W10',':02S00','DONE4'])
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
  assert.deepEqual(await lines(),['LIVE4P','LIVE4'])
  await click('#exitLive')
  await run('legacy',false,true)
  await done()
  assert.match(await p.innerText('#liveState'),/v4\.3/)
  assert.deepEqual(await lines(),['LIVE4P'])
  await click('#exitLive')
  await run('legacy')
  await moving()
  assert.ok(await p.isHidden('#liveControls'))
  assert.match(await p.innerText('#liveState'),/v4\.0/)
  await done()
  assert.deepEqual(await lines(),['LIVE4P','LIVE4',':00F35',':01W10',':02S00','DONE4'])
  await click('#exitLive')
  await run('normal',false,true)
  await paused()
  await p.waitForFunction(()=>window.framesSent.filter(s=>s==='!').length>=5)
  assert.deepEqual(await lines(),['LIVE4P'])
  assert.equal(await p.locator('#events li').count(),0)
  assert.match(await p.innerText('#activeBlock'),/avança/)
  await shot('first')
  await p.locator('#stepLive').dblclick()
  await paused()
  assert.deepEqual(await lines(),[...intro,':00F35','PAUSE4'])
  assert.match(await p.innerText('#explainLive'),/preparat/)
  assert.match(await p.innerText('#nextBlock'),/espera/)
  assert.equal(await p.locator('.litBlock').count(),1)
  assert.equal(await p.locator('.nextBlock').count(),1)
  assert.equal(await p.innerText('#motors'),'Aturat')
  await shot('step')
  await fits()
  await click('#stepLive')
  await moving()
  await click('#pauseLive')
  await paused()
  assert.equal(await p.innerText('#motors'),'Aturat')
  assert.equal(await p.innerText('#stepLabel'),'Acaba el bloc')
  assert.match(await p.innerText('#secondsLeft'),/0,7 s/)
  await p.evaluate(()=>window.telemetry())
  assert.equal(await p.locator('#timeLeft').evaluate(e=>e.value/e.max),.7)
  assert.equal(await p.locator('#events li').count(),1)
  await shot('paused')
  await fits()
  await click('#stepLive')
  await moving()
  await paused()
  assert.match(await p.innerText('#nextBlock'),/atura/)
  assert.ok(await p.isHidden('#countdown'))
  assert.equal(await p.locator('#events li').count(),2)
  await click('#resumeLive')
  await done()
  assert.equal(await p.locator('#events li').count(),3)
  assert.deepEqual(await lines(),[...intro,':00F35','PAUSE4','RESUME4',':01W10','PAUSE4','RESUME4','PAUSE4','RESUME4',':02S00','DONE4'])
  await click('#exitLive')
  await run()
  await moving()
  await click('#pauseLive')
  await paused()
  await click('#resumeLive')
  await moving()
  await done()
  assert.deepEqual(await lines(),[...intro,':00F35',':01W10','PAUSE4','RESUME4',':02S00','DONE4'])
  await click('#exitLive')
  await run('boundary')
  await moving()
  await click('#pauseLive')
  await paused()
  assert.match(await p.innerText('#nextBlock'),/atura/)
  await click('#stopLive')
  await done()
  assert.equal((await lines()).at(-1),'STOP4')
  await click('#exitLive')
  for(const mode of ['silent','dropLink','pressB','escape']){
    await run(mode,false,true)
    await paused()
    if(mode==='escape')await p.keyboard.press('Escape')
    else if(mode!=='silent')await p.evaluate(name=>window[name](),mode)
    await done()
    assert.deepEqual(await lines(),['LIVE4P',...(['escape','silent'].includes(mode)?['STOP4']:[])])
    assert.ok(await p.isHidden('#liveControls'))
    assert.match(await p.innerText('#liveState'),/aturada|contacte/)
    await click('#exitLive')
  }
  for(const mode of ['invalid','noPause']){
    await run(mode)
    await moving()
    await click('#pauseLive')
    await done()
    assert.deepEqual(await lines(),[...intro,':00F35',':01W10','PAUSE4','STOP4'])
    await click('#exitLive')
  }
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
  assert.deepEqual(await lines(),[...intro,':00D25',':02Q01','DONE4'])
  assert.match(await p.innerText('#lastReading'),/13.7 cm · Sí/)
  assert.equal(await p.locator('#events li').count(),2)
  await p.locator('#events button').last().click()
  assert.match(await p.innerText('#activeBlock'),/obstacle/)
  assert.ok(!await p.isVisible('#nextStep'))
  await click('#exitLive')
  assert.ok(await p.isVisible('#guide'))
  await run('far',false,true)
  await paused()
  await click('#stepLive')
  await paused()
  assert.match(await p.innerText('#lastReading'),/45 cm · No/)
  assert.match(await p.innerText('#explainLive'),/si no/)
  assert.match(await p.innerText('#nextBlock'),/verd/)
  await shot('radar')
  await fits()
  await click('#stepLive')
  await done()
  assert.equal(await p.locator('#events li').count(),2)
  await click('#exitLive')
  await p.goto(base+'#projecte/nit')
  await p.waitForFunction(()=>document.querySelector('#labTitle').textContent==='El far de nit')
  await run('normal',false,true)
  await paused()
  await click('#stepLive')
  await paused()
  assert.match(await p.innerText('#explainLive'),/canvia el no per un sí/)
  assert.match(await p.innerText('#nextBlock'),/groc/)
  await click('#stepLive')
  await done()
  assert.deepEqual(await lines(),[...intro,':00b40','PAUSE4','RESUME4',':02Q03','DONE4'])
  await click('#exitLive')
  await p.goto(base+'#projecte/ball')
  await p.waitForFunction(()=>document.querySelector('#labTitle').textContent==='El ball del robot')
  await run('normal',false,true)
  await paused()
  assert.match(await p.innerText('#stepCaption'),/volta 1 de 2/i)
  await click('#stepLive')
  await paused()
  await click('#stepLive')
  await paused()
  assert.match(await p.innerText('#nextBlock'),/Volta 2 de 2/)
  await shot('loop')
  await click('#resumeLive')
  await done()
  assert.equal(await p.locator('#events li').count(),4)
  assert.equal(await p.locator('#events li').filter({hasText:'Volta 2 de 2'}).count(),2)
  await click('#exitLive')
  assert.deepEqual(errors,[])
  await p.close()
  console.log('Interfície en directe OK',width)
 }
}finally{await browser.close()}
