import {icon,brand,tile} from './art.mjs'
import {blockHelp} from './blockHelp.mjs'
import {projects} from './lessons.mjs'
import {tutorials,phases,outcomes} from './tutorials.mjs'
import {family,modes,welcome,workshop} from './narration.mjs'
import {speaker,readStep,silence} from './voice.mjs'
import {configure,resetStage,setInputs,simulate,stop} from './simulation.mjs'
import {editor,openEditor} from './editor.mjs'
import {specs} from './core.mjs'
import {setupExampleGuide,followBlock} from './exampleGuide.mjs'

const $=id=>document.getElementById(id)
const say=message=>$('status').textContent=message
const project=t=>projects.find(p=>p.id===t.id)
const link=t=>'#tutorial/'+t.id
const key=t=>'blaiTutorial1.'+t.id
const initial=()=>({phase:0,prediction:-1,seen:false,reason:-1,change:-1,tried:false,make:-1,trial:-1,result:-1,created:false,done:false})
const choices=(name,list,selected,correct=-1)=>'<div class="choices">'+list.map((text,i)=>
  `<button class="outline${selected===i&&name==='reason'&&i!==correct?' rethink':''}" data-choice="${name}" data-index="${i}" aria-pressed="${selected===i}"><span>${selected===i&&name==='reason'?icon(i===correct?'check':'hint'):String.fromCharCode(65+i)}</span>${text}</button>`).join('')+'</div>'
const next=(label,action='next')=>`<button class="primary" data-action="${action}">${label}${icon(action==='try'?'play':'next')}</button>`
const chip=(label,text)=>`<div class="thought"><small>${label}</small>${text}</div>`
const feedback=(message,hint=false)=>`<div class="feedback${hint?' tip':''}">${icon(hint?'hint':'check')}<p>${message}</p></div>`
const number=n=>String(n+1).padStart(2,'0')

function setupHelp(){
  for(const [name,data] of [['family',family],['mode',modes]]){
    $(name+'Ideas').innerHTML=data.map(([title,text],i)=>
      `<section class="idea"><div class="guideHead"><h3>${title}</h3>${speaker(name+i)}</div><p>${text}</p></section>`).join('')
  }
  $('openHelp').onclick=$('openFamily').onclick=()=>$('family').showModal()
  $('modeHelp').onclick=()=>$('modes').showModal()
  $('workshopIntro').innerHTML='<div class="guideHead"><h2>Com es juga?</h2>'+speaker('workshop')+'</div><p>'+
    workshop.replace(' Fes servir','</p><p>Fes servir')+'</p>'
}

function sensorLabel(input,value){
  if(input==='line')return 'Línia · '+[1,2,3,4].filter(i=>value&(1<<(i-1))).join(' i ')
  if(input==='distance')return 'Sonar · '+value+' cm'
  if(input)return (input==='sima'?'So':'Llum')+' · '+value+' %'
  return ''
}

function caption({cmd,n,drive,part,result}){
  if(result!==undefined){
    const yes=part.invert?!result:result
    const flip=part.invert?'El «no» gira la resposta. ':''
    return flip+(yes?'Sí. Seguim el primer camí.':part.hasElse?'No. Seguim el «si no».':'No. Saltem el contingut.')
  }
  if(cmd==='W'){
    const time=(n/10).toLocaleString('ca')+' s'
    return (drive==='S'?'Esperem sense moure’ns':drive==='F'?'Continuem avançant':drive==='B'?'Continuem reculant':'Continuem girant')+' · '+time
  }
  if(cmd==='Q')return 'Fars '+['apagats','vermells','verds','grocs','blaus','liles','cian','blancs'][n]
  if(cmd==='E')return 'Pantalla · '+specs.face[3][n]
  if(cmd==='N')return 'Sona la nota '+specs.note[3][n]
  if(cmd==='P')return 'Punt · columna '+Math.floor(n/10)+' · fila '+n%10
  if(cmd==='B')return 'Fem marxa enrere.'
  if(cmd==='X')return 'Comptadors de les rodes a zero.'
  if(cmd==='M'||cmd==='Y'){
    const side=cmd==='M'?['Fars','Far esq.','Far dret']:['Sota','Sota 1','Sota 2']
    return side[Math.floor(n/10)]+' · '+['apagat','vermell','verd','groc','blau','lila','cian','blanc'][n%10]
  }
  return {F:'Engeguem les rodes per avançar.',S:'Aturem els motors.',L:'Preparem el gir a l’esquerra.',R:'Preparem el gir a la dreta.',G:'Corba a l’esquerra.',H:'Corba a la dreta.'}[cmd]
}

export function setupTutorials({read,save,copyToWorkshop,shelf}){
  setupHelp()
  const guide=$('guide')
  let filter=-1,t,p,s,sensors,running=false,manual=false,release,pass=0
  const study=setupExampleGuide({shelf,save,abort,play,toggle,updateButtons})
  function readProgress(item){
    try{
      const data=JSON.parse(read(key(item)))
      if(!data)return null
      const valid=(x,limit,min=-1)=>Number.isInteger(x)&&x>=min&&x<limit
      if(!valid(data.phase,phases.length,0)||!valid(data.prediction,item.answers.length)||
        !valid(data.reason,item.reasons.length)||!valid(data.change,item.alternatives.length)||
        !valid(data.make,item.creations.length))return null
      if(!['seen','tried','created','done'].every(k=>typeof data[k]==='boolean'))return null
      if(data.phase>maxPhase(item,data)||data.tried&&data.change<0||data.created&&(!data.tried||data.make<0))return null
      if(!valid(data.trial,item.compare?.length||0)||!valid(data.result,outcomes[item.id][1].length)||data.created&&data.result===-1)return null
      return data
    }catch{return null}
  }
  function maxPhase(item,data){
    if(data.prediction<0)return 0
    if(!data.seen)return 1
    if(data.reason!==item.cause)return 2
    return data.tried&&(item.requiredChange===undefined||data.change===item.requiredChange)?4:3
  }
  function remember(){
    save(key(t),JSON.stringify(s))
    save('blaiLastTutorial',t.id)
  }
  function cards(){
    $('tutorialFilters').innerHTML=['Tots',...editor.levels].map((level,i)=>
      `<button data-filter="${i-1}" aria-pressed="${filter===i-1}">${level}</button>`).join('')
    $('lessons').innerHTML=tutorials.map((item,i)=>{
      const proj=project(item)
      if(filter!==-1&&filter!==proj.tier)return ''
      const data=readProgress(item)
      const label=data?.done?'Complet':data?'Pas '+(data.phase+1)+' de 5':'3 min'
      return `<a href="${link(item)}" class="lessonTile">
        <div class="lessonArt">${tile(proj,i)}<span class="num">${number(i)}</span></div>
        <div class="lessonInfo">
          <div class="meta"><span class="tier t${proj.tier}">${editor.levels[proj.tier]}</span>${icon(data?.done?'check':data?'book':'clock')}${label}</div>
          <h3>${item.title}</h3><span>${item.topic}${icon('next')}</span>
        </div></a>`
    }).join('')
  }
  $('tutorialFilters').onclick=e=>{
    if(!e.target.matches('[data-filter]'))return
    filter=Number(e.target.dataset.filter)
    cards()
    $('tutorialFilters').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  function library(){
    const remaining=tutorials.filter(item=>!readProgress(item)?.done)
    const last=remaining.find(item=>item.id===read('blaiLastTutorial'))
    const start=last||remaining[0]||tutorials[0]
    const pending=readProgress(start)
    $('welcome').innerHTML=`<div class="meetBot">${brand}</div>
      <div class="intro"><p class="kicker">${tutorials.length-remaining.length} de ${tutorials.length} tutorials completats</p>
        <h1>Aprèn amb en BlaiBot</h1><p>${welcome}</p>
        <div class="heroActions"><a class="primary" href="${link(start)}">${remaining.length?pending?'Continua el tutorial':'Comença aquí':'Torna a practicar'}${icon('next')}</a>
          ${speaker('welcome')}<button class="link" id="howItWorks">Pantalla o robot?</button></div></div>`
    $('howItWorks').onclick=()=>$('modes').showModal()
    cards()
  }
  function content(){
    // The question and its explanation are different recordings. An unexpected
    // prediction never blocks the experiment or costs any project stars.
    let title,body,voice,action=''
    if(s.phase===0){
      voice='predict'
      title=t.predict
      body='<p>'+t.intro+'</p>'+choices('prediction',t.answers,s.prediction)
      action=s.prediction<0?'<span class="instruction">Tria què creus que passarà.</span>':next('Comprova-ho')
    }else if(s.phase===1){
      title=s.seen?'Què ha passat?':'Segueix els blocs'
      voice=s.seen?'see':'run'
      body=chip('La teva predicció',t.answers[s.prediction])
      if(s.seen){
        body+='<h3>'+(s.prediction===t.right?'Ho havies previst!':'Ha passat una altra cosa!')+'</h3>'+feedback(t.see)
        action=next('Descobreix per què')
      }else{
        body+='<p>'+t.run+'</p><p class="playTip">Prem «Prova», o bé «Bloc següent» per anar a poc a poc.</p>'
        action=next('Prova','try')
      }
    }else if(s.phase===2){
      title=t.why
      voice='why'
      body=choices('reason',t.reasons,s.reason,t.cause)
      if(s.reason===t.cause){
        voice='explain'
        body+=feedback(t.explain)
        action=next('Fes un canvi')
      }else if(s.reason>=0){
        voice='hint'
        body+=feedback(t.hint,true)
      }
    }else if(s.phase===3){
      title='Canvia una cosa'
      voice=s.tried?'result'+s.change:'change'
      body='<p>'+t.change+'</p>'+choices('change',t.alternatives,s.change)
      if(s.tried){
        const solved=maxPhase(t,s)===4
        body+=feedback(t.results[s.change],!solved)
        action=solved?next('Inventa'):'<span class="instruction">Prova una altra posició.</span>'
      }else if(s.change>=0)action=next('Prova el canvi','try')
      else action='<span class="instruction">Tria un canvi i fes la prova.</span>'
    }else if(!s.created){
      title='Ara tu!'
      voice='make'
      const other=t.requiredChange!==undefined?'':'<small>El canvi anterior</small>'+choices('change',t.alternatives,s.change)
      body='<p>'+t.make+'</p><div class="customize">'+choices('make',t.creations,s.make)+other+'</div>'
      action=s.make>=0?next('Prova la teva idea','try'):'<span class="instruction">Tria una opció i fes la prova.</span>'
      if(t.compare&&s.trial>=0){
        title='Falta l’altre camí'
        voice='compare'+s.trial
        body=chip('La teva idea',t.creations[s.make])+feedback(t.compare[s.trial])
        action=next('Prova '+t.alternatives[1-s.trial].toLowerCase(),'other')
      }
    }else{
      title='Tutorial complet!'
      voice='end'+s.result
      body=chip('La teva idea',t.alternatives[s.change]+' · '+t.creations[s.make])+
        '<h3>'+outcomes[t.id][1][s.result]+'</h3><p>'+t.share+'</p><div class="continueWith"><a class="primary" href="#projecte/'+t.id+'">'+icon('blocks')+p.title+icon('next')+'</a>'+
        '<button class="outline" data-action="copy">'+icon('save')+'Copia al taller lliure</button>'+
        '<button class="link" data-action="edit">Canvia la teva idea</button></div>'
      action='<a class="quiet" href="#tutorials">'+icon('book')+'Més tutorials</a>'
    }
    return {title,body,voice,action}
  }

  function progress(){
    $('stepProgress').innerHTML=`<span>Pas ${s.phase+1} de 5</span><div class="phaseNav" role="group" aria-label="Passos del tutorial">${phases.map((name,i)=>
      `<button data-phase="${i}" aria-label="Pas ${i+1}, ${name}" title="${name}" ${i===s.phase?'aria-current="step"':''} ${i>maxPhase(t,s)?'disabled':''}>${i+1}</button>`).join('')}</div>`
  }
  function draw(narrate=true){
    const {title,body,voice,action}=content()
    const units=text=>text.replace(/(\d) (cm\b|%|s\b)/g,'$1\u00a0$2')
    guide.classList.toggle('success',s.phase===4&&s.created)
    const previous=s.phase===4&&s.created?
      '<button class="quiet" data-action="repeat">'+icon('reset')+'Torna a practicar</button>':
      s.phase?'<button class="quiet" data-action="previous">'+icon('back')+'Anterior</button>':'<a class="quiet" href="#tutorials">'+icon('book')+'Tutorials</a>'
    guide.innerHTML=`<div class="guideHead">
      <span class="stageName"><b>${s.phase+1}</b>${phases[s.phase]}</span>${speaker('t-'+t.id+'-'+voice)}
      </div>
      <div class="lessonBody"><h2 tabindex="-1">${units(title)}</h2>${units(body)}</div>
      <div class="lessonFoot">
        ${previous}
        ${action}
      </div>`
    guide.scrollTop=0
    progress()
    if(narrate&&!guide.hidden)readStep(guide.querySelector('.speaker'))
    updateButtons()
  }

  // The XML is reconstructed from known choices. Never load a workshop snapshot
  // or make a robot connection while exploring a tutorial.
  function showSample(){
    const example=t.sample(s.phase>=3?s.change:-1,s.phase===4?s.make:-1)
    sensors=p.input?{[p.input]:example.value}:{}
    setInputs(sensors)
    $('sensorLabel').textContent=sensorLabel(p.input,example.value)
    $('sensorLabel').hidden=!p.input
    $('trace').textContent='De dalt a baix'
    resetStage()
    openEditor(true,example.xml,()=>{})
    $('guidedEditor').inert=true
    blockHelp.load(editor.workspace)
    say(s.phase===0?'Primer, fes una predicció.':s.phase===3&&s.change<0?'Tria un canvi.':
      s.phase===4&&s.make<0?'Tria una idea.':'Prova tot el programa o avança un bloc.')
  }

  function canPlay(){
    if(study.active)return true
    return s.phase>0&&(s.phase!==3||s.change>=0)&&(s.phase!==4||s.make>=0)
  }
  function updateButtons(){
    const waiting=running&&!!release&&manual
    $('test').disabled=$('tutorialStep').disabled=!canPlay()||running&&!waiting
    $('test').innerHTML=icon('play')+(waiting?'Continua':'Prova')
    $('halt').disabled=!running
    $('blockBook').disabled=running&&!waiting
    const tryButton=guide.querySelector('[data-action="try"]')
    if(tryButton)tryButton.disabled=running
    const other=guide.querySelector('[data-action="other"]')
    if(other)other.disabled=running
  }
  function abort(){
    pass++
    running=false
    release?.()
    release=null
    stop()
  }
  function toggle(expanded){
    guide.hidden=!expanded
    $('lab').classList.toggle('collapsed',!expanded)
    const control=$('toggleGuide')
    control.setAttribute('aria-expanded',String(expanded))
    control.innerHTML=icon(expanded?'expand':'book')+(expanded?'Amaga la guia':'Mostra la guia')
    if(!expanded)silence()
    editor.fit()
  }
  function go(phase){
    if(phase<0||phase>maxPhase(t,s))return
    const keepResult=phase===2&&s.phase===1&&!running
    abort()
    s.phase=phase
    remember()
    if(guide.hidden)toggle(true)
    if(!keepResult)showSample()
    else say('Pots tornar a provar o repassar els passos.')
    draw()
    guide.querySelector('h2').focus({preventScroll:true})
    if(matchMedia('(max-width:760px)').matches)window.scrollTo(0,0)
  }
  function choose(button){
    const {choice,index}=button.dataset
    const value=Number(index)
    if(s[choice]===value)return
    silence()
    abort()
    s[choice]=value
    if(choice==='prediction'){s.seen=false;s.reason=-1}
    if(choice==='change'||choice==='make'){
      if(s.phase===3)s.tried=false
      s.trial=-1
      s.created=false
    }
    remember()
    if(choice==='change'||choice==='make')showSample()
    draw(choice==='reason')
    guide.querySelector('[data-choice="'+choice+'"][data-index="'+index+'"]').focus({preventScroll:true})
  }

  function play(byHand=false){
    if(!(t||study.active)||!canPlay())return
    silence()
    if(running){
      if(manual&&release){manual=byHand;release();updateButtons()}
      return
    }
    const token=++pass
    running=true
    manual=byHand
    let count=0
    const observed={}
    blockHelp.start()
    updateButtons()
    if(matchMedia('(max-width:760px)').matches)$('stage').scrollIntoView({block:'end'})
    function mark(event,block){
      observed[event.cmd]=event.n
      const loop=event.part.loops[0]
      const lap=loop?loop.cycle+'/'+loop.total:event.round
      const prefix=lap?'Volta '+lap+' · ':''
      const inner=event.part.inside
      const step=inner?inner.replaceAll('\u00a0',' ').replace(/(\d)\.(\d)/g,'$1,$2'):''
      const detail=step||(study.active&&event.result!==undefined?block.toString(38):'')
      const action=detail?detail+(event.result!==undefined?' · '+caption(event):''):caption(event)
      blockHelp.mark(block,(loop?'Volta '+loop.cycle+' de '+loop.total+' · ':prefix)+action)
      $('trace').textContent=prefix+'Bloc '+(++count)
      if(study.active)followBlock(block)
      say(action)
      updateButtons()
    }
    function between(previous,last=false){
      if(last&&manual)return
      return new Promise(resolve=>{
        let timer
        release=()=>{clearTimeout(timer);release=null;resolve()}
        if(!manual)timer=setTimeout(release,previous.cmd==='W'?140:study.active?previous.result!==undefined?420:240:730)
        updateButtons()
      })
    }
    simulate(editor.workspace,()=>{
      if(token!==pass)return
      running=false
      if(study.active){study.complete();return}
      if(s.phase===1)s.seen=true
      if(s.phase===3)s.tried=true
      if(s.phase===4&&!s.created){
        if(t.compare&&(s.trial<0||s.trial===s.change))s.trial=s.change
        else{
          s.result=outcomes[t.id][0](observed)
          s.created=s.done=true
        }
      }
      remember()
      const showResult=s.phase!==2
      if(guide.hidden&&showResult)toggle(true)
      draw(showResult)
      if(showResult){
        const result=$('status')
        result.innerHTML='<button class="link" data-action="result">Mira el resultat '+icon('back')+'</button>'
        if(matchMedia('(min-width:761px)').matches)result.textContent='Prova feta. Pots repetir-la.'
      }
    },()=>{
      if(token!==pass)return
      running=false
      updateButtons()
    },{mark,between,...(study.active?study.settings():{})},study.active?shelf.simulation():undefined)
  }
  $('status').addEventListener('click',e=>{
    if(!t||!e.target.closest('[data-action="result"]'))return
    if(guide.hidden)toggle(true)
    guide.querySelector('h2').focus({preventScroll:true})
    guide.scrollIntoView({block:'start'})
  })
  $('tutorialStep').onclick=()=>play(true)
  $('halt').addEventListener('click',()=>{
    if(!t&&!study.active)return
    abort()
    $('trace').textContent='Aturat'
    updateButtons()
  })
  $('toggleGuide').onclick=()=>toggle(guide.hidden)
  $('stepProgress').onclick=e=>{
    const button=e.target.closest('[data-phase]')
    if(t&&button)go(Number(button.dataset.phase))
  }
  guide.addEventListener('click',e=>{
    if(!t)return
    const button=e.target.closest('button')
    if(!button)return
    if(button.dataset.choice){choose(button);return}
    switch(button.dataset.action){
      case 'previous':go(s.phase-1);break
      case 'repeat':s={...initial(),done:true};go(0);break
      case 'next':go(s.phase+1);break
      case 'try':play();break
      case 'other':
        s.change=1-s.trial
        remember()
        showSample()
        play()
        break
      case 'edit':s.created=false;s.trial=-1;go(4);break
      case 'copy':silence();abort();copyToWorkshop(p.tier,sensors);updateButtons();break
    }
  })
  function open(item){
    $('restart').hidden=true
    guide.setAttribute('aria-label','Guia del tutorial')
    for(const id of ['toggleGuide','tutorialStep','trace'])$(id).hidden=false
    toggle(true)
    if(item.rows){study.open(item);return}
    t=item
    p=project(item)
    s=readProgress(item)||initial()
    configure({id:p.id})
    go(s.phase)
  }
  function leave(){
    if(!t&&!study.active)return
    abort()
    if(study.active)study.leave()
    t=null
    blockHelp.load(null)
    $('guidedEditor').inert=false
    $('test').innerHTML=icon('play')+'Prova'
    $('halt').disabled=false
    guide.setAttribute('aria-label','Guia del projecte')
    for(const id of ['toggleGuide','tutorialStep','trace','sensorLabel'])$(id).hidden=true
  }
  return {library,open,leave,play}
}
