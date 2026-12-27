import {examples,exampleById,exampleLink,lessonLink,topics,practice,practiceFor} from './examples.mjs'
import {readingLabel,trialPlayer} from './exampleSignals.mjs'
import {icon} from './art.mjs'
import {speaker,silence} from './voice.mjs'
import {editor} from './editor.mjs'
import {resetStage,directions} from './simulation.mjs'

const $=id=>document.getElementById(id)
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[-’']/g,' ')
const aliases={
  motor:'moviment velocitat trajecte motors avançar',lights:'llum llums color led fars so ritme',
  track:'linia negra cinta sensors pista seguidor',sound:'palmada palmades doble picar de mans micròfon so soroll',
  sonar:'sensor ultrasons distancia obstacle paret',wheels:'girs codificadors encoders roda velocitat',
  board:'placa sensors microbit',mission:'repte missió'
}
const searchable=examples.map(item=>normalize([item.id,item.title,item.goal,topics[item.topic],aliases[item.topic],
  ...item.steps].join(' ')))
const favoriteKey='blaiFavoriteExamples1'
export const doneKey=item=>'blaiExplained1.'+item.id

export function practiceHelp(item){
  const key=practiceFor(item)
  if(!key)return ''
  const {id,title,text}=practice[key]
  const warmup=exampleById.get(id)
  const link=id===item.id?'':`<a class="exPrep" href="${lessonLink(warmup)}">${icon('book')}${warmup.title}</a>`
  return `<details class="exPractice"><summary>${title}</summary><p>${text}</p>${speaker('practica-'+key)}${link}</details>`
}

// Draw a small top view of the same car in eight different experiments.
const art={
  track: ['#dbf2ee','<path d="M-5 52 C 51 60 17 2 89 21" stroke="#1b374a" stroke-width="8" fill="none"/>'],
  sonar: ['#dff0fd','<path d="M69 4v56" stroke="#ea8557" stroke-width="10"/><path d="M50 24Q56 32 50 40M56 19Q65 32 56 45" stroke="#2679b1" stroke-width="3" fill="none"/>'],
  sound: ['#f0e5fc','<path d="M51 28v8m5-16v24m6-17v10m6-21v32m6-22v12" fill="none" stroke="#9255b3" stroke-width="3.6" stroke-linecap="round"/>'],
  motor: ['#ddecff','<path d="m51 21 9 11-9 11m14-22 9 11-9 11" fill="none" stroke="#367dd3" stroke-width="5" stroke-linejoin="round"/>'],
  lights:['#fff1c8','<path fill="#f3bc42" d="m44 21 32-12v25l-32-7zM44 37l32-7v25L44 43z"/>'],
  wheels:['#e9ebfe','<path d="M65 20a12 12 0 1 1-13 12" fill="none" stroke="#4764ad" stroke-width="3.5"/><path d="m54 20 12-6v12" fill="#4764ad"/>'],
  board:['#ffebdd','<path fill="#e66557" d="m63 46-13-15C43 20 58 13 63 23 68 13 83 20 76 31Z"/>'],
  mission:['#e0f3db','<path stroke="#17334c" stroke-width="3" d="M54 12v40"/><path fill="#de515c" d="M55 12h22l-5 9 5 10H55z"/>']
}
function sketch(topic){
  const [color,symbol]=art[topic]
  return `<svg class="exArt" viewBox="0 0 82 64" aria-hidden="true" style="background:${color}">
    ${symbol}<g transform="translate(4 9) ${topic==='track'?'rotate(-27 22 22)':''}">
    <rect x="4" y="1" width="21" height="44" rx="5" fill="#17334c"/>
    <rect y="8" width="40" height="30" rx="8" fill="#3683cc" stroke="#17334c" stroke-width="2"/>
    <rect x="5" y="12" width="21" height="22" rx="4" fill="#17334c"/>
    <path d="M10 19h.1m10 0h.1m-10 7q5 6 10 0" fill="none" stroke="#fbce54" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="35" cy="15" r="4" fill="#fff3a1"/><circle cx="35" cy="31" r="4" fill="#fff3a1"/>
    <rect x="39" y="19" width="4" height="8" rx="1" fill="#17334c"/></g></svg>`
}

export function setupExampleShelf({read,save,reset,canDiscard}){
  const shelf=$('exampleShelf'),browser=$('exampleBrowser'),grid=$('exampleGrid')
  const search=$('searchExamples'),topic=$('exampleTopic'),stars=$('showFavourites')
  const select=$('trialSelect'),reading=$('trialReading')
  const choices=new Map()
  let favourites=new Set()
  try{
    const ids=JSON.parse(read(favoriteKey))
    if(Array.isArray(ids))favourites=new Set(ids.filter(id=>exampleById.has(id)))
  }catch{}
  let tier=-1,starred=false,library=false,active,studying=false,position=0
  $('catalogVoice').innerHTML=speaker('exemples')
  $('exampleLevels').innerHTML=['Tots',...editor.levels].map((s,i)=>
    `<button data-ex-tier="${i-1}" aria-pressed="${i===0}">${s}</button>`).join('')
  for(const [id,title] of Object.entries(topics))topic.add(new Option(title,id))
  for(const [level,title] of editor.levels.entries()){
    const group=document.createElement('optgroup')
    group.label=title
    for(const item of examples)if(item.tier===level)group.append(new Option(item.title,item.id))
    $('examples').append(group)
  }
  function card(item){
    const {id,title,goal,tier,topic}=item
    const saved=favourites.has(id),done=read(doneKey(item))==='1'
    const primary=library?lessonLink(item):exampleLink(item)
    const other=library?exampleLink(item):lessonLink(item)
    return `<article class="exampleCard" data-example="${id}">
      <div class="exTop">${sketch(topic)}<div>
        <span class="exTopic">${topics[topic]}</span>
        <span class="exTier t${tier}">${editor.levels[tier]}</span>
      </div>
      <button class="exStar" data-favourite="${id}" aria-label="Preferit · ${title}" aria-pressed="${saved}">${icon('star')}</button></div>
      <h3>${done?'<span class="exDone" title="Explicació completada">'+icon('check')+'</span>':''}${title}</h3>
      <p>${goal}</p>
      <div class="exActions">
        <a class="primary" href="${primary}">${library?icon('book')+'Com funciona?':'Obre al taller'}</a>
        <a class="quiet" href="${other}">${library?'Al taller':'Com funciona?'}</a>
      </div></article>`
  }
  function draw(scroll=true){
    const words=normalize(search.value).trim().split(/\s+/)
    const filtered=!!(tier>=0||topic.value||starred||words[0])
    const matches=examples.filter(item=>(tier===-1||item.tier===tier)&&(!topic.value||topic.value===item.topic)&&
      (!starred||favourites.has(item.id))&&words.every(word=>searchable[item.index].includes(word)))
    if(!filtered)matches.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured))
    for(const button of $('exampleLevels').children)button.setAttribute('aria-pressed',String(+button.dataset.exTier===tier))
    stars.setAttribute('aria-pressed',String(starred))
    $('exampleCount').textContent=matches.length+(matches.length===1?' exemple':' exemples')+
      (filtered?' de '+examples.length:library?' · Prediu, prova i modifica els blocs':' · Obre una còpia sense canviar el teu programa')
    $('clearExamples').hidden=!filtered
    $('noExamples').hidden=!!matches.length
    $('noExamples').textContent=starred&&!favourites.size?'Toca l’estrella d’un exemple per guardar-lo aquí.':'No hi ha cap exemple amb aquests filtres. Prova un altre tema.'
    grid.innerHTML=matches.map(card).join('')
    if(scroll)grid.scrollTop=0
  }
  search.oninput=topic.onchange=()=>draw()
  stars.onclick=()=>{starred=!starred;draw()}
  $('exampleLevels').onclick=e=>{
    const button=e.target.closest('button')
    if(button){tier=+button.dataset.exTier;draw()}
  }
  $('clearExamples').onclick=()=>{
    tier=-1
    starred=false
    topic.value=search.value=''
    draw()
    search.focus()
  }
  grid.onclick=e=>{
    const button=e.target.closest('[data-favourite]')
    if(button){
      const id=button.dataset.favourite
      if(favourites.has(id))favourites.delete(id)
      else favourites.add(id)
      save(favoriteKey,JSON.stringify([...favourites]))
      if(starred)draw(false)
      else button.setAttribute('aria-pressed',String(favourites.has(id)))
      return
    }
    const link=e.target.closest('a')
    if(!link||!shelf.open||e.metaKey||e.ctrlKey||e.shiftKey)return
    if(active&&link.hash!==lessonLink(active)&&!canDiscard()){e.preventDefault();return}
    position=grid.scrollTop
    shelf.close()
    if(link.hash===location.hash){
      e.preventDefault()
      reset()
    }
  }
  function mount(explained){
    library=explained
    $('exampleHeading').textContent=library?'Exemples explicats':'Exemples del taller'
    $('closeExamples').hidden=library
    const destination=library?$('explainedLessons'):shelf
    if(browser.parentNode!==destination)destination.append(browser)
    draw()
  }
  $('browseExamples').onclick=()=>{
    silence()
    if($('stage').classList.contains('running'))$('halt').click()
    mount(false)
    shelf.showModal()
    grid.scrollTop=position
  }
  shelf.addEventListener('close',()=>{if(!library)silence()})
  function showLibrary(explained){
    for(const a of $('tutorialKinds').children){
      if(a.hash===location.hash)a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    $('explainedLessons').hidden=!explained
    $('library').setAttribute('aria-labelledby',explained?'exampleHeading':'libraryTitle')
    for(const node of [$('welcome'),$('libraryTitle').parentNode,$('lessons')])node.hidden=explained
    if(explained)mount(true)
  }

  function trial(){
    return active?.trials[Number(select.value)]
  }
  function displayTrial(){
    const sample=trial()
    $('trialResult').hidden=true
    reading.hidden=!sample
    if(sample){
      const label=sample.laps>1?sample.laps+' voltes':''
      reading.textContent=label?'Mostra · '+label:'Mostra simulada'
    }
    $('stage').classList.toggle('sample',!!sample)
  }
  select.onchange=()=>{
    silence()
    if(active)choices.set(active.id,Number(select.value))
    resetStage()
    displayTrial()
    $('status').textContent=trial()?'Prem Prova per simular la situació.':'Ajusta els sensors i prem Prova.'
  }
  // Manual values belong to the workshop, not the canned readings.
  $('simulate').addEventListener('click',()=>{
    if(!studying&&trial()&&!editor.inDefinition){
      select.value='-1'
      select.onchange()
    }
  })
  function simulation(){
    if(editor.inDefinition)return
    const sample=trial()
    if(!sample)return
    displayTrial()
    const tag=$('trialResult')
    let motion='',color='',peaks=0
    const player=trialPlayer(sample,(key,value,index)=>{
      if(key==='a'&&sample.values.beats&&value>50)peaks++
      reading.textContent=(sample.laps>1?(index+1)+'/'+sample.laps+' · ':'')+readingLabel(key,value)
    })
    function show(text){
      tag.hidden=!text
      tag.textContent=text
    }
    // Retain a visible record of brief movements and flashes. This comes
    // from the executed instructions, even after editing the example.
    player.observe=(cmd,n)=>{
      if(directions[cmd]){
        motion=directions[cmd]
        show(motion)
      }else if(cmd==='M'&&n%10){
        color=['','Vermell','Verd','Groc','Blau','Lila','Cian','Blanc'][n%10]
        show(color)
      }else if(cmd==='S'&&motion)show('Aturat')
    }
    player.finish=()=>{
      if(sample.values.beats)reading.textContent=peaks===0?'Silenci':peaks===1?'1 pic de so':peaks+' pics de so'
      show(motion?'Últim gir o pas · '+motion:color?'Últim color · '+color:'')
    }
    return player
  }
  function activate(item,{guide=false,quick=false}={}){
    active=item
    studying=guide
    const auto=!!item?.trials.length
    select.replaceChildren()
    if(auto){
      item.trials.forEach(({label},i)=>select.add(new Option(label,String(i))))
      if(!guide)select.add(new Option('Sensors manuals','-1'))
      const manual=quick&&['line','obstacle','wheel','clap'].includes(item.id)
      select.value=String(manual?-1:choices.get(item.id)??0)
      if(select.selectedIndex<0)select.selectedIndex=0
    }
    $('exampleTrials').hidden=!auto
    displayTrial()
    const help=$('exampleTips')
    const copy=$('studyExample')
    help.hidden=!item||guide
    $('workshopIntro').hidden=!help.hidden
    copy.hidden=help.hidden||quick
    if(help.hidden)return
    const key='ex-'+item.id+'-why'
    const link=lessonLink(item)
    help.innerHTML=`<div class="guideHead"><h2>${item.title}</h2>${quick?speaker(key):''}</div>
      <p>${item.goal}</p>
      ${item.tip?'<p>'+item.tip+'</p>':''}
      ${auto?'<p>La mostra fa servir lectures preparades. Tria «Sensors manuals» per canviar-les. Al robot, manen els sensors reals.</p>':''}
      ${practiceHelp(item)}
      <a href="${link}" class="outline">${icon('book')}Com funciona?</a>`
    const warmup=help.querySelector('.exPrep')
    if(warmup)warmup.onclick=e=>{if(!canDiscard())e.preventDefault()}
    if(quick)return
    copy.href=link
    $('heartVoice').hidden=false
    $('heartVoice').innerHTML=speaker(key)
    $('copyMessage').textContent='Còpia temporal · '+item.title
  }
  const picked=editor.onExample
  editor.onExample=key=>{
    picked?.(key)
    activate(exampleById.get(key),{quick:true})
  }
  editor.resetExample=reset
  return {showLibrary,activate,simulation,trial,
    leave(){
      if(shelf.open)shelf.close()
      activate(null)
    }}
}
