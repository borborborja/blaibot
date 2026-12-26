// Real browser layouts and clipboard interactions with simulated iPad APIs.
// No radio, public website, actual clipboard or USB device is accessed.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {connection,service,writeUart} from './ble.mjs'
import {decodeBlocks,routePrefix,heartTest} from './transfer.mjs'
import {specs,isSensor} from './core.mjs'
import {pathToFileURL} from 'node:url'

const domain='https://blai.example/taller/'
const ua='Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/134.0.0.0 Mobile/15E148 Safari/604.1'
const mac='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15'
const mobile={userAgent:ua}
assert.equal(connection(mobile,true).available,false)
assert.equal(connection(mobile,true).device,'iPad')
assert.ok(connection({userAgent:mac,maxTouchPoints:5},true).apple)
assert.ok(!connection({userAgent:mac,maxTouchPoints:0},true).apple)
assert.equal(connection({userAgent:ua.replace('iPad','iPhone')},true).device,'iPhone')
assert.equal(connection({bluetooth:{}},true).available,false)
const supported={...mobile,bluetooth:{requestDevice(){throw Error('No automatic Bluetooth requests')}}}
assert.equal(connection(supported,true).available,true)
assert.equal(connection(supported,false).available,false)
let legacy=0,modern=0
await assert.rejects(writeUart({properties:{write:true},writeValue(){legacy++},
  writeValueWithResponse(){modern++;throw Error('simulated write failure')}},new Uint8Array([0])),/failure/)
assert.equal(modern,1)
assert.equal(legacy,0)
await assert.rejects(writeUart({properties:{write:true}},new Uint8Array([0])),/escriure/)
const token=(rows,n=0)=>'BB1-'+Buffer.from(JSON.stringify([n,rows])).toString('base64url')
assert.equal(decodeBlocks(domain+'#cor').token,heartTest)
assert.equal(decodeBlocks(heartTest).count,1)
for(const raw of ['','BB1-',domain,'#blocs/'+'B'.repeat(8500),'BB1-<img>',token([]),token([['S']],3),
  token([['S','x']]),token([['F',61]]),token([['control_wait',.12]]),token([['pixel',0,5]]),
  token([['flash',8]]),token([['line',1]]),token([['face','0']]),token([['toString']]),
  token([['__proto__']]),token([['F','<xml>']]),token([['control_if',['F',30],[['S']]]]),
  token([['control_if',['negate',['negate',['near']]],[['S']]]]),
  token([['control_repeat',1,[]]]),token(Array(501).fill(['S'])),
  token(Array.from({length:9}).reduce(b=>[['control_repeat',1,b]],[['S']]))]){
  assert.throws(()=>decodeBlocks(raw),/còpia/)
}

const browser=await chromium.launch({executablePath:process.env.CHROME})
const errors=[]
async function page({width=820,height=1080,userAgent=ua,ble=false,manual=false}={}){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,userAgent})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:\/\//,async r=>{
    const url=new URL(r.request().url())
    if(url.hostname!=='blai.example'||!url.pathname.startsWith('/taller/')){
      errors.push('Unexpected request '+url.hostname)
      return r.abort()
    }
    const file=url.pathname.slice('/taller/'.length)||'index.html'
    await r.fulfill({path:'dist/'+file})
  })
  await p.addInitScript(({ble,manual})=>{
    window.calls=0
    window.framesSent=[]
    const device=new EventTarget()
    const tx=Object.assign(new EventTarget(),{properties:{indicate:true},startNotifications:async()=>{}})
    function emit(text){
      tx.value=new DataView(new TextEncoder().encode(text+'\n').buffer)
      tx.dispatchEvent(new Event('characteristicvaluechanged'))
    }
    const rx={properties:{write:true},async writeValue(bytes){
      const s=new TextDecoder().decode(bytes).trimEnd()
      window.framesSent.push(s)
      if(s==='LIVE4P')emit('READY4P')
      else if(s==='!')emit('~10:23')
      else if(s==='RESUME4')emit('PLAY')
      else if(s===':00E01')emit('=00')
      else if(s==='DONE4')emit('DONE')
      else emit(s)
    }}
    device.gatt={
      connected:false,
      async connect(){
        this.connected=true
        return {async getPrimaryService(uuid){
          if(uuid!=='6e400001-b5a3-f393-e0a9-e50e24dcca9e')throw Error('unexpected service')
          return {async getCharacteristic(id){
            if(id.startsWith('6e400002'))return tx
            if(id.startsWith('6e400003'))return rx
            throw Error('unexpected UART characteristic')
          }}
        }}
      },
      disconnect(){this.connected=false}
    }
    Object.defineProperties(navigator,{
      platform:{value:'MacIntel'},maxTouchPoints:{value:5},usb:{value:undefined},
      clipboard:{value:{async writeText(value){
        if(manual)throw Error('clipboard not available')
        window.copied=value
      }}},
      bluetooth:{value:ble?{async requestDevice(options){
        window.calls++
        window.request=options
        if(window.denied)throw new DOMException('Denied','NotAllowedError')
        return device
      }}:undefined}
    })
  },{ble,manual})
  return p
}
async function checkWidth(p){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.ok(await p.evaluate(()=>document.querySelector('#robot').scrollWidth<=document.querySelector('#robot').clientWidth+1))
}
async function copy(p){
  await p.click('#openRobot')
  if(!await p.isVisible('#copyBlocks'))await p.click('#transferPanel summary')
  await p.click('#copyBlocks')
  const link=await p.evaluate(()=>window.copied)
  await p.click('#robot .close')
  return link
}

try{
  const c=await page()
  await c.goto(domain+'?session=ignored#taller')
  await c.click('#sendNow')
  assert.ok(await c.isVisible('#btHelp'))
  await c.click('#robot .close')
  await c.click('#liveStart')
  assert.match(await c.innerText('#robotTitle'),/iPad/)
  assert.match(await c.innerText('#btIntro'),/Chrome/)
  for(const id of ['#fromRobot','#send','#openUsb','#liveDialog'])assert.ok(await c.isHidden(id))
  assert.ok(await c.isVisible('#appleSteps a'))
  assert.match(await c.getAttribute('#appleSteps a','href'),/^https:\/\/apps.apple.com\/.*1492822055$/)
  await c.click('#connectVoice .speak')
  await c.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  assert.ok(await c.locator('#narrator').evaluate(a=>a.src.endsWith('/connexio.mp3')))
  await checkWidth(c)
  await c.click('#robot .close')
  await c.waitForSelector('#narrator',{state:'detached'})
  await c.selectOption('#level','2')
  c.once('dialog',d=>d.accept())
  await c.selectOption('#examples','line')
  const link=await copy(c)
  assert.ok(link.startsWith(domain+routePrefix))
  assert.ok(!link.includes('ignored'))
  assert.equal(decodeBlocks(link).level,2)
  assert.match(decodeBlocks(link).xml,/control_repeat/)
  assert.match(decodeBlocks(link).xml,/control_if_else/)
  assert.match(decodeBlocks(link).xml,/CHANNEL/)
  assert.equal(await c.evaluate(()=>window.calls),0)
  await c.click('#toProjects')
  await c.click('#hero a')
  await c.click('[data-piece="wait"]')
  const project=await copy(c)
  assert.match(decodeBlocks(project).xml,/control_wait/)
  assert.equal(decodeBlocks(project).level,0)
  await c.close()

  const b=await page({ble:true,userAgent:mac})
  await b.goto(domain)
  await b.click('#openRobot')
  assert.ok(await b.isHidden('#send'))
  await b.click('#startHeart')
  await b.waitForSelector('#heartVoice')
  assert.equal(await b.evaluate(()=>window.calls),0)
  await b.goto(domain+'#taller')
  b.once('dialog',d=>d.accept())
  await b.selectOption('#examples','lights')
  const saved=await b.evaluate(()=>localStorage.getItem('blaibot3'))
  assert.match(saved,/flash/)
  await b.goto(link)
  await b.waitForSelector('#copyNotice')
  assert.equal(await b.inputValue('#level'),'2')
  assert.equal(await copy(b),link)
  assert.equal(await b.evaluate(()=>window.calls),0)
  assert.equal(await b.evaluate(()=>localStorage.getItem('blaiTier')),null)
  assert.equal(await b.evaluate(()=>localStorage.getItem('blaibot3')),saved)
  await b.click('#openRobot')
  assert.ok(await b.isHidden('#btHelp'))
  assert.ok(await b.isVisible('#send'))
  assert.ok(await b.isHidden('#openUsb'))
  await b.click('#send')
  await b.click('#useBluetooth')
  await b.waitForFunction(()=>document.querySelector('#btStatus').textContent.includes('Rebut!'))
  assert.deepEqual(await b.evaluate(()=>window.request.optionalServices),[service,'e95d93af-251d-470a-a062-fa1922dfa9a8'])
  assert.equal(await b.evaluate(()=>window.framesSent.filter(s=>s.startsWith('+')).map(s=>s.slice(1)).join('')),'C02T02G35J01H35W02'.repeat(8))
  await b.click('#heartTest')
  await b.waitForFunction(()=>document.querySelector('#labTitle').textContent==='Prova del cor')
  await b.click('#heartVoice .speak')
  await b.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
  await b.click('#test')
  assert.ok(await b.isHidden('#narrator'))
  await b.waitForSelector('#matrix i.on')
  assert.equal(await b.evaluate(()=>window.calls),1)
  await b.click('#liveStart')
  assert.ok(await b.isChecked('#stepMode'))
  await b.check('#readyLive')
  await b.click('#runLive')
  await b.waitForSelector('#stepLive:enabled')
  assert.ok(!await b.evaluate(()=>window.framesSent.some(s=>s.startsWith(':'))))
  await b.click('#stepLive')
  await b.waitForFunction(()=>document.querySelector('#liveState').textContent.includes('Programa acabat'))
  assert.deepEqual(await b.evaluate(()=>window.framesSent.filter(s=>s.startsWith(':'))),[':00E01'])
  await b.click('#exitLive')
  assert.equal(await b.evaluate(()=>window.calls),1)
  assert.equal(await b.innerText('#connectRobot'),'Connectat')
  await b.click('#openRobot')
  await b.click('#linkBoard')
  assert.equal(await b.innerText('#connectRobot'),'Connecta')
  await b.evaluate(()=>{window.denied=true})
  await b.click('#send')
  await b.waitForFunction(()=>document.querySelector('#btStatus').textContent.includes('permís'))
  await b.click('#robot .close')
  b.once('dialog',d=>d.dismiss())
  await b.click('#keepCopy')
  assert.equal(await b.evaluate(()=>localStorage.getItem('blaibot3')),saved)
  await b.click('#toFree')
  await b.waitForSelector('#copyNotice',{state:'hidden'})
  assert.equal(await b.inputValue('#level'),'0')
  await b.goto(domain+routePrefix+'invalid')
  await b.waitForSelector('#badCopy')
  assert.ok(await b.isVisible('#home'))
  assert.equal(await b.evaluate(()=>localStorage.getItem('blaibot3')),saved)
  await b.goto(domain+'#cor')
  await b.waitForSelector('#copyNotice')
  b.once('dialog',d=>d.accept())
  await b.click('#keepCopy')
  await b.waitForURL('**/#taller')
  assert.match(await b.evaluate(()=>localStorage.getItem('blaibot3')),/face/)
  assert.equal(await b.evaluate(()=>window.calls),2)

  // Round-trip all block types, including less common options and decimal values.
  const rows=[...['F','B','L','R','G','H'].map(id=>[id,35]),['S'],['lights',1,3],['under',0,7],
    ['effect',2],['signal',1],['control_wait',.3],['control_if',['near'],[['S']]],
    ['control_if_else',['negate',['sonar',20]],[['F',45]],[['B',17]]]]
  for(const [id,[,op,,arg,n]] of Object.entries(specs)){
    const row=op==='P'?[id,0,4]:arg?[id,Array.isArray(arg)?arg.length-1:n]:[id]
    rows.push(isSensor(op)?['control_if',row,[['S']]]:row)
  }
  for(let i=0;i<rows.length;i+=18){
    const sample=domain+routePrefix+token(rows.slice(i,i+18),2)
    await b.goto(sample)
    await b.waitForSelector('#copyNotice')
    assert.equal(await copy(b),sample)
  }
  await b.close()

  for(const source of [domain,domain.replace('https:','http:'),pathToFileURL('dist/BlaiBot.html').href]){
    const a=await page({width:375,height:812,userAgent:mac,manual:true})
    await a.goto(source+'#taller')
    await a.click('#fromFree')
    assert.match(await a.innerText('#robotTitle'),/iPad/)
    assert.doesNotMatch(await a.innerText('#btIntro'),/Chrome/)
    if(source.startsWith('file:')){
      await a.click('#connectVoice .speak')
      await a.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
      assert.ok(await a.locator('#narrator').evaluate(n=>n.src.startsWith('data:audio/mpeg')))
    }
    await a.click('#copyBlocks')
    await a.waitForSelector('#manualCopy')
    const url=await a.inputValue('#manualCopy')
    assert.ok(url.startsWith((source===domain?domain:'https://borborborja.github.io/blaibot/')+routePrefix))
    await a.click('#copyCode')
    await a.waitForFunction(()=>document.querySelector('#manualCopy').value.startsWith('BB1-'))
    const value=await a.inputValue('#manualCopy')
    assert.equal(decodeBlocks(url).token,value)
    await checkWidth(a)
    await a.click('#importPanel summary')
    await a.fill('#pastedBlocks','<xml>invalid</xml>')
    await a.click('#previewBlocks')
    assert.match(await a.innerText('#pasteResult'),/còpia/)
    await a.fill('#pastedBlocks',value)
    await a.click('#previewBlocks')
    await a.waitForSelector('#copyNotice')
    assert.equal(await a.evaluate(()=>window.calls),0)
    if(source.startsWith('file:')){
      await a.goto(source+'#cor')
      await a.click('#heartVoice .speak')
      await a.waitForFunction(()=>document.querySelector('#narrator')?.currentTime>0)
      assert.ok(await a.locator('#narrator').evaluate(n=>n.src.startsWith('data:audio/mpeg')))
    }
    await a.close()
  }
  assert.deepEqual(errors,[])
  console.log('iPad simulat, còpies de tots els blocs, USB, Bluetooth UART antic i prova del cor OK')
}finally{await browser.close()}
