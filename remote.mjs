import {board,connection,connectionError} from './ble.mjs'
import {pairingHelp} from './pairing.mjs'
import {cableAvailable} from './cable.mjs'
import {motion} from './live.mjs'
import {advance,centre,scan,control,direction,holdLimit} from './steering.mjs'
import {speaker,silence} from './voice.mjs'
import {padHelp} from './narration.mjs'

const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value
const keys={ArrowUp:'F',ArrowDown:'B',ArrowLeft:'L',ArrowRight:'R',KeyW:'F',KeyS:'B',KeyA:'L',KeyD:'R',KeyQ:'G',KeyE:'H'}
const arrows=[...document.querySelectorAll('[data-drive]')]
const pad=$('remote'),dialog=$('armPad'),state=message=>text('driveState',message)
const message=msg=>{$('padWarning').hidden=!msg;text('padWarning',msg||'')}
const tip='Fletxes o W, A, S, D per conduir. Q i E per fer corbes. Espai per aturar.'
let context,tone
function horn(){
  if(!window.AudioContext)return
  try{
    context??=new AudioContext()
    context.resume().catch(()=>{})
    const gain=context.createGain()
    gain.gain.value=.06
    gain.connect(context.destination)
    tone=context.createOscillator()
    tone.type='triangle'
    tone.frequency.value=392
    tone.connect(gain)
    tone.start()
    tone.stop(context.currentTime+.2)
  }catch{}
}
function silenceHorn(){if(tone){tone.stop();tone=null}}

export function setupRemote(openRobot){
  let visible=false,real=false,active,sequence=0,lights=false,connecting
  let pose=centre(),path=[],last
  $('padSpeaker').innerHTML=speaker('comandament')
  $('padKeys').querySelector('p').textContent=tip
  const allowed=()=>visible&&!pad.hidden&&location.hash==='#comandament'&&!document.hidden&&!document.querySelector('dialog[open]')
  const buttons=['padLights','padHorn','padScan','padSpeed','padReset']
  function lock(on){
    for(const id of buttons)$(id).disabled=on
    // Keep the stop control and all pointer capture targets operable.
    for(const id of ['connectRobot','openRobot','cableMenu','stopCable'])$(id).disabled=on
  }
  function paint(){
    const {x,y,a}=pose
    $('padUnit').setAttribute('transform','translate('+x+' '+y+') rotate('+(a*180/Math.PI)+')')
    if(!last||Math.hypot(x-last.x,y-last.y)>2){
      path.push(x.toFixed(1)+','+y.toFixed(1))
      if(path.length>750)path.shift()
      last={x,y}
      $('padRoute').setAttribute('points',path.join(' '))
    }
  }
  function lamp(on){
    lights=on
    pad.classList.toggle('lampsOn',on)
    $('padLights').setAttribute('aria-pressed',String(on))
  }
  function clearScan(){
    $('padRay').setAttribute('hidden','')
    text('padDistance','—')
  }
  function reset(){
    pose=centre()
    path=[]
    last=null
    clearScan()
    paint()
  }
  function mode(on){
    real=on
    pad.classList.toggle('physical',on)
    $('padSim').setAttribute('aria-pressed',String(!on))
    $('padReal').setAttribute('aria-pressed',String(on))
    $('padReset').hidden=on
    $('padDevice').hidden=!on
    text('padBadge',on?'Robot real':'Simulador')
    text('padDevice',on?board.name:'')
    $('circuit').setAttribute('aria-label',on?'Indicador d’ordres del robot, sense posició real':'Pista del simulador vista des de dalt')
    text('padInfoTitle',on?board.wired?'Control per USB':'Control per Bluetooth':'Com funciona?')
    text('padText',on?'Prem B a la placa per aturar els motors. Si no responen, apaga el robot. El sonar mesura quan prems «Mesura».':padHelp)
    lamp(false)
    reset()
    state(on?'Connectat':'Aturat')
  }

  function cancelTimers(item){
    clearTimeout(item.timer)
    cancelAnimationFrame(item.frame)
    item.button?.classList.remove('pressed')
    pad.classList.remove('driving')
    delete pad.dataset.direction
    silenceHorn()
  }
  function finish(item,label='Aturat'){
    if(active!==item)return
    cancelTimers(item)
    active=null
    lock(false)
    if(visible&&item.run===sequence)state(label)
  }
  function stop(limit=false){
    const item=active
    if(!item||item.stopping)return
    item.stopping=true
    item.limit=limit
    cancelTimers(item)
    if(!item.real)finish(item,limit?'Torna a prémer':'Aturat')
    else{
      state('Aturant…')
      item.controller.abort()
    }
  }
  function draw(item,now){
    if(active!==item||item.stopping)return
    if(now-item.start>=holdLimit){stop(true);return}
    const dt=Math.max(0,Math.min(50,now-item.time))/1000
    item.time=now
    advance(pose,item.op,item.power,dt)
    paint()
    item.frame=requestAnimationFrame(t=>draw(item,t))
  }
  async function send(item){
    const {op,power,controller}=item
    let label='Aturat'
    state('Enviant…')
    try{
      await control(board,op,power,controller.signal,e=>{
        if(item.run!==sequence||item.stopping)return
        if(e.type==='during'&&direction(op))state(motion[op]+' · '+power+' %')
        if(e.type==='during'&&op==='horn')state('Clàxon')
        if(e.type==='ack'&&e.op==='Q'){
          lamp(op==='on')
          label=lights?'Fars encesos':'Fars apagats'
        }
        if(e.type==='ack'&&e.op==='D'){
          text('padDistance',e.value<0?'Sense eco':(e.value/10).toLocaleString('ca')+' cm')
          label='Mesura rebuda'
        }
      })
      if(item.limit||direction(op)&&!item.stopping)label='Torna a prémer'
    }catch(error){
      if(visible&&item.run===sequence){
        mode(false)
        message(connectionError(error,true)+' Comprova l’aturada amb B o apaga el robot.')
        label='Revisa el robot'
      }
    }finally{finish(item,label)}
  }
  function start(op,owner,button){
    if(!allowed()||active||connecting)return
    if(real&&!board.connected){mode(false);message('S’ha perdut la connexió. Comprova el robot.');return}
    silence()
    message('')
    const power=Number($('padSpeed').value)
    const start=performance.now()
    const item=active={run:sequence,op,owner,real,power,button,start,time:start,controller:new AbortController()}
    lock(true)
    if(direction(op)){
      clearScan()
      button.classList.add('pressed')
      pad.dataset.direction=op
      pad.classList.add('driving')
      item.timer=setTimeout(()=>stop(true),holdLimit)
    }
    if(real){send(item);return}
    if(direction(op)){
      state(motion[op]+' · '+power+' %')
      draw(item,start)
    }else if(op==='horn'){
      state('Clàxon')
      horn()
      item.timer=setTimeout(()=>finish(item),210)
    }else if(op==='scan'){
      const hit=scan(pose)
      $('padRay').setAttribute('d','M'+pose.x+' '+pose.y+'L'+hit.x+' '+hit.y)
      $('padRay').removeAttribute('hidden')
      text('padDistance',hit.cm+' cm')
      finish(item,'Fins a la paret')
    }else{
      lamp(op==='on')
      finish(item,lights?'Fars encesos':'Fars apagats')
    }
  }
  const pointer=id=>'p'+id
  for(const button of arrows){
    const op=button.dataset.drive
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||!allowed())return
      e.preventDefault()
      if(active){stop();return}
      try{button.setPointerCapture(e.pointerId)}catch{return}
      start(op,pointer(e.pointerId),button)
    }
    button.onpointermove=e=>{
      if(active?.owner!==pointer(e.pointerId))return
      const box=button.getBoundingClientRect()
      if(!e.buttons||e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)stop()
    }
    button.onlostpointercapture=e=>{if(active?.owner===pointer(e.pointerId))stop()}
    button.oncontextmenu=e=>e.preventDefault()
    // Keyboard and assistive activation without pointer events gives one nudge.
    button.onclick=e=>{
      if(e.detail!==0||active)return
      start(op,'nudge',button)
      if(active?.owner==='nudge'){
        clearTimeout(active.timer)
        active.timer=setTimeout(()=>stop(),200)
      }
    }
  }
  function release(e){
    if(active?.owner===pointer(e.pointerId))stop()
  }
  window.addEventListener('pointerup',release,true)
  window.addEventListener('pointercancel',release,true)
  window.addEventListener('pointerdown',e=>{
    if(visible&&active&&active.owner!==pointer(e.pointerId))stop()
  },true)
  window.addEventListener('keydown',e=>{
    if(!allowed()||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Tab'&&active){stop();return}
    if(e.code==='Escape'||e.code==='Space'&&(active||!e.target.closest('button'))){
      e.preventDefault()
      stop()
      return
    }
    if(e.target.closest('input,textarea,select'))return
    const op=keys[e.code]
    if(!op)return
    e.preventDefault()
    if(e.repeat)return
    if(active){stop();return}
    start(op,e.code,arrows.find(b=>b.dataset.drive===op))
  })
  window.addEventListener('keyup',e=>{if(active?.owner===e.code)stop()},true)
  window.addEventListener('blur',()=>stop())
  window.addEventListener('pagehide',()=>{if(visible){cancelConnection();stop();mode(false)}})
  document.addEventListener('visibilitychange',()=>{
    if(visible&&document.hidden){stop();mode(false)}
  })
  window.addEventListener('boardchange',()=>{
    if(dialog.open&&!connecting&&!board.connected){
      dialog.close()
      mode(false)
      message('S’ha perdut la connexió. Torna a triar «Robot real» per connectar la placa.')
    }
    if(!visible||!real||board.connected)return
    stop()
    mode(false)
    state('Revisa el robot')
    message('Robot desconnectat. Comprova que estigui aturat. Ara controles el simulador.')
  })
  $('padStop').onpointerdown=()=>stop()
  $('padStop').onclick=()=>{
    if(real&&board.wired&&!active)$('stopCable').click()
    else stop()
  }
  $('padLights').onclick=()=>start(lights?'off':'on')
  $('padHorn').onclick=()=>start('horn')
  $('padScan').onclick=()=>start('scan')
  $('padReset').onclick=()=>{if(!real&&!active){reset();state('Aturat')}}
  $('padSpeed').oninput=()=>text('padPower',$('padSpeed').value+' %')
  $('padSim').onclick=()=>{
    stop()
    if(real)mode(false)
  }
  function waiting(request){
    connecting=request
    $('armConfirm').hidden=!!request
    $('armCancel').hidden=!request
    $('armUsb').hidden=!!request||board.connected||!cableAvailable()
    $('armError').dataset.busy=String(!!request)
  }
  function cancelConnection(){
    if(!connecting)return
    connecting.abort()
    waiting(null)
    text('armError','')
  }
  $('armCancel').onclick=()=>{cancelConnection();$('armConfirm').focus()}
  dialog.querySelector('.close').addEventListener('click',cancelConnection)
  dialog.addEventListener('cancel',cancelConnection)
  dialog.addEventListener('close',()=>{if(!dialog.open)cancelConnection()})
  $('padReal').onclick=()=>{
    if(real||active||connecting)return
    if(!board.connected&&!connection().available){
      if(cableAvailable()&&!connection().apple)$('cableMenu').click()
      else openRobot()
      return
    }
    silence()
    const solo=board.link?.info?.robot===0
    text('armError',solo?'La micro:bit funciona, però el Cutebot no ha respost. Apaga el robot, revisa el muntatge i torna a connectar.':'')
    $('armConfirm').disabled=solo
    $('armHelp').hidden=true
    $('armUsb').hidden=board.connected||!cableAvailable()
    $('armConfirm').querySelector('.icon').style.display=board.wired?'none':''
    $('armConfirm').querySelector('span').textContent=board.connected?'Activa el comandament':'Connecta el robot'
    dialog.showModal()
  }
  $('armConfirm').onclick=async()=>{
    if(connecting||!dialog.open||board.link?.info?.robot===0)return
    const request=new AbortController()
    waiting(request)
    const run=sequence
    $('armHelp').hidden=true
    let selected
    text('armError',board.connected?'':'Tria la teva BBC micro:bit.')
    try{
      await board.connect({signal:request.signal,onChoose:device=>{
        selected=device
        text('armError','Comprovant la connexió amb la placa…')
      }})
      if(connecting!==request)return
      if(run!==sequence||!visible||!dialog.open||document.hidden){board.disconnect();return}
      dialog.close()
      mode(true)
      message('')
    }catch(error){
      if(connecting!==request||!dialog.open)return
      text('armError',connectionError(error,true))
      $('armHelp').hidden=!error.stage
      $('armHelp').onclick=()=>{
        dialog.close()
        pairingHelp(error,selected)
      }
    }finally{if(connecting===request)waiting(null)}
  }
  return {
    enter(){sequence++;visible=true;mode(false);message('')},
    leave(){
      if(!visible)return
      visible=false
      sequence++
      stop()
      if(dialog.open)dialog.close()
      cancelConnection()
      if(active?.real)board.disconnect()
      if(active)finish(active)
    }
  }
}
