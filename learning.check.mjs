import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'

const routes=[
  ['viatge',[['wait'],['stop'],[2]],1],
  ['cara',[['heart'],['wait'],['smile']],0],
  ['semafor',[['wait'],['green'],['note']],1],
  ['ball',[[],['right','brief'],[3]],2],
  ['radar',[['preset'],['preset'],[40]],1],
  ['palmada',[['heart'],['preset'],[15]],0],
  ['linia',[['line2'],['line2'],['switch','line1']],1],
  ['punts',[['dot'],['dot','x'],[4]],2],
  ['nit',[['preset'],['preset'],[70]],0],
  ['rescat',[['stop'],['go','wait','stop','preset'],[35,'preset'],['preset']],1]
]
const browser=await chromium.launch({executablePath:process.env.CHROME})
const file=pathToFileURL("dist/BlaiBot.html").href
const base=process.env.URL||file
async function walkthrough(width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<600})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.setDefaultTimeout(4500)
  const click=id=>p.locator(id).click()
  const completed=id=>p.evaluate(id=>JSON.parse(localStorage.getItem('blaiProject1.'+id)).done,id)
  async function checkHeader(){
    assert.equal(await p.locator('#stars').count(),0)
    assert.doesNotMatch(await p.innerText('#siteHeader'),/\d+\s*\/\s*10\b/)
  }
  const blockValue=txt=>p.locator('#guidedEditor .blocklyBlockCanvas').first().getByText(txt,{exact:true})
  const noOverflow=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow '+p.url())
  async function change(n){
    await p.fill('#entry',String(n))
    await click('#accept')
  }
  try{
    await p.goto(base)
    assert.equal(await p.locator('.card').count(),10)
    await checkHeader()
    await noOverflow()
    await click('[data-tier="1"]')
    assert.equal(await p.locator('.card').count(),4)
    await click('[data-tier="-1"]')
    await click('#toFree')
    await p.waitForSelector('#editor .blocklyBlockCanvas')
    await p.locator('#editor .blocklyWorkspace:not(.blocklyFlyout) > .blocklyBlockCanvas').first().getByText('35',{exact:true}).click()
    await change(41)
    await p.waitForFunction(()=>localStorage.blaibot3?.includes('>41<'))
    await click('#toProjects')
    await click('#hero a')
    await click('[data-piece="stop"]')
    await click('#test')
    assert.ok(await p.isVisible('#clue'))
    assert.ok(!await p.isVisible('#nextStep'))
    await click('#undo')
    await click('#retry')
    await click('[data-piece="wait"]')
    await click('#test')
    await click('#halt')
    assert.ok(!await p.isVisible('#nextStep'))
    await click('#retry')
    for(const [id,steps,answer] of routes){
      await p.waitForFunction(id=>location.hash==='#projecte/'+id,id)
      assert.equal(p.url().split('#').at(-1),'projecte/'+id)
      for(const [i,actions] of steps.entries()){
        await p.waitForSelector('#hint')
        if(id==='viatge'&&i===1){
          await p.reload()
          assert.equal(await p.textContent('#stepProgress'),'Pas 2 de 4')
          await click('#toProjects')
          await p.waitForSelector('#hero a')
          assert.match(await p.innerText('#hero'),/Continua/)
          await click('#hero a')
        }
        for(const a of actions){
          if(typeof a==='number'){
            await click('#editValue')
            await change(a)
          }else if(a==='preset')await click('#quick')
          else if(a.startsWith('line'))await click('#ch'+a.slice(-1))
          else if(a==='switch'){
            await blockValue('2').click()
            await p.locator('.blocklyDropDownDiv').getByText('1',{exact:true}).click()
          }else if(a==='x'){
            await blockValue('2').nth(2).click()
            await change(4)
          }else await click('[data-piece="'+a+'"]')
        }
        await noOverflow()
        await click('#test')
        await p.waitForSelector('#nextStep')
        if(id==='viatge'&&i===2)assert.match(await p.locator('#car').getAttribute('style'),/70px/)
        if(id==='cara'&&i===0)assert.equal(await p.locator('#matrix .on').count(),16)
        if(id==='punts'&&i===2)assert.deepEqual(await p.locator('#matrix i').evaluateAll(nodes=>nodes.flatMap((n,i)=>n.classList.contains('on')?[i]:[])),[0,12,24])
        if(id==='radar'||id==='rescat'){
          const isGreen=id==='radar'?i===1:i%2===1
          assert.equal(await p.locator('#left').evaluate(el=>el.style.backgroundColor),isGreen?'rgb(49, 227, 114)':'rgb(255, 52, 52)')
        }
        await click('#nextStep')
      }
      await click('[data-answer="'+(answer===0?1:0)+'"]')
      assert.ok(await p.innerText('#mistake'))
      assert.equal(await completed(id),false)
      await click('[data-answer="'+answer+'"]')
      await p.waitForSelector('#remix')
      assert.equal(await completed(id),true)
      await checkHeader()
      assert.deepEqual(errors,[])
      console.log(width,id,'OK')
      await click('#guide a.primary')
    }
    await p.reload()
    await checkHeader()
    assert.equal(await p.locator('#cards .won').filter({hasText:'Superat'}).count(),routes.length)
    await click('#toFree')
    await p.waitForSelector('#editor .blocklyBlockCanvas')
    assert.match(await p.locator('#editor').textContent(),/41/)
    await click('#toProjects')
    await click('a[href="#projecte/linia"]')
    p.once('dialog',d=>d.accept())
    await click('#remix')
    await p.waitForFunction(()=>location.hash==='#taller'&&document.querySelector('#level').value==='1')
    assert.match(await p.locator('#editor').textContent(),/repeteix/)
    assert.deepEqual(errors,[])
  }catch(e){
    console.log(width,p.url(),await p.innerText('#guide').catch(()=>''),await p.innerText('#status').catch(()=>''),errors)
    throw e
  }finally{await p.close()}
}
async function fallback(){
  const p=await browser.newPage()
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'usb',{value:undefined})
    Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled')}})
  })
  await p.goto(file)
  assert.ok(await p.isVisible('#storageWarning'))
  await p.click('#hero a')
  await p.click('[data-piece="wait"]')
  await p.click('#test')
  await p.waitForSelector('#nextStep')
  await p.click('#openRobot')
  await p.click('#openUsb')
  assert.ok(await p.isHidden('#usbConnect'))
  assert.ok(await p.isVisible('#hex'))
  const downloaded=p.waitForEvent('download')
  await p.click('#hex')
  const download=await downloaded
  assert.equal(download.suggestedFilename(),'BlaiBot.hex')
  assert.deepEqual(await readFile(await download.path()),await readFile('web/BlaiBot.hex'))
  await p.close()
  console.log('Offline, sense WebUSB i sense emmagatzematge OK')
}
try{
  await Promise.all([walkthrough(1280,800),walkthrough(375,812),fallback()])
}finally{await browser.close()}
