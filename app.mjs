import {setupMonitor} from './monitor.mjs'
import {compile} from './core.mjs'
import {setupRobot,clearDelivery} from './robot.mjs'
import {setupPairing,pairingHelp} from './pairing.mjs'
import {connection} from './ble.mjs'
import {setupRemote} from './remote.mjs'
import {decodeBlocks,routePrefix,heartTest,logoTest,pulseTest,indicatorTest} from './transfer.mjs'
import {editor,openEditor} from './editor.mjs'
import {projects,pieces} from './lessons.mjs'
import {brand,landscape,tile,icon} from './art.mjs'
import {simulate,stop,resetStage,configure,inputs,setInputs,cancelOnEdit,boardDisplay} from './simulation.mjs'
import {setupUsb} from './usb.mjs'
import {setupTutorials} from './coach.mjs'
import {speaker,readStep,silence} from './voice.mjs'
import {heartHelp,logoHelp,pulseHelp,indicatorHelp} from './narration.mjs'
import {tutorials} from './tutorials.mjs'
import {workshopView,updateCapacity} from './workshop.mjs'
import {setupPrograms} from './programs.mjs'
import {setupRoutines} from './routines.mjs'
import {examples,exampleLink,lessonLink,exampleXML} from './examples.mjs'
import {setupExampleShelf} from './exampleShelf.mjs'
import './tour.mjs'

const $=id=>document.getElementById(id)
const say=s=>$('status').textContent=s
const guide=$('guide')
const number=i=>String(i+1).padStart(2,'0')
const key=p=>'blaiProject1.'+p.id
const link=p=>'#projecte/'+p.id
const session=new Map()
function read(name){
  try{return session.get(name)??localStorage.getItem(name)}
  catch{$('storageWarning').hidden=false;return null}
}
function save(name,value){
  session.set(name,value)
  try{localStorage.setItem(name,value)}
  catch{$('storageWarning').hidden=false}
}
function record(p){
  try{
    const data=JSON.parse(read(key(p)))
    if(data&&typeof data.xml==='string'&&typeof data.checkpoint==='string'&&
       Number.isInteger(data.index)&&data.index>=0&&data.index<=p.steps.length)return data
  }catch{}
  return null
}
function fresh(p){
  return {index:0,xml:p.start,checkpoint:p.start,values:p.input?{[p.input]:p.initial}:{},solved:false,done:false}
}
function saveWork(){
  if(lesson||received||editor.inDefinition)return
  const xml=editor.snapshot()
  if(!project){save('blaibot3',xml);return}
  state.xml=xml
  if(project.input)state.values={[project.input]:inputs()[project.input]}
  save(key(project),JSON.stringify(state))
}
for(const el of document.querySelectorAll('[data-icon]'))el.outerHTML=icon(el.dataset.icon)
for(const el of document.querySelectorAll('[data-close]'))el.onclick=()=>el.closest('dialog').close()
$('logo').innerHTML=brand
const updateUsb=setupUsb()

let project,lesson,state,received,filter=-1,freeSensors=inputs()
setupPairing()
const openRobot=setupRobot({updateUsb,level:()=>$('lab').hidden||lesson||editor.inDefinition?null:project?.tier??Number($('level').value)})
const remote=setupRemote(openRobot)
setupMonitor(openRobot)
const files=setupPrograms({read,save,openWorkshop})
const routines=setupRoutines()
let previewDraft
const shelf=setupExampleShelf({read,save,reset:()=>route(),
  canDiscard:()=>!received?.changed||confirm('Vols deixar els canvis de la còpia temporal i obrir un altre exemple?')})
const coach=setupTutorials({read,save,copyToWorkshop,shelf})
const defaultSensors=inputs()
function openWorkshop(item){
  const previous=editor.snapshot()
  const level=Number($('level').value)
  try{
    editor.load(item.xml)
    editor.setLevel(item.level)
  }catch(error){
    editor.load(previous)
    editor.setLevel(level,!received)
    throw error
  }
  resetStage()
  shelf.leave()
  clearDelivery()
  freeSensors={...defaultSensors,...item.values}
  setInputs(freeSensors)
  save('blaibot3',editor.snapshot())
  if(received){
    received=null
    location.hash='taller'
  }
  updateCapacity()
  say('Prem Prova per començar.')
}
function logoState(){
  const active=$('simq1').checked
  $('touchLogo').setAttribute('aria-pressed',String(active))
  $('touchPad').setAttribute('aria-pressed',String(active))
  $('touchLogo').textContent=active?'Deixa anar el logo':'Simula el toc'
}
$('touchLogo').onclick=()=>{
  $('simq1').checked=!$('simq1').checked
  $('simq1').dispatchEvent(new Event('input',{bubbles:true}))
}
$('simq1').addEventListener('input',logoState)
$('touchPad').onclick=()=>$('touchLogo').click()
$('demoA').onclick=()=>$('test').click()
$('demoB').onclick=()=>$('halt').click()
const demos=new Map([
  [heartTest,{name:'Prova del cor',voice:'cor',help:heartHelp}],
  [pulseTest,{name:'Cor sense fi',voice:'batec',help:pulseHelp}],
  [logoTest,{name:'Toca el logo',voice:'placa',help:logoHelp}],
  [indicatorTest,{name:'Intermitents',voice:'intermitents',help:indicatorHelp}]
])
function showCopy(token){
  const demo=demos.get(token)
  $('touchLogo').hidden=token!==logoTest
  boardDisplay(token===pulseTest)
  $('heartVoice').hidden=!demo
  if(demo)$('heartVoice').innerHTML=speaker(demo.voice)
  $('copyMessage').textContent=demo?.help||'Còpia temporal. Revisa els blocs i prem «Prova». Si surts sense desar, perdràs els canvis.'
}
const step=()=>project?.steps[state.index]
const earned=p=>record(p)?.done
function stars(){
  const count=projects.filter(earned).length
  $('stars').innerHTML=icon('star')+count+' / '+projects.length
  $('stars').setAttribute('aria-label',count+' de '+projects.length+' projectes superats')
  return count
}
function cards(){
  $('filters').innerHTML=['Tots',...editor.levels].map((s,i)=>
    `<button data-tier="${i-1}" aria-pressed="${filter===i-1}">${s}</button>`).join('')
  $('cards').innerHTML=projects.map((p,i)=>{
    if(filter!==-1&&filter!==p.tier)return ''
    const saved=record(p)
    const label=saved?.done?icon('star')+' Superat':saved?'Continua · '+(saved.index+1)+'/'+(p.steps.length+1):''
    return `<a class="card" href="${link(p)}">${tile(p,i)}<span class="num">${number(i)}</span>
      ${label?'<span class="won">'+label+'</span>':''}
      <div class="cardBody">
        <div class="meta"><span class="tier t${p.tier}">${editor.levels[p.tier]}</span>${icon('clock')}${p.mins} min</div>
        <h3>${p.title}${icon('next')}</h3>
        <p>${p.goal}</p>
      </div></a>`
  }).join('')
}
$('filters').onclick=e=>{
  if(!e.target.matches('[data-tier]'))return
  filter=Number(e.target.dataset.tier)
  cards()
  $('filters').querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function home(){
  const last=projects.find(p=>p.id===read('blaiLast')&&record(p)&&!earned(p))
  const p=last||projects.find(p=>!earned(p))
  const i=projects.indexOf(p)
  const resume=p&&record(p)
  $('hero').innerHTML= `<p class="kicker">${p?(resume?'Continua':'Projecte '+number(i))+' · '+p.concept:'Totes les estrelles'}</p>
    <h1 id="featured">${p?p.title:'Ara et toca inventar!'}</h1>
    <p>${p?p.goal+' '+(i===0?'Prova-ho sense robot.':''):'Fes servir el que has après per crear el teu propi programa.'}</p>
    <div class="heroActions"><a class="primary" href="${p?link(p):'#taller'}">${p?resume?'Continua el projecte':'Comença el projecte':'Obre el taller lliure'}${icon('next')}</a>
    <button id="discover">${icon('sound')}Tutorials amb veu</button></div>
    ${landscape}`
  $('discover').onclick=()=>{location.hash='tutorials'}
  cards()
}
function route(event){
  if(event&&routines.leaveForRoute(event))return
  const example=examples.find(item=>exampleLink(item)===location.hash)
  const study=examples.find(item=>lessonLink(item)===location.hash)
  // Reading the explanation must not discard edits to the temporary copy.
  // The lesson itself always runs the original, even for an unfinished draft.
  if(study&&received?.example===study){
    previewDraft={example:study,xml:editor.snapshot(),level:Number($('level').value),
      values:inputs(),changed:received.changed}
  }else if(!study&&(!example||previewDraft?.example!==example))previewDraft=null
  silence()
  remote.leave()
  clearDelivery()
  pointToAction(false)
  coach.leave()
  shelf.leave()
  $('quick')?.remove()
  stop()
  // Preview imported blocks on a separate route. Neither the saved workshop
  // nor its palette level may be replaced just by following a link.
  if(received){
    editor.setLevel(received.previous,false)
    received=null
  }
  $('badCopy').hidden=true
  if(example){
    received={example,xml:exampleXML(example),level:example.tier,...previewDraft,fromLesson:!!previewDraft,previous:Number($('level').value)}
    previewDraft=null
  }else if(location.hash.startsWith(routePrefix)||['#cor','#placa','#batec','#intermitents'].includes(location.hash)){
    try{received={...decodeBlocks(location.hash),previous:Number($('level').value)}}
    catch(e){$('badCopy').textContent=e.message;$('badCopy').hidden=false}
  }
  $('copyNotice').hidden=!received
  showCopy(received?.token)
  const next=projects.find(p=>link(p)===location.hash)
  lesson=study||tutorials.find(t=>'#tutorial/'+t.id===location.hash)
  const explained=location.hash==='#tutorials/exemples'
  const library=location.hash==='#tutorials'||explained
  const driving=location.hash==='#comandament'
  const free=location.hash==='#taller'||!!received
  const inLab=!!next||free||!!lesson
  project=next
  $('lab').hidden=!inLab
  $('home').hidden=inLab||library||driving
  $('remote').hidden=!driving
  $('library').hidden=!library
  $('lab').className=free?'free':study?'tutorial studying':lesson?'tutorial':'guided'
  workshopView(free,received)
  $('robotTools').hidden=!!lesson&&$('stopCable').hidden
  $('backHome').href=study?'#tutorials/exemples':lesson?'#tutorials':example?'#taller':'#projectes'
  $('backHome').setAttribute('aria-label',lesson?'Torna als tutorials':example?'Torna al teu taller':'Torna als projectes')
  document.body.classList.toggle('working',inLab)
  for(const [id,active] of [['toProjects',!free&&!library&&!lesson&&!driving],['toTutorials',library||lesson],['toFree',free],['toRemote',driving]]){
    if(active)$(id).setAttribute('aria-current','page')
    else $(id).removeAttribute('aria-current')
  }
  window.scrollTo(0,0)
  stars()
  if(driving){document.title='Comandament · BlaiBot';remote.enter();return}
  const name=project?.title||lesson?.title||example?.title||demos.get(received?.token)?.name||(explained?'Exemples explicats':library?'Tutorials':received?'Blocs rebuts':free?'Taller lliure':'Projectes de robòtica')
  document.title=name+' · BlaiBot'
  if(library){shelf.showLibrary(explained);if(!explained)coach.library();return}
  if(!inLab){
    home()
    if(location.hash==='#usb'){
      document.title='USB · BlaiBot'
      $('cableMenu').click()
    }
    if(location.hash==='#connecta'||location.hash==='#vincula'){
      document.title='Connexió · BlaiBot'
      if(connection().available)pairingHelp()
      else openRobot()
    }
    return
  }
  for(const id of ['guide','restart','stepProgress','guidedEditor'])$(id).hidden=free
  for(const id of ['freeHelp','freeTools','editor','openTour'])$(id).hidden=!free
  $('labTitle').textContent=name
  $('labTitle').title=name
  $('parts').replaceChildren()
  if(lesson){coach.open(lesson);return}
  configure(project)
  say('Prem Prova per començar.')
  if(free){
    const restored=files.enter()
    if(restored)freeSensors={...defaultSensors,...restored}
    updateCapacity()
    setInputs(received?.values||freeSensors)
    logoState()
    if(received){
      try{
        openEditor(false,received.xml,edited)
        if(!received.fromLesson)compile(editor.workspace)
        editor.setLevel(received.level,false)
        if(example)shelf.activate(example)
        editor.fit()
      }catch(e){
        $('lab').hidden=true
        $('home').hidden=false
        $('badCopy').textContent='No s’ha pogut obrir la còpia. '+e.message
        $('badCopy').hidden=false
        document.body.classList.remove('working')
        home()
      }
      return
    }
    const xml=read('blaibot3')||read('blaibot2')||read('blaibot1')||editor.example
    try{openEditor(false,xml,edited)}
    catch(e){openEditor(false,editor.example,edited);say('Programa desat rebutjat. S’ha obert l’exemple. '+e.message)}
  }else{
    state=record(project)||fresh(project)
    save('blaiLast',project.id)
    try{openEditor(true,state.xml,edited)}
    catch{state=fresh(project);openEditor(true,project.start,edited);say('S’ha recuperat l’inici del projecte.')}
    setInputs(state.values)
    render()
    saveWork()
  }
}
function edited(){
  if($('lab').hidden||lesson)return
  if(editor.inDefinition){routines.changed();cancelOnEdit();updateCapacity();return}
  if(!project){updateCapacity();files.edit()}
  clearDelivery()
  if(received?.example)received.changed=true
  else if(received&&!$('heartVoice').hidden){
    silence()
    showCopy(false)
    $('labTitle').textContent='Blocs rebuts'
    document.title='Blocs rebuts · BlaiBot'
  }
  pointToAction(false)
  cancelOnEdit()
  if(project&&state.solved&&step()){state.solved=false;render()}
  saveWork()
}
$('guideInputs').addEventListener('input',edited)
function sensorsChanged(){
  if(project||lesson||received||editor.inDefinition)return
  freeSensors=inputs()
  files.sensorsChanged()
}
document.querySelector('.inputs').addEventListener('input',sensorsChanged)
$('sliders').addEventListener('input',sensorsChanged)
function progress(){
  const n=project.steps.length+1
  const p=state.index+1
  const bars=Array.from({length:n},(_,i)=>'<span class="'+(i<state.index||i===state.index&&(state.solved||state.done)?'passed':i===state.index?'current':'')+'"></span>').join('')
  $('stepProgress').innerHTML=(state.done?'Superat':'Pas '+p+' de '+n)+'<div class="steps">'+bars+'</div>'
}
function speakProject(suffix){
  const key='p-'+project.id+'-'+suffix
  const old=guide.querySelector('.speaker')
  if(old)old.outerHTML=speaker(key)
  else{
    const kicker=guide.querySelector('.kicker')
    kicker.outerHTML='<div class="guideHead">'+kicker.outerHTML+speaker(key)+'</div>'
  }
  readStep(guide.querySelector('.speaker'))
}
function pointToAction(show){
  for(const node of document.querySelectorAll('.suggested'))node.classList.remove('suggested')
  if(!show)return
  const action=$('parts').querySelector('button')?$('parts'):$('quick')||$('guideInputs').firstElementChild||$('test')
  action.classList.add('suggested')
}
function render(){
  pointToAction(false)
  const current=step()
  guide.scrollTop=0
  guide.classList.toggle('success',!!(state.done||state.solved))
  $('parts').replaceChildren()
  $('quick')?.remove()
  progress()
  if(state.done){celebrate();speakProject('end');return}
  if(!current){ask();speakProject('quiz');return}
  if(state.solved){
    guide.innerHTML=`<p class="kicker">${icon('check')} Pas superat</p>
      <h2>${current.name}</h2><p>${current.why}</p>
      <div class="actions"><button id="nextStep" class="primary">${state.index+1===project.steps.length?'Pregunta final':'Pas següent'}${icon('next')}</button></div>`
    $('nextStep').onclick=advance
    speakProject(state.index+'-why')
    return
  }
  guide.innerHTML=`<p class="kicker">${project.concept}</p>
    <h2>${current.name}</h2><p>${current.text}</p>
    <div class="actions">
      <button id="hint" class="quiet" aria-expanded="false" aria-controls="clue">${icon('hint')}Una pista</button>
      <a class="quiet related" href="#tutorial/${project.id}">${icon('book')}Tutorial</a>
      <button id="retry" class="quiet">${icon('reset')}Torna al pas</button>
    </div>
    <p id="clue" hidden></p>`
  $('hint').onclick=()=>showClue($('clue').hidden)
  speakProject(state.index+'-task')
  $('retry').onclick=retry
  const actions=$('parts')
  for(const k of current.add||[]){
    const [label,style]=pieces[k]
    const b=document.createElement('button')
    b.className='piece '+style
    b.dataset.piece=k
    b.innerHTML=icon('plus')+label
    b.onclick=()=>{try{editor.append(k,current.target);say('Bloc afegit. Prem Prova quan estiguis a punt.')}catch(e){say(e.message)}}
    actions.append(b)
  }
  if(current.edit){
    actions.innerHTML='<button id="editValue" class="outline">'+icon('sliders')+'Canvia el nombre</button>'
    $('editValue').onclick=()=>{try{editor.edit(current.edit)}catch(e){say(e.message)}}
  }
  if(current.preset!==undefined){
    const b=document.createElement('button')
    b.id='quick'
    b.textContent=current.preset+(project.input==='distance'?' cm':' %')
    b.onclick=()=>{setInputs({[project.input]:current.preset});edited();say('Ara prem Prova.')}
    $('guideInputs').append(b)
  }
}
function showClue(show=true,text=step().hint){
  $('clue').hidden=!show
  $('clue').textContent=text
  $('hint').setAttribute('aria-expanded',show)
  $('hint').innerHTML=icon('hint')+(show?'Amaga la pista':'Una pista')
  speakProject(state.index+(show?'-hint':'-task'))
  pointToAction(show)
  guide.scrollTop=show?guide.scrollHeight:0
}
function retry(){
  stop()
  clearDelivery()
  editor.load(state.checkpoint)
  if(project.input)setInputs({[project.input]:state.savedInput??project.initial})
  resetStage()
  state.solved=false
  render()
  saveWork()
  say('Torna-ho a provar. Pots demanar una pista.')
}
$('restart').onclick=()=>{
  if(!confirm('Vols tornar al primer pas d’aquest projecte? Se substituiran els seus blocs i el seu progrés.'))return
  state=fresh(project)
  save(key(project),JSON.stringify(state))
  route()
}
function advance(){
  stop()
  state.index++
  state.solved=false
  state.checkpoint=editor.snapshot()
  state.savedInput=inputs()[project.input]
  editor.workspace.clearUndo()
  say(step()?'Prova el canvi a la pista.':'Recorda què has vist a les proves.')
  render()
  saveWork()
}
function ask(){
  const quiz=project.quiz
  guide.innerHTML=`<p class="kicker">Pregunta final</p><h2>${quiz.question}</h2>
  ${quiz.answers.map((s,i)=>'<button class="outline answer" data-answer="'+i+'">'+s+'</button>').join('')}
  <p id="mistake"></p>`
  for(const button of guide.querySelectorAll('.answer'))button.onclick=()=>{
    if(Number(button.dataset.answer)!==quiz.right){
      button.setAttribute('aria-pressed','true')
      $('mistake').textContent=quiz.clue
      speakProject('clue')
      guide.scrollTop=guide.scrollHeight
      return
    }
    state.done=true
    saveWork()
    stars()
    render()
    say('Has guanyat una estrella!')
  }
}
function celebrate(){
  const later=projects.slice(projects.indexOf(project)+1).find(p=>!earned(p))||projects.find(p=>!earned(p))
  guide.innerHTML=`<p class="kicker">${icon('star')} Projecte superat!</p>
    <h2>Ho has aconseguit!</h2><p>${project.quiz.reason}</p>
    <p class="remix"><b>Inventa.</b> ${project.remix}</p>
    <div class="actions"><a class="primary" href="${later?link(later):'#projectes'}">${later?'Següent projecte':'Tots els projectes'}${icon('next')}</a></div>
    <button class="link" id="remix">Fes-ne una còpia al taller lliure</button>`
  $('remix').onclick=()=>copyToWorkshop(project.tier)
}
function copyToWorkshop(level,sensors={}){
  if((read('blaibot3')||read('blaibot2')||read('blaibot1'))&&!confirm('Vols substituir els blocs del taller lliure per aquesta còpia?'))return
  save('blaibot3',editor.snapshot())
  freeSensors={...freeSensors,...sensors}
  files.detach(freeSensors)
  location.hash='taller'
  window.addEventListener('hashchange',()=>{editor.setLevel(level);editor.fit()},{once:true})
}
function completed(result){
  if(!step())return
  const current=step()
  const times=editor.workspace.getBlocksByType('num_TIMES',true)
  const loopOk=!current.loop||times.length===1&&Number(times[0].getFieldValue('NUM'))===current.loop
  state.solved=loopOk&&current.check(result)
  render()
  saveWork()
  if(!state.solved){say('Encara no. Mira la pista i torna-ho a provar.');showClue()}
  else say('Pas superat! Mira què ha passat.')
}
$('test').onclick=()=>lesson?coach.play():simulate(editor.workspace,completed,message=>{
  if(step()&&!state.solved)showClue(true,message+' '+step().hint)
},undefined,shelf.simulation())
$('keepCopy').onclick=()=>{if(received)copyToWorkshop(Number($('level').value))}
window.addEventListener('hashchange',route)
route()
