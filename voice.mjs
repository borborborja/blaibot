import {icon} from './art.mjs'

const $=id=>document.getElementById(id)
let current,rate=1,automatic=false
const playLabel=(symbol,text)=>icon(symbol)+'<span>'+text+'</span>'

// Only the selected recording is loaded, even on the first visit to the library.
export function speaker(key,label='Escolta'){
  return `<div class="speaker" data-read="${key}">
    <button class="speak" data-label="${label}">${playLabel('sound',label)}</button>
    <button class="replay" aria-label="Torna a escoltar des del principi" title="Torna al principi" hidden>${icon('reset')}</button>
    <button class="voiceOptions" aria-label="Opcions de veu" title="Opcions de veu" aria-haspopup="dialog">${icon('sliders')}</button>
  </div>`
}
function paint(group,mode){
  const button=group.querySelector('.speak')
  group.dataset.mode=mode
  const playing=mode==='playing',paused=mode==='paused'
  button.innerHTML=playing?playLabel('pause','Pausa'):paused?playLabel('play','Continua'):
    playLabel('sound',mode==='ended'?'Repeteix':button.dataset.label)
  group.querySelector('.replay').hidden=!playing&&!paused
  button.setAttribute('aria-label',playing?'Pausa la veu':paused?'Continua la veu':
    mode==='ended'?'Torna a escoltar':button.dataset.label)
}
export function silence(ended=false){
  if(!current)return
  const {player,group}=current
  current=null
  player.pause()
  player.removeAttribute('src')
  player.load()
  player.remove()
  paint(group,ended?'ended':'idle')
}
function listen(group,again=false){
  if(!group||!group.isConnected||group.closest('[hidden]')||document.hidden||group.closest('dialog:not([open])'))return
  if(current?.group!==group){
    silence()
    const player=document.createElement('audio')
    player.id='narrator'
    const key=group.dataset.read
    player.src=$('voice-'+key)?.textContent||'voice/'+key+'.mp3'
    player.onended=()=>{if(current?.player===player)silence(true)}
    player.onerror=()=>{if(current?.player===player)unavailable(group)}
    document.body.append(player)
    current={player,group}
  }
  const {player}=current
  group.querySelector('.voiceError')?.remove()
  if(!player.paused&&!again){
    player.pause()
    paint(group,'paused')
    return
  }
  if(again)player.currentTime=0
  player.playbackRate=rate
  paint(group,'playing')
  player.play().catch(error=>{
    if(current?.player===player&&error.name!=='AbortError')unavailable(group)
  })
}
function unavailable(group){
  silence()
  const msg=document.createElement('span')
  msg.className='voiceError'
  msg.setAttribute('role','status')
  msg.textContent='No s’ha pogut reproduir la veu. Pots tornar-hi o seguir llegint.'
  group.append(msg)
}
export function readStep(group){
  silence()
  if(automatic)listen(group)
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const group=button.closest('.speaker')
  if(group){
    if(button.classList.contains('voiceOptions')){
      $('stopVoice').disabled=!current
      $('voiceDialog').showModal()
    }else listen(group,button.classList.contains('replay'))
  }else if(button.closest('#test,#halt,#openRobot,#liveStart,#sendNow,#connectRobot,#fromFree,#simulate,#openHelp,#howItWorks,#modeHelp,#openFamily,#editValue'))silence()
},true)
$('voiceRate').onchange=()=>{
  rate=Number($('voiceRate').value)
  if(current)current.player.playbackRate=rate
}
$('autoRead').onchange=()=>{automatic=$('autoRead').checked}
$('stopVoice').onclick=()=>{silence();$('voiceDialog').close()}
document.addEventListener('close',e=>{
  if(current&&e.target.contains(current.group))silence()
},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
window.addEventListener('pagehide',()=>silence())
