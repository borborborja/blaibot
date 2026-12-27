import {examples,exampleLink,exampleXML,lessonLink,exampleById} from './examples.mjs'
import {doneKey,practiceHelp} from './exampleShelf.mjs'
import {blockHelp} from './blockHelp.mjs'
import {editor,openEditor} from './editor.mjs'
import {configure} from './simulation.mjs'
import {icon} from './art.mjs'
import {speaker,readStep,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const phases=['Prediu','Entén','Canvia']
const sequences=[
  ['clap','compta-palmades','palmada-avanca','palmades','sortida'],
  ['ulls','line','dos-ulls','mapa-linia','linia-negra','linia-sonar','tunel','expres'],
  ['radar','frena','garatge','linia-sonar'],
  ['comptador','wheel','dues-rodes','velocimetre','roda-aturada','lliurament']
]
function related(item){
  for(const path of sequences){
    const i=path.indexOf(item.id)
    if(i>=0&&path[i+1])return exampleById.get(path[i+1])
  }
  return examples.find(x=>x.topic===item.topic&&x.index>item.index)||examples[item.index+1]
}
const say=text=>$('status').textContent=text

// Keep the highlighted SVG in view inside the read-only board, without
// moving the page or stealing focus from the step button.
export function followBlock(block){
  const area=$('board'),rect=area.getBoundingClientRect()
  const shape=block.getSvgRoot()?.querySelector(':scope > .blocklyPath')
  if(!shape)return
  const b=shape.getBoundingClientRect()
  if(b.top<rect.top+6||b.bottom>rect.bottom-6)area.scrollTop+=b.top-rect.top-22
  if(b.left<rect.left+6||b.right>rect.right-6)area.scrollLeft+=b.left-rect.left-22
}

export function setupExampleGuide({shelf,save,abort,play,toggle,updateButtons}){
  let item,phase,choice,seen
  const guide=$('guide')
  function draw(){
    const next=related(item)
    const voice='ex-'+item.id+'-'+['q','why','try'][phase]
    const open=`<a class="${phase===2?'primary':'quiet'}" href="${exampleLink(item)}">${icon('blocks')}Obre al taller</a>`
    const label=phase===0?'Com funciona?':'Ara tu'
    $('stepProgress').innerHTML=`<span>Pas ${phase+1} de 3</span>
      <div class="phaseNav" role="group" aria-label="Passos de l’exemple">${phases.map((title,i)=>
        `<button data-ex-phase="${i}" aria-label="Pas ${i+1}, ${title}" title="${title}" ${i===phase?'aria-current="step"':''}>${i+1}</button>`).join('')}</div>`
    const back=phase===0?`<a class="quiet" href="#tutorials/exemples">${icon('back')}Exemples</a>`:
      `<button class="quiet" data-ex-phase="${phase-1}">${icon('back')}Anterior</button>`
    let body
    if(phase===0){
      body=`<p class="exGoal">${item.goal}</p>
        <h2 tabindex="-1">${item.question}</h2>
        <div class="choices">${item.answers.map((text,i)=>
          `<button class="outline" data-prediction="${i}" aria-pressed="${choice===i}"><span>${'AB'[i]}</span>${text}</button>`).join('')}</div>
        <p class="exAdvice">Fes una predicció i comprova-la a la pista. Pots avançar bloc a bloc.</p>`
    }else if(phase===1){
      body=`<h2 tabindex="-1">${choice<0?'Com funciona?':choice===item.correct?'Ho has previst!':'Què canvia el resultat?'}</h2>
        <div class="exAnswer"><small>${item.question}</small><strong>${item.answers[item.correct]}</strong></div>
        <ol class="exReason">${item.steps.map(reason=>'<li>'+reason+'</li>').join('')}</ol>`
    }else{
      body=`<h2 tabindex="-1">Ara prova un canvi</h2><p>${item.challenge}</p>
        <p class="playTip">Al taller pots editar una còpia i desar-la amb un nom. L’exemple original es conserva.</p>
        ${practiceHelp(item)}
        ${next?`<a href="${lessonLink(next)}" class="exNext"><small>Continua amb</small>${next.title} ${icon('next')}</a>`:''}`
    }
    const sample=shelf.trial()
    const compare=phase===1&&item.trials.length>1?item.trials[($('trialSelect').selectedIndex+1)%item.trials.length]:null
    const forever=item.rows.at(-1)[0]==='control_forever'
    const laps=sample?.laps||item.laps||1
    const limit=item.previewTicks?'Mostra dels primers quatre segons.':forever?
      'Mostra '+(laps===1?'d’una volta':'de '+laps+' voltes')+'. Al robot es repeteix fins que premis B.':''
    const hint=[sample?'«Simula» fa servir lectures preparades.':'',limit].filter(Boolean).join(' ')
    guide.innerHTML=`<div class="guideHead"><span class="stageName"><b>${phase+1}</b>${phases[phase]}</span>${speaker(voice)}</div>
      <div class="lessonBody">${body}
        ${phase<2?`<div class="exTest"><button class="outline" data-action="try">${icon('play')}${seen?'Torna-ho a provar':'Prova'}</button>${open}</div>`:''}
        ${compare?`<button class="exCompare" data-compare>${icon('play')}Compara amb «${compare.label}»</button>`:''}
        ${phase<2&&hint?`<p class="exHint">${hint}</p>`:''}
      </div>
      <div class="lessonFoot">${back}${phase===2?open:`<button data-ex-phase="${phase+1}" class="primary">${label}${icon('next')}</button>`}</div>`
    guide.scrollTop=0
    updateButtons()
    if(!guide.hidden)readStep(guide.querySelector('.speaker'))
  }
  function change(event){
    if(!item)return
    const b=event.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-ex-phase')){
      silence()
      abort()
      if($('status').querySelector('[data-show-reason]'))say('Prova feta. Pots repetir-la.')
      if(guide.hidden)toggle(true)
      phase=Number(b.dataset.exPhase)
      if(phase===1)save(doneKey(item),'1')
      draw()
      guide.querySelector('h2').focus({preventScroll:true})
      if(matchMedia('(max-width:760px)').matches)guide.scrollIntoView({block:'start'})
    }else if(b.hasAttribute('data-prediction')){
      choice=Number(b.dataset.prediction)
      for(const option of guide.querySelectorAll('[data-prediction]'))option.setAttribute('aria-pressed',String(option===b))
    }else if(b.hasAttribute('data-compare')){
      const select=$('trialSelect')
      select.selectedIndex=(select.selectedIndex+1)%select.options.length
      select.dispatchEvent(new Event('change'))
      play()
    }else if(b.dataset.action==='try')play()
  }
  guide.addEventListener('click',change)
  $('stepProgress').addEventListener('click',change)
  $('trialSelect').addEventListener('change',()=>{
    if(!item)return
    abort()
    seen=false
    blockHelp.start()
    $('trace').textContent='De dalt a baix'
    draw()
  })
  $('status').addEventListener('click',e=>{
    if(!item||!e.target.closest('[data-show-reason]'))return
    $('stepProgress').querySelector('[data-ex-phase="1"]').click()
  })
  return {
    get active(){return !!item},
    settings(){return {maxLaps:shelf.trial()?.laps||item.laps||1,previewTicks:item.previewTicks}},
    open(example){
      item=example
      phase=0
      choice=-1
      seen=false
      configure({id:'exemple'})
      shelf.activate(item,{guide:true})
      guide.classList.remove('success')
      $('trace').textContent='De dalt a baix'
      openEditor(true,exampleXML(item),()=>{})
      $('guidedEditor').inert=true
      $('board').scrollTop=$('board').scrollLeft=0
      blockHelp.load(editor.workspace)
      say('Prem Prova o avança bloc a bloc.')
      draw()
    },
    complete(){
      seen=true
      $('trace').textContent='Prova feta'
      if(phase===0){
        const result=$('status')
        const text=result.textContent
        result.innerHTML=`<button class="link" data-show-reason>Com funciona? ${icon('book')}</button>`
        if(text&&!text.startsWith('Prova')&&!text.startsWith('Mostra'))result.prepend(text.split(' · ')[0]+' · ')
      }
      const again=guide.querySelector('[data-action="try"]')
      if(again)again.innerHTML=icon('play')+'Torna-ho a provar'
      updateButtons()
    },
    leave(){
      item=null
      $('guidedEditor').style.removeProperty('min-height')
      $('guidedEditor').style.removeProperty('min-width')
      $('board').scrollTop=$('board').scrollLeft=0
    }
  }
}
