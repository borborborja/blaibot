import {stream,readingText,motion} from './live.mjs'
import {compile,specs} from './core.mjs'
import {editor} from './editor.mjs'
import {cancelOnEdit} from './simulation.mjs'
const $=id=>document.getElementById(id)
const monitor=$('monitor'),dialog=$('liveDialog'),lab=$('lab')
let controller,lastBlock
const text=(id,value)=>$(id).textContent=value
function highlight(block){
  lastBlock?.getSvgRoot()?.classList.remove('litBlock')
  lastBlock=block
  if(!block)return
  const group=block.getSvgRoot()
  group.classList.add('litBlock')
  const box=group.querySelector('.blocklyPath')?.getBoundingClientRect()
  const canvas=$('board').getBoundingClientRect()
  if(box&&(box.top<canvas.top||box.bottom>canvas.bottom||box.left<canvas.left||box.right>canvas.right))
    editor.workspace.centerOnBlock(block.id,true)
}
function lock(on){
  for(const area of document.querySelectorAll('header,.lab-title,#desk'))area.inert=on
  $('exitLive').hidden=on
  $('stopLive').hidden=!on
}
function exit(){
  if(controller){controller.abort();return}
  highlight()
  $('events').replaceChildren()
  monitor.hidden=true
  lab.classList.remove('monitoring')
  editor.fit()
}
function open(){
  cancelOnEdit()
  $('readyLive').checked=false
  $('runLive').disabled=true
  $('readyLive').disabled=false
  $('slow').checked=false
  try{
    const code=compile(editor.workspace)
    const duration=code.match(/.../g).reduce((t,s)=>t+(s[0]==='W'?Number(s.slice(1))*100:s[0]==='N'?200:500),0)
    $('paceOption').hidden=duration>22000
    if(!isSecureContext||!navigator.bluetooth)throw Error('Cal un navegador amb Web Bluetooth en un context segur, com HTTPS o localhost.')
    text('liveError','')
  }catch(e){text('liveError',e.message);$('readyLive').disabled=true}
  dialog.showModal()
}
function stop(){controller?.abort()}
function labelOf(block){return block.toString(66).replaceAll('\u00a0',' ')}
async function start(){
  if(controller||!$('readyLive').checked||$('readyLive').disabled)return
  const source=[]
  let code
  try{code=compile(editor.workspace,source)}
  catch(e){text('liveError',e.message);return}
  dialog.close()
  controller=new AbortController()
  const route=location.hash
  lock(true)
  lab.classList.add('monitoring')
  monitor.hidden=false
  editor.fit()
  window.scrollTo(0,0)
  $('stopLive').disabled=false
  $('stopLive').focus({preventScroll:true})
  const log=$('events')
  log.replaceChildren()
  text('eventsHeading','Passos confirmats')
  for(const id of ['timer','lastReading','boardTemp','motors','activeBlock'])text(id,'—')
  text('liveState','Tria la micro:bit amb el receptor v4.')
  let drive='Aturat',active=false
  function notify(e){
    if(e.type==='ready'){
      active=true
      text('liveState','Connectat. Rebo les confirmacions de la placa.')
      text('motors','Aturat')
      return
    }
    if(e.type==='pulse'){
      text('timer',(e.ms/1000).toFixed(1).replace('.',',')+' s')
      text('boardTemp',e.temperature+' °C')
      return
    }
    if(e.type==='done'){
      text('motors','Aturat')
      text('liveState','Programa acabat. La placa ha confirmat l’ordre d’aturada.')
      return
    }
    const block=source[e.index]
    const description=labelOf(block)
    text('activeBlock',description)
    highlight(block)
    if(e.type==='during'){
      text('motors',drive)
      if(e.op==='N')text('activeBlock','Toca '+specs.note[3][e.n])
      return
    }
    let entry=description
    if(Object.hasOwn(motion,e.op)){
      drive=motion[e.op]+(e.n?' · '+e.n+' %':'')
      text('motors',e.op==='S'?drive:'Preparat · '+drive)
    }
    if(e.op==='W'||e.op==='N'){
      text('motors','Aturat')
      if(drive!=='Aturat')entry+=' · '+drive
    }
    if(e.result!==undefined){
      const reading=readingText(e.op,e.n,e.value)+' · '+(e.result?'Sí':'No')
      text('lastReading',reading)
      entry=reading
    }
    const row=document.createElement('li')
    const review=document.createElement('button')
    review.textContent=entry
    review.disabled=true
    review.onclick=()=>{
      highlight(block)
      text('activeBlock',description)
      for(const b of log.querySelectorAll('button'))b.removeAttribute('aria-current')
      review.setAttribute('aria-current','step')
    }
    row.append(review)
    log.prepend(row)
  }
  try{
    await stream(code,navigator.bluetooth,controller.signal,notify,$('slow').checked?500:0)
  }catch(e){
    text('liveState',e.name==='NotFoundError'?'No has triat cap placa.':e.message)
    text('motors',active?'Comprova el robot. Si cal, prem B o apaga’l.':'—')
  }finally{
    controller=null
    lock(false)
    for(const b of log.querySelectorAll('button'))b.disabled=false
    if(log.children.length)$('eventsHeading').textContent='Toca un pas per veure el bloc'
    if(location.hash!==route)exit()
  }
}
export function setupMonitor(){
  $('liveStart').onclick=open
  $('fromRobot').onclick=()=>{$('robot').close();open()}
  $('readyLive').onchange=()=>{$('runLive').disabled=!$('readyLive').checked}
  $('runLive').onclick=start
  $('exitLive').onclick=exit
  $('stopLive').onclick=stop
  window.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
  window.addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('hashchange',()=>{if(!monitor.hidden)exit()})
}
