// Real browser checks. The guided examples are isolated from the editable projects
// and workshop. No robot, microphone, system TTS or internet connection is needed.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {tutorials} from './tutorials.mjs'
import {projects} from './lessons.mjs'
import {blocks,blockKey,scripts,tour as tourSteps} from './narration.mjs'

const file=pathToFileURL('dist/BlaiBot.html').href
const base=process.env.URL||file
const browser=await chromium.launch({executablePath:process.env.CHROME})
const red='rgb(255, 52, 52)',green='rgb(49, 227, 114)',yellow='rgb(255, 237, 72)',off='rgb(38, 51, 78)'
const route=id=>'#tutorial/'+id
assert.deepEqual(tutorials.map(t=>t.id),projects.map(p=>p.id))
for(const item of tutorials){
  assert.ok(item.answers[item.right]&&item.reasons[item.cause])
  assert.equal(item.results.length,item.alternatives.length)
  const variants=new Set()
  for(let i=-1;i<item.alternatives.length;i++){
    for(let j=-1;j<(i<0?0:item.creations.length);j++){
      const example=item.sample(i,j)
      assert.ok(example.xml.startsWith('<xml>'))
      assert.ok(!variants.has(JSON.stringify(example)),item.id+' repeats an experiment')
      variants.add(JSON.stringify(example))
    }
  }
}

async function setup(width,href=base,fast=false){
  const page=await browser.newPage({viewport:{width,height:width<600?812:800},hasTouch:width<600})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',req=>{
    if(!['data:','blob:','file:'].includes(new URL(req.url()).protocol)&&!req.url().startsWith(base))errors.push(req.url().slice(0,100))
  })
  await page.addInitScript(quick=>{
    const fail=()=>{throw new Error('Un tutorial no ha de demanar cap dispositiu')}
    Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:fail}})
    Object.defineProperty(navigator,'usb',{value:{requestDevice:fail}})
    Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:fail}})
    // Accelerate only the display delays for the exhaustive walkthrough.
    if(quick){
      const schedule=window.setTimeout
      window.setTimeout=(fn,ms,...args)=>schedule(fn,[50,140,730].includes(ms)?0:ms,...args)
    }
  },fast)
  await page.goto(href)
  const click=sel=>page.locator(sel).click()
  const check=async()=>{
    assert.deepEqual(errors,[])
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.ok(overflow<=1,'Desbordament '+width+' '+page.url()+' '+overflow)
    for(const id of await page.locator('.speaker:visible').evaluateAll(nodes=>nodes.map(el=>el.dataset.read)))assert.ok(scripts[id],id)
  }
  return {page,click,check}
}
async function inspectOutput(page,id,v=-1,c=-1){
  const data=await page.evaluate(()=>{
    const $=id=>document.getElementById(id)
    const matrix=new DOMMatrix(getComputedStyle($('car')).transform)
    return {
      x:matrix.e,a:Math.round(Math.atan2(matrix.b,matrix.a)*180/Math.PI)||0,
      face:$('matrix').getAttribute('aria-label'),lamp:$('left').style.backgroundColor,
      dots:[...$('matrix').children].flatMap((node,i)=>node.classList.contains('on')?[i]:[]),
      beeps:window.noteColours
    }
  })
  const {x,a,face,lamp,dots,beeps}=data
  switch(id){
    case 'viatge':
      assert.equal(x,[35,70,17.5][v+1])
      if(c>=0)assert.ok(face.includes(['cor','somriu','fletxa'][c]))
      break
    case 'cara':assert.ok(face.includes(c===-1?['somriu','cor','fletxa'][v+1]:['creu','somriu','plena'][c]));break
    case 'semafor':
      assert.equal(lamp,green)
      assert.deepEqual(beeps,[[red,green,off][v+1]])
      break
    case 'ball':assert.equal(a,Math.round([2,1,3][v+1]*[0,-25.2,25.2][c+1]));break
    case 'radar':assert.equal(lamp,[10,25,40][v+1]<[25,20,35,50][c+1]?red:green);break
    case 'palmada':assert.ok(face.includes([50,49,51][v+1]>=[50,20,80][c+1]?'cor':'creu'));break
    case 'linia':assert.equal(Math.sign(a),[2,10,1,8][c+1]&(1<<([1,2,4][v+1]-1))?-1:1);break
    case 'punts':{
      const start=[0,10,20][v+1]
      assert.deepEqual(dots,c<0?[start+2]:[start+2,start+4*c].sort((a,b)=>a-b))
      break
    }
    case 'nit':assert.equal(lamp,[20,40,70][v+1]<[40,30,60,80][c+1]?yellow:off);break
    case 'rescat':
      assert.equal(lamp,v===0?red:green)
      assert.equal(x,v===0?0:35)
      if(c>=0&&v===0)assert.ok(face.includes(['creu','fletxa','cor'][c]))
      break
    default:assert.fail('Falta validar '+id)
  }
}
async function walkthrough(width){
  const {page,click,check}=await setup(width,base,true)
  const visible=sel=>page.waitForSelector(sel)
  const choose=(name,index)=>click('[data-choice="'+name+'"][data-index="'+index+'"]')
  const advance=()=>click('[data-action="next"]')
  const seen=new Set()
  const key=async(suffix,id)=>{
    assert.equal(await page.locator('#guide .speaker').getAttribute('data-read'),'t-'+id+'-'+suffix)
    await check()
  }
  async function play(id,v=-1,c=-1){
    await page.evaluate(()=>window.noteColours=[])
    await click('[data-action="try"]')
    await page.waitForSelector('#stage:not(.running) #halt:disabled')
    await inspectOutput(page,id,v,c)
    await check()
  }
  try{
    await click('#discover')
    await visible('#lessons a')
    assert.equal(await page.locator('.lessonTile').count(),10)
    await click('[data-filter="2"]')
    assert.equal(await page.locator('.lessonTile').count(),3)
    await click('[data-filter="-1"]')
    await page.evaluate(()=>{
      new MutationObserver(()=>{
        if(document.getElementById('effect').textContent.startsWith('♪'))
          window.noteColours.push(document.getElementById('left').style.backgroundColor)
      }).observe(document.getElementById('effect'),{childList:true})
    })
    for(const t of tutorials){
      const {id}=t
      await click('#lessons [href="'+route(id)+'"]')
      await visible('.tutorial #guide')
      assert.equal(await page.isEnabled('#test'),false)
      assert.equal(await page.isVisible('#liveStart'),false)
      assert.equal(await page.isVisible('#openRobot'),false)
      await key('predict',id)
      for(const type of await page.locator('#guidedEditor .blocklyBlock:not(.blocklyShadow)').evaluateAll(nodes=>nodes.map(g=>g.classList[0]))){
        assert.ok(blocks[type]&&scripts[blockKey(type)],type)
        seen.add(type)
      }
      await choose('prediction',width<600?t.right:1-t.right)
      await advance()
      await key('run',id)
      await play(id)
      await key('see',id)
      if(id==='ball'||id==='radar'){
        await click('#blockBook')
        await visible('#blockDialog')
        if(id==='ball'){
          assert.equal(await page.textContent('#blockCounter'),'Pas 1 de 8')
          for(let n=0;n<4;n++)await click('#blockNext')
          assert.match(await page.textContent('#blockAction'),/Volta 2 de 2/)
          assert.ok(await page.isVisible('.L.studyBlock'))
        }else{
          assert.equal(await page.textContent('#blockCounter'),'Pas 1 de 2')
          assert.match(await page.textContent('#blockAction'),/Sí/)
          await click('#blockNext')
          assert.match(await page.textContent('#blockText'),/vermell/)
          assert.ok(await page.isDisabled('#blockNext'))
        }
        await page.keyboard.press('Escape')
      }
      await advance()
      await key('why',id)
      await choose('reason',1-t.cause)
      await key('hint',id)
      assert.ok(await page.isVisible('.rethink'))
      assert.equal(await page.locator('[data-action="next"]').count(),0)
      await choose('reason',t.cause)
      await key('explain',id)
      await advance()
      await key('change',id)
      assert.ok(await page.isDisabled('#test'))
      let v=width<600?1:0
      const c=width<600?t.creations.length-1:0
      await choose('change',v)
      await play(id,v)
      await key('result'+v,id)
      if(id==='semafor'&&v===1){
        assert.ok(await page.isVisible('.feedback.tip'))
        assert.equal(await page.locator('[data-action="next"]').count(),0)
        v=0
        await choose('change',v)
        await play(id,v)
        await key('result0',id)
      }
      await advance()
      await key('make',id)
      await choose('make',c)
      await play(id,v,c)
      if(id==='rescat'){
        await key('compare'+v,id)
        assert.equal(await page.locator('[data-action="copy"]').count(),0)
        await click('[data-action="other"]')
        await visible('[data-action="copy"]')
        await inspectOutput(page,id,1-v,c)
      }
      const result={viatge:v,cara:c===2?2:0,semafor:0,ball:c,radar:v===0?1:0,palmada:c,linia:0,punts:c,nit:v===0?1:0,rescat:0}
      await key('end'+result[id],id)
      await visible('[data-action="copy"]')
      assert.equal(await page.locator('#stars').count(),0)
      assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('blaiProject1.'))),false)
      await click('#toTutorials')
      await visible('#library')
    }
    // The original ten lessons teach this subset. The example library
    // additionally covers the other spoken blocks (see examples.check.mjs).
    assert.deepEqual(seen,new Set('go F S L R G H control_wait control_repeat control_if_else negate flash face note pixel sonar hear line bright'.split(' ')))
    assert.match(await page.textContent('#welcome'),/10 de 10/)
    assert.equal(await page.evaluate(()=>localStorage.blaibot3),undefined)
    await click('#lessons a[href="#tutorial/cara"]')
    await click('[data-action="repeat"]')
    await key('predict','cara')
    await click('#toTutorials')
    await visible('#library')
    assert.match(await page.textContent('#welcome'),/10 de 10/)
    console.log('10 tutorials i 5 fases, opcions, diàlegs i resultats OK',width)
  }catch(e){
    console.log(page.url(),width,(await page.textContent('#guide')).slice(-500),await page.textContent('#status'))
    throw e
  }finally{await page.close()}
}

async function interaction(){
  const {page,click,check}=await setup(375)
  const wait=selector=>page.waitForSelector(selector)
  const stored=name=>page.evaluate(key=>localStorage.getItem(key),name)
  try{
    await click('#hero a')
    await click('[data-piece="wait"]')
    await page.waitForFunction(()=>localStorage['blaiProject1.viatge'].includes('control_wait'))
    const saved=await stored('blaiProject1.viatge')
    await click('#guide .related')
    await wait('#blockBook')
    const waitBlock=page.locator('#guidedEditor .control_wait > .blocklyPath')
    const rect=await waitBlock.boundingBox()
    await page.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2)
    await wait('#blockDialog')
    assert.equal(await page.textContent('#blockTitle'),'Espera')
    assert.equal(await page.locator('#blockAudio .speaker').getAttribute('data-read'),'bloc-control-wait')
    await click('#blockPrev')
    assert.equal(await page.textContent('#blockTitle'),'Avança')
    await click('#blockNext')
    await page.keyboard.press('Escape')
    await click('[data-choice="prediction"][data-index="1"]')
    await click('[data-action="next"]')
    await click('#tutorialStep')
    await wait('#guidedEditor .F.litBlock')
    await page.waitForTimeout(900)
    assert.equal(await page.innerText('#test'),'Continua')
    assert.equal(await page.innerText('#trace'),'Bloc 1')
    await click('#blockBook')
    assert.equal(await page.textContent('#blockTitle'),'Avança')
    await page.keyboard.press('Escape')
    await click('#tutorialStep')
    await wait('#guidedEditor .control_wait.litBlock')
    await click('#halt')
    await page.waitForTimeout(1050)
    assert.equal(await page.locator('.litBlock').count(),0)
    assert.ok(await page.isEnabled('#test'))
    assert.ok(!JSON.parse(await stored('blaiTutorial1.viatge')).seen)
    await click('#tutorialStep')
    await click('#toTutorials')
    await wait('#library')
    assert.ok(!JSON.parse(await stored('blaiTutorial1.viatge')).seen)
    await page.reload()
    await click('#welcome .primary')
    await wait('.tutorial')
    assert.equal(await page.innerText('#stepProgress span'),'Pas 2 de 5')
    await click('#toggleGuide')
    assert.ok(await page.isHidden('#guide'))
    await click('#tutorialStep')
    await click('#test')
    await wait('#guide .feedback')
    await inspectOutput(page,'viatge')
    await click('[data-action="result"]')
    assert.ok(await page.locator('#guide').evaluate(g=>g.getBoundingClientRect().top<=1))
    await click('[data-action="next"]')
    await click('[data-index="0"][data-choice="reason"]')
    await click('[data-action="next"]')
    await click('[data-index="1"][data-choice="change"]')
    await click('#test')
    await wait('[data-action="next"]')
    await click('[data-action="next"]')
    await click('[data-choice="make"][data-index="0"]')
    await click('#test')
    await wait('[data-action="copy"]')
    await click('.continueWith a')
    await wait('#hint')
    assert.equal(await stored('blaiProject1.viatge'),saved)
    assert.ok(await page.locator('#guidedEditor').evaluate(el=>!el.inert))
    await click('#test')
    await wait('#nextStep')
    await click('#toFree')
    await wait('#editor .blocklyBlockCanvas')
    await page.locator('#editor .blocklyWorkspace:not(.blocklyFlyout) > .blocklyBlockCanvas').first().getByText('35',{exact:true}).click()
    await page.fill('#entry','37')
    await click('#accept')
    await page.waitForFunction(()=>localStorage.blaibot3?.includes('>37<'))
    const original=await stored('blaibot3')
    await click('#toTutorials')
    await wait('#library')
    await click('#lessons [href="#tutorial/viatge"]')
    await wait('[data-action="copy"]')
    page.once('dialog',d=>d.dismiss())
    await click('[data-action="copy"]')
    assert.equal(await stored('blaibot3'),original)
    page.once('dialog',d=>d.accept())
    await click('[data-action="copy"]')
    await wait('#lab.free')
    assert.match(await stored('blaibot3'),/type="face"/)
    await check()
    await page.goto(base+'#tutorial/nit')
    await wait('#guidedEditor .bright')
    const sensor=await page.locator('#guidedEditor .bright > .blocklyPath').boundingBox()
    await page.touchscreen.tap(sensor.x+sensor.width/2,sensor.y+sensor.height/2)
    await wait('#blockDialog')
    assert.equal(await page.textContent('#blockTitle'),'Llum')
    await click('#blockPrev')
    assert.equal(await page.textContent('#blockTitle'),'No')
    await page.keyboard.press('Escape')
    await check()
    console.log('Bloc a bloc, aturada, historial, ajuda contextual i còpia protegida OK')
  }finally{await page.close()}
}

async function voices(href,offline){
  const {page,click,check}=await setup(1280,href)
  const waitForSound=()=>page.waitForFunction(()=>{
    const el=document.getElementById('narrator')
    return el&&!el.paused&&el.currentTime>.09&&el.duration>1
  })
  const silent=()=>page.waitForFunction(()=>!document.getElementById('narrator'))
  const playing=key=>page.waitForSelector('[data-read="'+key+'"][data-mode="playing"]')
  try{
    if(offline)await page.context().setOffline(true)
    await click('#toTutorials')
    await page.waitForSelector('#welcome .speak')
    await silent()
    const response=offline?null:page.waitForResponse(r=>r.url().includes('/voice/welcome.mp3'))
    await click('#welcome .speak')
    await waitForSound()
    if(response)assert.equal((await response).headers()['content-type'],'audio/mpeg')
    assert.equal(await page.locator('#narrator').evaluate(a=>a.src.startsWith('data:audio/mpeg')),offline)
    await click('#welcome .speak')
    assert.ok(await page.locator('#narrator').evaluate(a=>a.paused))
    await click('#welcome .voiceOptions')
    await page.selectOption('#voiceRate','0.75')
    await page.check('#autoRead')
    await click('#voiceDialog .primary')
    await click('#welcome .speak')
    await waitForSound()
    assert.equal(await page.locator('#narrator').evaluate(a=>a.playbackRate),.75)
    await click('#welcome .replay')
    await waitForSound()
    await click('#welcome .primary')
    await playing('t-viatge-predict')
    await waitForSound()
    await click('#blockBook')
    await playing('bloc-go')
    await waitForSound()
    assert.equal(await page.locator('audio').count(),1)
    await page.keyboard.press('Escape')
    await silent()
    await click('#toProjects')
    await click('#hero a')
    await playing('p-viatge-0-task')
    await click('#hint')
    await playing('p-viatge-0-hint')
    await waitForSound()
    await click('[data-piece="wait"]')
    await click('#test')
    await silent()
    await playing('p-viatge-0-why')
    await waitForSound()
    await click('#toFree')
    await page.waitForSelector('#lab.free')
    await silent()
    await click('#workshopIntro .speak')
    await waitForSound()
    await click('#modeHelp')
    await silent()
    await click('[data-read="mode0"] .speak')
    await waitForSound()
    await click('[data-read="mode1"] .speak')
    await waitForSound()
    assert.equal(await page.locator('audio').count(),1)
    await click('#modes .close')
    await silent()
    await click('#toProjects')
    await click('#openHelp')
    await click('[data-read="family1"] .speak')
    await waitForSound()
    await click('#family .close')
    await silent()
    await check()
    console.log('Narració, pausa, repetició, lectura automàtica i velocitat OK',offline?'sense xarxa':'HTTP')
  }finally{await page.close()}
}

async function tour(width,height){
  const {page,click,check}=await setup(width)
  try{
    await page.setViewportSize({width,height})
    await click('#toFree')
    await page.waitForSelector('#editor .blocklyBlockCanvas')
    const before=await page.evaluate(()=>localStorage.blaibot3)
    await click('#openTour')
    for(let n=0;n<tourSteps.length;n++){
      await page.waitForSelector('#tourVoice [data-read="tour'+n+'"]')
      assert.equal(await page.isDisabled('#tourPrev'),n===0)
      const visible=await page.evaluate(()=>{
        const s=document.getElementById('spot').getBoundingClientRect()
        const c=document.getElementById('tourCard').getBoundingClientRect()
        return s.width>0&&s.height>0&&s.top>=0&&s.bottom<=innerHeight+1&&c.bottom<=innerHeight+1&&
          (s.right<=c.left||s.left>=c.right||s.top>=c.bottom||s.bottom<=c.top)
      })
      assert.ok(visible,'La guia tapa el pas '+n+' a '+width)
      if(n===4){
        await click('#tourPrev')
        await page.waitForSelector('#tourVoice [data-read="tour3"]')
        await page.keyboard.press('ArrowRight')
      }
      await check()
      await click('#tourNext')
    }
    await page.waitForSelector('#tour',{state:'hidden'})
    assert.equal(await page.evaluate(()=>localStorage.blaibot3),before)
    assert.equal(await page.locator('dialog[open]').count(),0)
    await click('#openTour')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#tour',{state:'hidden'})
    console.log('Guia del taller i controls visibles OK',width)
  }finally{await page.close()}
}

async function fallback(){
  const {page,click}=await setup(375)
  try{
    // When run directly the initial URL is already the offline file.
    // Force a new document so the simulated failures run before the app.
    await page.goto('about:blank')
    await page.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})
      HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('Audio unavailable'))
    })
    await page.goto(file+'#tutorial/cara')
    await click('#guide .speak')
    await page.waitForSelector('.voiceError')
    assert.ok(await page.isVisible('#storageWarning'))
    await click('[data-choice="prediction"][data-index="1"]')
    await click('[data-action="next"]')
    await click('#toTutorials')
    await page.waitForSelector('#welcome')
    await click('#welcome .primary')
    await page.waitForSelector('[data-read="t-cara-run"]')
    assert.ok(await page.isEnabled('#test'))
    await click('#test')
    await page.waitForSelector('#guide .feedback')
    await inspectOutput(page,'cara')
    assert.equal(await page.locator('#narrator').count(),0)
    console.log('Els tutorials també funcionen sense àudio ni emmagatzematge persistent')
  }finally{await page.close()}
}
try{
  await Promise.all([walkthrough(1280),walkthrough(375)])
  await Promise.all([interaction(),voices(file,true),...(process.env.URL?[voices(base,false)]:[])])
  await Promise.all([tour(320,568),tour(768,800),tour(1280,720),fallback()])
}finally{await browser.close()}
