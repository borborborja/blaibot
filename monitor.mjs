import {board,connection,connectionError} from './ble.mjs'
import {cableAvailable} from './cable.mjs'
import {pairingHelp} from './pairing.mjs'
import {stream,readingText,motion} from './live.mjs'
import {compile,specs,needsRobot,missingRobot} from './core.mjs'
import {measure,upgrade} from './program.mjs'
import {editor} from './editor.mjs'
import {cancelOnEdit} from './simulation.mjs'
const $=id=>document.getElementById(id)
const monitor=$('monitor'),dialog=$('liveDialog'),lab=$('lab')
let controller,lastBlock,preview,canSlow
const text=(id,value)=>$(id).textContent=value
const seconds=ms=>(ms/1000).toLocaleString('ca',{maximumFractionDigits:3})+' s'
function highlight(block,next){
  lastBlock?.getSvgRoot()?.classList.remove('litBlock')
  preview?.getSvgRoot()?.classList.remove('nextBlock')
  lastBlock=block
  preview=next
  if(!block)return
  const group=block.getSvgRoot()
  group.classList.add('litBlock')
  if(next&&block!==next)next.getSvgRoot().classList.add('nextBlock')
  const box=group.querySelector('.blocklyPath')?.getBoundingClientRect()
  const canvas=$('board').getBoundingClientRect()
  if(box&&(box.top<canvas.top||box.bottom>canvas.bottom||box.left<canvas.left||box.right>canvas.right))
    editor.workspace.centerOnBlock(block.id,true)
}
function lock(on){
  for(const area of document.querySelectorAll('header,.lab-title,#desk'))area.inert=on
  $('exitLive').hidden=on
  $('stopLive').hidden=!on
  $('liveControls').hidden=true
}
function exit(){
  if(controller){stop();return}
  highlight()
  $('events').replaceChildren()
  monitor.hidden=true
  lab.classList.remove('monitoring')
  editor.fit()
}
function mode(){
  const version=board.link?.info?.version
  text('liveTransport',(board.wired?'Cable USB':'Bluetooth')+' · Receptor '+(version||(board.wired?'v4.2 o posterior':'v4.1 o posterior')))
  $('runLive').querySelector('.icon').style.display=board.wired?'none':''
  const manual=$('stepMode').checked
  $('paceOption').hidden=manual||!canSlow
  text('runLabel',manual?(board.connected?'Comença en pausa':'Connecta en pausa'):(board.connected?'Executa al robot':'Tria la placa i executa'))
  text('modeInfo',manual
    ?'El robot esperarà fins que premis «Bloc següent». Amb «Continua» farà la resta del programa tot seguit.'
    :(board.connected?'Quan premis «Executa al robot»':'En triar la placa')+', el programa començarà sense prémer A. Pots fer una pausa o aturar-lo.')
}
function open(){
  cancelOnEdit()
  // Start a received program in step mode unless the user chooses otherwise.
  if(!$('copyNotice').hidden)$('stepMode').checked=true
  $('readyLive').checked=false
  $('runLive').disabled=true
  $('readyLive').disabled=false
  $('slow').checked=false
  canSlow=false
  try{
    const code=compile(editor.workspace)
    if(board.link?.info?.robot===0&&needsRobot(code))throw Error(missingRobot)
    const {extended,loop}=measure(code)
    if(extended&&board.link?.info?.version&&board.link.info.version!=='v4.4')throw Error(upgrade)
    const duration=code.match(/.../g).reduce((t,s)=>t+(s[0]==='W'?Number(s.slice(1))*100:s[0]==='N'?200:500),0)
    canSlow=duration<=(extended?155000:22000)
    $('loopNotice').hidden=loop<0
    text('liveError','')
  }catch(e){$('loopNotice').hidden=true;text('liveError',e.message);$('readyLive').disabled=true}
  mode()
  dialog.showModal()
}
function stop(){
  if(!controller)return
  $('liveControls').hidden=true
  controller.abort()
}
function buttons(state,midBlock=false){
  const paused=state==='paused'
  $('pauseLive').hidden=paused
  $('resumeLive').hidden=!paused
  $('stepLive').disabled=$('resumeLive').disabled=!paused
  $('pauseLive').disabled=state!=='playing'
  text('stepLabel',midBlock?'Acaba el bloc':'Bloc següent')
}
function explain(e,block,part,drive){
  if(e.result!==undefined){
    const yes=part.invert?!e.result:e.result
    const action=yes?'Entrem al «si».':part.hasElse?'Anem al «si no».':'Saltem els blocs del «si».'
    const answer=e.result?'sí':'no'
    const inverse=part.invert?'El «no» canvia el '+answer+' per un '+(yes?'sí':'no')+'. ':''
    const read=readingText(e.op,e.n,e.value).split(' · ').at(-1)
    if(e.op==='D'||e.op==='I'){
      const sonar=e.value<0?'El sonar no ha rebut cap eco.':'El sonar marca '+read+'. La resposta és '+answer+'.'
      return sonar+' '+inverse+action
    }
    return 'El sensor diu que '+answer+'. '+inverse+action
  }
  if((part.innerType||block.type)==='effect')return 'Els fars han fet tota la seqüència de llums.'
  if((part.innerType||block.type)==='signal')return 'Ja han sonat totes les notes del bloc.'
  if(e.op==='S')return 'Ara les rodes quedaran quietes fins a una altra ordre de moviment.'
  if(Object.hasOwn(motion,e.op))return 'Moviment preparat. Les rodes giraran durant una espera o una nota.'
  if(e.op==='W')return drive==='Aturat'?'El robot ha esperat sense moure les rodes.':'Ha acabat el temps de moviment. Les rodes tornen a estar quietes.'
  if(e.op==='N')return 'Ha sonat la nota '+specs.note[3][e.n]+'.'
  if(e.op==='E')return e.n?'Mira el dibuix a la pantalla de la micro:bit.':'S’ha esborrat la pantalla de la micro:bit.'
  if(e.op==='P')return 'S’ha encès un punt a la columna '+Math.floor(e.n/10)+' i la fila '+e.n%10+'.'
  if(e.op==='Y')return 'Mira els llums de sota el robot.'
  if(e.op==='M'||e.op==='Q')return 'Mira els fars de davant. Què ha canviat?'
  if(e.op==='X')return 'Tornem a comptar els girs de les rodes des de zero.'
  if(e.op==='V')return 'La propera nota sonarà amb aquest volum.'
  return 'La placa ha demanat al servo que es posi a '+e.n*2+'°.'
}
async function start(){
  if(controller||!$('readyLive').checked||$('readyLive').disabled)return
  const source=[],parts=[]
  let code
  try{code=compile(editor.workspace,source,parts)}
  catch(e){text('liveError',e.message);return}
  const controls={parts,manual:$('stepMode').checked}
  text('timerTitle',measure(code).loop<0?'Temps actiu':'Temps de la volta')
  const pace=$('slow').checked&&!$('paceOption').hidden?500:0
  dialog.close()
  controller=new AbortController()
  const route=location.hash
  lock(true)
  lab.classList.add('monitoring')
  monitor.hidden=false
  monitor.scrollTop=0
  editor.fit()
  window.scrollTo(0,0)
  $('stopLive').focus({preventScroll:true})
  const log=$('events')
  log.replaceChildren()
  text('eventsHeading','Passos confirmats')
  for(const id of ['timer','lastReading','boardTemp','motors','activeBlock'])text(id,'—')
  text('liveState',board.connected?'Preparem el mode en directe.':'Tria la micro:bit amb el receptor BlaiBot.')
  $('liveHelp').hidden=true
  $('liveLesson').hidden=$('nextPreview').hidden=true
  $('stepLive').onclick=e=>{if(e.detail<=1)controls.step?.()}
  $('resumeLive').onclick=e=>{if(e.detail<=1)controls.resume?.()}
  $('pauseLive').onclick=()=>controls.pause?.()
  buttons('busy')
  let drive='Aturat',active=false,previous,timing,interactive,steps=0
  const label=i=>(parts[i]?.inside||source[i].toString(66)).replaceAll('\u00a0',' ').replace(/(\d)\.(\d)/g,'$1,$2')
  const loops=(i,round)=>(round?' · ∞ Volta '+round:'')+parts[i].loops.map(({cycle,total})=>' · Volta '+cycle+' de '+total).join('')
  function countdown(e,ms,paused=false){
    if(!interactive||e.op!=='W'||!ms||e.n<5&&!paused)return
    const bar=$('timeLeft')
    bar.max=e.n*100
    bar.value=ms
    bar.setAttribute('aria-valuetext',seconds(ms))
    const rest=paused?ms:Math.ceil(ms/100)*100
    text('secondsLeft',(rest===1000?'Falta ':'Falten ')+seconds(rest))
    $('countdown').hidden=false
    if(!paused)timing=e
  }
  function show({index,round},number,caption,why,next){
    timing=null
    $('countdown').hidden=true
    $('liveLesson').hidden=false
    text('stepCaption','Pas '+number+' · '+caption+loops(index,round))
    text('activeBlock',label(index))
    text('explainLive',why)
    $('nextPreview').hidden=next===undefined
    if(next!==undefined)text('nextBlock',label(next.index)+loops(next.index,next.round))
    highlight(source[index],source[next?.index])
  }
  function notify(e){
    if(e.type==='ready'){
      active=true
      interactive=e.interactive
      $('liveControls').hidden=!e.interactive
      text('liveState',e.interactive?'Connectat.':'Receptor v4.0. Actualitza’l per poder fer pauses.')
      text('motors','Aturat')
      return
    }
    if(e.type==='pulse'){
      text('timer',(e.ms/1000).toFixed(1).replace('.',',')+' s')
      text('boardTemp',e.temperature+' °C')
      if(timing&&e.index===timing.index&&e.remaining<=$('timeLeft').value)countdown(timing,e.remaining)
      return
    }
    if(e.type==='done'||e.type==='released'){
      text('motors','Aturat')
      text('liveState',e.type==='done'?'Programa acabat. La placa ha confirmat l’aturada.':'La placa ha confirmat l’aturada. El cable continua connectat.')
      if(e.type==='released'){$('countdown').hidden=true;$('nextPreview').hidden=true}
      return
    }
    if(e.type==='pausing'||e.type==='resuming'){
      buttons('busy')
      text('liveState',e.type==='pausing'?'Demanem una pausa…':'Reprenem el programa…')
      return
    }
    if(e.type==='playing'){
      buttons('playing')
      text('liveState',e.manual?'Fem un sol bloc.':'En marxa')
      $('nextPreview').hidden=true
      return
    }
    const i=e.index,block=source[i],part=parts[i],step=steps+1
    if(e.type==='paused'){
      const mid=!!(e.remaining||part.offset)
      text('liveState',mid?'En pausa dins del bloc':'En pausa · Tu tries quan seguim')
      text('motors','Aturat')
      buttons('paused',mid)
      if(mid){
        const left=e.remaining?(e.op==='N'?'Queden '+seconds(e.remaining)+' de la nota.':'L’espera continuarà des d’aquí.'):'Encara queden ordres dins d’aquest bloc.'
        show(e,step,'En pausa','Les rodes estan quietes. '+left)
        countdown(e,e.remaining,true)
      }else if(previous){
        show(previous,step-1,'Fet',previous.why,e)
      }else{
        show(e,1,'A punt','Què creus que farà? Prem «Bloc següent» per provar-ho.')
      }
      return
    }
    if(e.type==='during'){
      text('motors',drive)
      const now=e.op==='N'?'Sona la nota '+specs.note[3][e.n]+'.':e.duration<e.n*100?'El robot reprèn l’espera.':'El robot espera '+seconds(e.duration)+'.'
      show(e,step,'Ara',now+(drive==='Aturat'?' Les rodes estan quietes.':' Les rodes giren.'))
      countdown(e,e.duration)
      return
    }
    if(Object.hasOwn(motion,e.op)){
      drive=motion[e.op]+(e.n?' · '+e.n+' %':'')
      text('motors',e.op==='S'?drive:'Preparat · '+drive)
    }
    if(e.op==='W'||e.op==='N')text('motors','Aturat')
    if(part.offset+1<part.size){
      show(e,step,'Ara','El robot està fent la seqüència d’aquest bloc.')
      return
    }
    let entry=label(i)
    if((e.op==='W'||e.op==='N')&&drive!=='Aturat')entry+=' · '+drive
    if(e.result!==undefined){
      const reading=readingText(e.op,e.n,e.value)+' · '+(e.result?'Sí':'No')
      text('lastReading',reading)
      entry=reading
    }
    const why=explain(e,block,part,drive)
    previous={index:i,round:e.round,why}
    steps=step
    show(e,step,'Fet',why)
    const row=document.createElement('li')
    const review=document.createElement('button')
    review.textContent=step+'. '+entry+loops(i,e.round)
    review.disabled=true
    review.onclick=()=>{
      show(e,step,'Revisió',why)
      for(const b of log.querySelectorAll('button'))b.removeAttribute('aria-current')
      review.setAttribute('aria-current','step')
    }
    row.append(review)
    log.prepend(row)
    if(log.children.length>500){
      log.lastElementChild.remove()
      text('eventsHeading','Últims 500 passos confirmats')
    }
  }
  try{
    await stream(code,board,controller.signal,notify,pace,controls)
  }catch(e){
    text('liveState',connectionError(e,true))
    $('liveHelp').hidden=!e.stage
    $('liveHelp').onclick=()=>{exit();pairingHelp(e)}
    text('motors',active?'Comprova el robot. Si cal, prem B o apaga’l.':'—')
    if(previous)show(previous,steps,'Últim pas fet',previous.why)
    else{highlight();$('liveLesson').hidden=true}
  }finally{
    controller=null
    lock(false)
    for(const b of log.querySelectorAll('button'))b.disabled=false
    if(log.children.length)text('eventsHeading',steps>500?'Últims 500 passos · Toca’n un per veure el bloc':'Toca un pas per veure el bloc')
    if(location.hash!==route)exit()
  }
}
export function setupMonitor(openRobot){
  window.addEventListener('boardchange',()=>{
    if(!dialog.open)return
    // A previous confirmation must never carry over to another transport.
    $('readyLive').checked=false
    $('runLive').disabled=$('readyLive').disabled=true
    text('liveError','La connexió ha canviat. Tanca aquesta finestra i torna a obrir «En directe».')
  })
  const prepare=()=>board.connected||connection().available?open():
    cableAvailable()&&!connection().apple?$('cableMenu').click():openRobot()
  $('liveStart').onclick=prepare
  $('fromRobot').onclick=()=>{$('robot').close();prepare()}
  $('liveModes').onchange=mode
  $('readyLive').onchange=()=>{$('runLive').disabled=!$('readyLive').checked}
  $('runLive').onclick=start
  $('exitLive').onclick=exit
  $('stopLive').onclick=stop
  window.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
  window.addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('hashchange',()=>{if(!monitor.hidden)exit()})
}
