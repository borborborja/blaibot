// Exercise the real gallery, Scratch workspace and USB image builder. There is
// no connection to a robot, microphone or Bluetooth peripheral in this test.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import vm from 'node:vm'
import {transformSync} from 'esbuild'
import {chromium} from 'playwright'
import MemoryMap from 'nrf-intel-hex'
import {examples,exampleLink,lessonLink,exampleXML} from './examples.mjs'
import {blocks,blockKey,scripts} from './narration.mjs'
import {trialPlayer} from './exampleSignals.mjs'
import {decodeBlocks,indicatorTest} from './transfer.mjs'
import {measure,checkProgram} from './program.mjs'

const file=pathToFileURL('dist/BlaiBot.html').href
const base=process.env.URL||file
assert.equal(examples.length,60)
assert.equal(examples.reduce((n,x)=>n+x.trials.length,0),150)
assert.equal(new Set(examples.map(x=>x.title)).size,60)
assert.equal(new Set(examples.map(x=>x.id)).size,60)
assert.equal(new Set(examples.map(x=>x.question)).size,60)
assert.equal(new Set(examples.map(x=>x.challenge)).size,60)
const spokenTypes=new Set(['go'])
function checkRows(rows){
  if(!Array.isArray(rows))return
  const type=rows[0]
  if(typeof type==='string'){
    assert.ok(blocks[type]&&scripts[blockKey(type)],type)
    spokenTypes.add(type)
  }
  rows.forEach(checkRows)
}
for(const item of examples){
  assert.match(item.id,/^[a-z0-9-]+$/)
  assert.ok(item.title.length<=40)
  assert.equal(item.steps.length,3)
  assert.equal(item.answers.length,2)
  assert.notEqual(item.answers[0],item.answers[1])
  assert.ok([...item.answers,...item.steps,item.question,item.challenge,item.goal].every(s=>s?.length))
  for(const part of ['q','why','try'])assert.ok(scripts['ex-'+item.id+'-'+part])
  assert.ok(exampleXML(item).includes('type="go"'))
  checkRows(item.rows)
}
assert.deepEqual(spokenTypes,new Set(Object.keys(blocks)))
const timed=trialPlayer({values:{beats:[1,5]}})
assert.deepEqual([1,1,3,8,12].map(t=>timed.read('a',55,t,1)),[86,8,8,86,8])
const browser=await chromium.launch({executablePath:process.env.CHROME})
const errors=[]
async function device(width=820,height=1040){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,acceptDownloads:true})
  page.setDefaultTimeout(7500)
  page.on('pageerror',err=>errors.push(err.message))
  return page
}
async function route(p,hash){
  await p.evaluate(hash=>new Promise(resolve=>{
    if(location.hash===hash)return resolve()
    window.addEventListener('hashchange',()=>resolve(),{once:true})
    location.hash=hash
  }),hash)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.deepEqual(errors,[])
}
async function download(p,id){
  const waiting=p.waitForEvent('download')
  await p.tap('#'+id)
  const file=await waiting.catch(async err=>{
    console.error(p.url().slice(-60),await p.innerText('#saveProblem'),await p.innerText('#cableStatus'))
    throw err
  })
  const data=await readFile(await file.path(),'utf8')
  await file.delete()
  return data
}
async function programs(){
  const p=await device()
  await p.goto(base+'#taller',{timeout:45000})
  const codes={}
  for(const item of examples){
    await route(p,exampleLink(item))
    const {name,level,problem,notice,extra,orders}=await p.evaluate(()=>{
      const el=id=>document.getElementById(id)
      return {name:el('labTitle').textContent,level:+el('level').value,problem:el('badCopy').textContent,
        notice:el('copyNotice').hidden,extra:el('outside').textContent,orders:el('capacity').textContent}
    })
    assert.equal(problem,'',item.id+' '+problem)
    assert.equal(name,item.title)
    assert.equal(level,item.tier)
    assert.equal(notice,false)
    assert.equal(extra,'',item.id+' '+extra)
    await p.tap('#saveProgram')
    const raw=await download(p,'saveDownload')
    const file=JSON.parse(raw)
    assert.equal(file.name,item.title)
    assert.deepEqual(decodeBlocks(file.blocks).rows,item.rows,item.id)
    if(item.id==='indicators')assert.equal(file.blocks,indicatorTest)
    if(process.env.EXAMPLES_DIR){
      // Distribute exactly the editable files produced by the real UI.
      const dir=join(process.env.EXAMPLES_DIR,['1-Principiant','2-Mitja','3-Avancat'][item.tier])
      await mkdir(dir,{recursive:true})
      const title=item.title.replace(/[\\/:*?"<>|]+/g,'').trim()
      await writeFile(join(dir,String(item.index+1).padStart(2,'0')+' - '+title+'.blaibot'),raw,{flag:'wx'})
    }
    await p.evaluate(()=>{
      document.querySelector('#saveDialog').close()
      document.querySelector('#cableMenu').click()
    })
    const memory=MemoryMap.fromHex(await download(p,'downloadProgram'))
    const text=Buffer.from(memory.slicePad(0,512*1024)).toString('ascii')
    const match=/BLAIBOT44\[([a-zA-Z0-9]+)\.*\]END44/.exec(text)
    assert.ok(match,item.id)
    const code=codes[item.id]=match[1]
    checkProgram(code)
    assert.equal(parseInt(orders),measure(code).orders,item.id)
    await p.evaluate(()=>document.querySelector('#cable').close())
  }
  assert.equal(codes.walk,'F35W10S00')
  assert.equal(codes.line,'C02T02G35J01H35W02'.repeat(8))
  assert.equal(codes.obstacle,'D25T03M01S00J08M02C01T02G35J01H35W10S00')
  assert.equal(codes.wheel,'X00F35'+'k36T02S00J01W01'.repeat(9))
  assert.equal(new Set(Object.values(codes)).size,60)
  await p.close()
  console.log('60 exemples diferents al taller, fitxers .blaibot, noms, nivells i HEX reals OK')
  return codes
}
// Load the program bytes extracted from each downloaded HEX into the actual
// receiver. Model its 10 ms peak sampler separately from the program fibre.
async function firmwareTests(codes){
  const js=transformSync(await readFile('firmware/main.ts','utf8'),{loader:'ts'}).code
  const slot='BLAIBOT44['+'.'.repeat(1500)+']END44'
  function drive(version,id,{bits=0,cm=80,beats=[],continuous=false,limit=2200}={}){
    const wheels=[],lamps=[],buttons={}
    let time=0,next=10,polling=false,watchdog,first=true,left
    const code=codes[id]
    const firmware=js.replace(slot,'BLAIBOT44['+code.padEnd(1500,'.')+']END44')
    const board={
      basic:{
        forever(fn){watchdog=fn},
        pause(ms){
          if(polling)return
          const end=time+ms
          while(next<=end){
            time=next
            next+=10
            polling=true
            watchdog()
            polling=false
          }
          time=end
        }
      },
      pins:{
        createBuffer:n=>new Uint8Array(n),setAudioPinEnabled(){},setPull(){},digitalWritePin(){},
        i2cReadNumber(){if(first){first=false;return version}return bits},
        pulseIn:()=>cm?Math.round(cm*960/17):0,
        i2cWriteBuffer(address,b){
          assert.equal(address,16)
          if(b[0]===153&&b[1]===9)wheels.push([0,0])
          if(b[0]===153&&b[1]===1){
            const power=b[3]?b[4]:-b[4]
            if(b[2]===1)left=power
            else wheels.push([left,power])
          }
          if(b[0]===255&&b[2]===16)wheels.push([b[7]&1?-b[5]:b[5],b[7]&2?-b[6]:b[6]])
          if(b[0]===255&&b[2]===32)lamps.push([...b].slice(5))
          if(b[0]===153&&b[1]===15)lamps.push([...b].slice(3,6))
          return 0
        }
      },
      Button:{A:1,B:2},DigitalPin:{},PinPullMode:{},PulseValue:{},NumberFormat:{},
      Gesture:{},Dimension:{},Rotation:{},light:{sendWS2812Buffer(){}},control:{waitMicros(){}},
      music:{setBuiltInSpeakerEnabled(){},setVolume(){},stopAllSounds(){}},
      serial:{setRxBufferSize(){},onDataReceived(){}},led:{plot(){},unplot(){}},
      bluetooth:{startUartService(){},onBluetoothDisconnected(){},onUartDataReceived(){}},
      input:{
        runningTime:()=>time,lightLevel:()=>120,onGesture(){},onButtonPressed:(key,handler)=>buttons[key]=handler,
        buttonIsPressed:key=>key===2&&time>=limit,
        soundLevel:()=>continuous||beats.some(t=>time>=t&&time<t+25)?230:10
      }
    }
    const ctx=vm.createContext(board)
    vm.runInContext(firmware,ctx)
    assert.equal(vm.runInContext('program',ctx),code)
    buttons[1]()
    assert.deepEqual(wheels.at(-1),[0,0])
    assert.equal(vm.runInContext('running',ctx),false)
    return {motion:wheels.filter(([l,r])=>l||r),lamps}
  }
  for(const version of [1,2]){
    const go=(id,opts)=>drive(version,id,opts)
    const single=go('palmades',{beats:[50]})
    assert.deepEqual(single.motion,[[25,25]])
    assert.deepEqual(go('palmada-avanca',{beats:[100,125,150]}).motion,[[25,25]])
    assert.deepEqual(go('palmada-avanca',{continuous:true}).motion,[])
    const double=go('palmades',{beats:[50,460]})
    assert.deepEqual(double.motion,[[-23,-23]])
    assert.deepEqual(go('palmades',{beats:[50,170]}).motion,[[25,25]])
    assert.deepEqual(go('palmades',{beats:[50,170,290]}).motion,[])
    assert.ok(double.lamps.some(([r,g,b])=>!r&&!g&&b))
    for(const opts of [{},{continuous:true}])assert.deepEqual(go('palmades',opts).motion,[])
    for(const beats of [[50],[50,460]])assert.deepEqual(go('compta-palmades',{beats}).motion,[])
    assert.deepEqual(go('sortida',{beats:[60],cm:10}).motion,[])
    assert.deepEqual(go('sortida',{beats:[60],cm:60}).motion,[[25,25]])
    for(let bits=0;bits<16;bits++){
      const move=bits&1?bits&8?null:[-22,22]:bits&8?[22,-22]:
        bits&2?bits&4?[27,27]:[13,26]:bits&4?[26,13]:null
      const {motion}=go('linia-negra',{bits,limit:800})
      if(!move)assert.deepEqual(motion,[])
      else{
        assert.ok(motion.length>=2)
        for(const m of motion)assert.deepEqual(m,move,'Canals '+bits)
      }
    }
    assert.deepEqual(go('linia-sonar',{bits:6,cm:10}).motion,[])
    assert.deepEqual(go('linia-sonar',{bits:6,cm:45}).motion[0],[27,27])
    assert.deepEqual(go('expres',{bits:15,cm:10}).lamps[0],[255,0,0])
    assert.deepEqual(go('expres',{bits:15,cm:40}).lamps[0],[255,0,255])
  }
  console.log('Receptor simulat · dos protocols, 16 patrons de línia, sonar prioritari, pics de so, silenci, soroll i botó B OK')
}


// Accelerate delays only while the normal simulator is running. Its virtual
// sensor clock must be independent of playback speed and the reader's pauses.
async function previews(){
  const p=await device()
  await p.addInitScript(()=>{
    const wait=window.setTimeout
    window.setTimeout=(fn,ms,...args)=>{
      if([30,50,140,240,420,730].includes(ms)&&document.querySelector('#stage.running')){
        queueMicrotask(()=>fn(...args))
        return -1
      }
      return wait(fn,ms,...args)
    }
  })
  await p.goto(base+'#tutorials/exemples',{timeout:45000})
  let count=0
  for(const item of examples){
    await route(p,lessonLink(item))
    assert.equal(await p.textContent('#labTitle'),item.title)
    assert.equal(await p.isVisible('#sendNow'),false)
    assert.equal(await p.isVisible('#trialSelect'),!!item.trials.length)
    for(let i=0;i<Math.max(1,item.trials.length);i++){
      const label=item.id+' / '+(item.trials[i]?.label||'inici')
      const result=await p.evaluate(async i=>{
        const el=id=>document.getElementById(id)
        if(i){
          el('trialSelect').selectedIndex=i
          el('trialSelect').dispatchEvent(new Event('change'))
        }
        const actions=[]
        const observer=new MutationObserver(()=>actions.push(el('status').textContent))
        observer.observe(el('status'),{childList:true})
        el('test').click()
        await new Promise(resolve=>setTimeout(resolve,0))
        observer.disconnect()
        return {trace:el('trace').textContent,status:el('status').textContent,
          actions:actions.join(' | '),movement:el('car').style.transform,
          reading:el('trialReading').textContent,color:el('left').style.backgroundColor,
          path:el('trail').getAttribute('d'),matrix:el('matrix').querySelectorAll('.on').length}
      },i)
      assert.equal(result.trace,'Prova feta',label+' '+result.status)
      assert.ok(result.status.includes('Com funciona?'),label+' '+result.status)
      if(item.trials.length)assert.ok(result.reading&&!result.reading.includes('Mostra'),label)
      if(item.id==='palmades'||item.id==='compta-palmades'){
        const x=parseFloat(result.movement.replace('translate(',''))
        const direction=item.id==='compta-palmades'?0:[1,-1,0,0,1,0][i]
        assert.equal(Math.sign(x),direction,label)
      }
      if(item.id==='linia-negra'){
        const step=['Corba dreta','Recte','Corba esquerra','Corba dreta','Pista perduda',
          'Busca a l’esquerra','Busca a la dreta','Pista perduda','Pista perduda'][i]
        assert.ok(result.actions.includes(step),label+' '+result.actions)
      }
      if(item.id==='ulls')assert.equal(result.matrix,[2,1,1,4,0,1,1][i],label)
      if(item.id==='linia-sonar'&&i===1)assert.equal(result.matrix,9,label)
      if(item.id==='quadrat'){
        const [x,y,a]=result.movement.match(/-?[\d.]+(?:e-\d+)?/g).map(Number)
        assert.ok(Math.abs(x)<.01&&Math.abs(y)<.01&&a===360,label)
      }
      if(item.id==='expres'&&i===0)assert.equal(result.matrix,16,label)
      count++
    }
    const names=await p.evaluate(()=>{
      const keys=[document.querySelector('#guide .speaker').dataset.read]
      document.querySelector('#guide [data-prediction]').click()
      for(const i of [1,2]){
        document.querySelector('#guide [data-ex-phase="'+i+'"]').click()
        keys.push(document.querySelector('#guide .speaker').dataset.read)
      }
      return {keys,link:document.querySelector('#guide .lessonFoot a.primary')?.hash}
    })
    assert.deepEqual(names.keys,['q','why','try'].map(part=>'ex-'+item.id+'-'+part))
    assert.equal(names.link,exampleLink(item))
    assert.deepEqual(errors,[])
  }
  await p.close()
  console.log(count+' simulacions dels exemples, 180 passos amb veu i enllaços entre guia i taller OK')
}


async function gallery(){
  const p=await device()
  const tap=id=>p.tap('#'+id)
  const stack='#editor .blocklyWorkspace:not(.blocklyFlyout) > .blocklyBlockCanvas'
  const value=n=>p.locator(stack).first().getByText(String(n),{exact:true}).first()
  async function power(a,b){
    await value(a).tap()
    await p.fill('#entry',String(b))
    await tap('accept')
    await value(b).waitFor()
    await p.waitForTimeout(100)
  }
  await p.goto(base+'#taller',{timeout:45000})
  await power(35,38)
  const original=await p.evaluate(()=>localStorage.blaibot3)
  assert.ok(original?.includes('38'))
  await tap('browseExamples')
  assert.equal(await p.locator('#exampleGrid article').count(),60)
  await p.fill('#searchExamples','linia NEGRA')
  assert.equal(await p.isVisible('[data-example="linia-negra"]'),true)
  await p.tap('[data-favourite="linia-negra"]')
  await tap('showFavourites')
  assert.equal(await p.locator('#exampleGrid article').count(),1)
  await p.selectOption('#exampleTopic','sound')
  assert.equal(await p.isVisible('#noExamples'),true)
  await tap('clearExamples')
  for(const [tier,count] of [12,27,21].entries()){
    await p.tap('[data-ex-tier="'+tier+'"]')
    assert.equal(await p.locator('#exampleGrid article').count(),count)
  }
  await tap('clearExamples')
  await p.tap('#exampleGrid [href="#exemple/walk"]')
  await power(35,42)
  await tap('studyExample')
  await p.waitForSelector('#lab.studying')
  assert.equal(await p.locator('#guidedEditor .blocklyBlockCanvas').first().getByText('35',{exact:true}).count(),1)
  await p.tap('#guide a[href="#exemple/walk"]')
  await value(42).waitFor()
  await tap('backHome')
  await value(38).waitFor()
  assert.equal(await p.evaluate(()=>localStorage.blaibot3),original)
  await tap('toTutorials')
  await p.tap('#tutorialKinds [href="#tutorials/exemples"]')
  await tap('showFavourites')
  assert.equal(await p.locator('#exampleGrid article').count(),1)
  await p.reload({timeout:45000})
  await tap('showFavourites')
  assert.equal(await p.locator('#exampleGrid article').count(),1)
  await tap('clearExamples')
  await p.tap('#exampleGrid [href="#tutorial/exemple/palmades"]')
  await p.selectOption('#trialSelect','1')
  await p.tap('[data-prediction="1"]')
  await tap('tutorialStep')
  await p.waitForFunction(()=>document.querySelector('#test').textContent.includes('Continua'))
  const trace=await p.textContent('#trace')
  await p.waitForTimeout(850)
  assert.equal(await p.textContent('#trace'),trace)
  await tap('tutorialStep')
  await p.waitForFunction(()=>document.querySelector('#test').textContent.includes('Continua'))
  assert.match(await p.innerText('#trialReading'),/86/)
  await tap('blockBook')
  assert.ok(await p.isVisible('#blockDialog'))
  await p.keyboard.press('Escape')
  await tap('test')
  await p.waitForSelector('#stage.running',{state:'detached',timeout:14500})
  assert.match(await p.textContent('#trialResult'),/Enrere/)
  assert.match(await p.textContent('#trialReading'),/2 pics/)
  await tap('status [data-show-reason]')
  assert.equal(await p.locator('.exReason li').count(),3)
  await p.tap('#guide [data-compare]')
  await p.waitForSelector('#stage.running',{state:'detached'})
  assert.equal(await p.inputValue('#trialSelect'),'2')
  assert.match(await p.textContent('#trialResult'),/Vermell/)
  await p.selectOption('#trialSelect','1')
  await p.tap('#guide [data-ex-phase="2"]')
  await p.tap('#guide .exPractice summary')
  assert.equal(await p.getAttribute('#guide .exPrep','href'),'#tutorial/exemple/compta-palmades')
  await p.tap('#guide a[href="#exemple/palmades"]')
  await p.waitForSelector('#lab.free #trialSelect')
  assert.equal(await p.inputValue('#trialSelect'),'1')
  await tap('test')
  await p.waitForSelector('#stage.running',{state:'detached'})
  assert.match(await p.innerText('#status'),/Enrere/)
  await p.selectOption('#trialSelect','-1')
  assert.equal(await p.isVisible('#distance'),true)
  await tap('test')
  await p.waitForTimeout(400)
  assert.equal(await p.isVisible('#stage.running'),true)
  await tap('halt')
  await tap('toFree')
  await value(38).waitFor()
  assert.equal(await p.evaluate(()=>localStorage.blaibot3),original)
  await p.close()
  console.log('Filtres, preferits, esborrany intacte, predicció, pausa, segona palmada, historial i sensors manuals OK')
}

try{
  const codes=await programs()
  await firmwareTests(codes)
  await gallery()
  await previews()
  assert.deepEqual(errors,[])
}finally{await browser.close()}
