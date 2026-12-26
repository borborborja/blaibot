import {icon} from './art.mjs'
import {compile} from './core.mjs'
import {measure,maxOrders,maxTicks} from './program.mjs'
import {editor} from './editor.mjs'
import {boardDisplay} from './simulation.mjs'
import {speaker,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const lab=$('lab'),bar=$('deskTools'),sidebar=$('toggleStage'),menu=$('toggleHeader')
const pair=matchMedia('(min-width:700px) and (max-width:940px)')
const active=()=>!lab.hidden&&lab.classList.contains('free')
const visible=()=>active()&&!lab.classList.contains('monitoring')
const paletteOpen=()=>$('paletteToggle').getAttribute('aria-expanded')==='true'
let collapsed=false,wide=false,temporarilyClosed=false,touring=false
function describe(button,open,label){
  button.setAttribute('aria-expanded',String(open))
  button.title=(open?'Amaga ':'Mostra ')+label
  button.setAttribute('aria-label',button===menu?(open?'Amplia':'Menú')+' · '+button.title:button.title)
}
function update(){
  const hideSide=active()&&!touring&&(collapsed||temporarilyClosed)
  if(hideSide&&$('stage').classList.contains('running'))$('halt').click()
  lab.classList.toggle('no-stage',hideSide)
  describe(sidebar,!hideSide,'el simulador i l’ajuda')
  describe(menu,!wide,'el menú superior')
  lab.classList.toggle('wide',wide)
  document.body.classList.toggle('wide-workshop',wide)
  menu.innerHTML=icon(wide?'smaller':'wider')+'<span>'+(wide?'Menú':'Amplia')+'</span>'
  // Move the existing controls, preserving all connection and stop handlers.
  if(wide&&$('robotTools').parentNode!==bar)$('viewTools').before($('robotTools'))
  if(!wide&&$('robotTools').parentNode===bar)document.querySelector('header .top').append($('robotTools'))
}
function expand(on){
  wide=on
  update()
  window.scrollTo(0,0)
}
export function workshopView(free,copy){
  wide=collapsed=temporarilyClosed=touring=false
  if(free){
    if(!copy)try{collapsed=localStorage.getItem('blaiHideStage')==='1'}catch{}
    $('paletteToggle').after($('undo'),$('fit'))
    document.querySelector('.panels').before(bar)
    if(pair.matches&&!collapsed)editor.setPalette(false)
  }else{
    $('liveStart').after($('undo'),$('fit'))
    $('desk').prepend(bar)
  }
  update()
}
sidebar.onclick=()=>{
  if(!visible())return
  collapsed=sidebar.getAttribute('aria-expanded')==='true'
  temporarilyClosed=false
  if(!collapsed&&pair.matches)editor.setPalette(false)
  if($('copyNotice').hidden&&!lab.classList.contains('editingBlock'))try{localStorage.setItem('blaiHideStage',collapsed?'1':'0')}catch{}
  update()
  if(!collapsed&&innerWidth<700)$('stage').scrollIntoView({block:'nearest'})
}
menu.onclick=()=>{if(visible())expand(!wide)}
function makeRoom(){
  if(!visible())return
  // On a narrow tablet, show one panel at a time. Closing the palette
  // restores the simulator unless the user deliberately put it away.
  temporarilyClosed=lab.classList.contains('picking')||pair.matches&&paletteOpen()
  update()
}
$('paletteToggle').addEventListener('click',makeRoom)
pair.addEventListener('change',makeRoom)
// A child's layout belongs to the program. Opening a definition can make
// room for its palette without changing the saved tablet preferences.
export function blockView(picking,blank=false){
  const before={collapsed,palette:paletteOpen(),wide}
  if(picking){
    editor.setPalette(false)
    temporarilyClosed=true
  }else{
    editor.setPalette(blank||before.palette)
    temporarilyClosed=pair.matches&&paletteOpen()
  }
  update()
  return ()=>{
    collapsed=before.collapsed
    wide=before.wide
    editor.setPalette(before.palette)
    temporarilyClosed=pair.matches&&before.palette
    update()
  }
}
export function tryBlock(){
  if(!editor.inDefinition)return
  if(lab.classList.contains('no-stage'))sidebar.click()
  if(innerWidth<700)$('stage').scrollIntoView({block:'nearest'})
  $('test').click()
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&wide&&visible()&&!e.defaultPrevented&&!menu.closest('[inert]')&&
     !document.querySelector('dialog[open],.blocklyDropDownDiv[aria-hidden=false]')&&
     !e.target.closest?.('input,textarea,select,[contenteditable=true]'))expand(false)
})
// The tour visits the simulator even if the user's own layout hides it.
$('openTour').addEventListener('click',()=>{
  touring=true
  update()
},true)
$('tour').addEventListener('close',()=>{touring=false;update()})

const seconds=n=>(n/10).toLocaleString('ca')+' s'
const capacity=$('capacity'),dialog=$('capacityDialog')
$('foreverVoice').innerHTML=speaker('bloc-control-forever')
$('orderBar').max=maxOrders
$('timeBar').max=maxTicks
function capacityInfo(){
  let status,label
  try{
    const code=compile(editor.workspace)
    const {orders,ticks,loop}=measure(code)
    boardDisplay(/^(?:[EPWZ]\d\d)+$/.test(code)&&/[EP]/.test(code))
    status=orders+' / '+maxOrders+(loop<0?'':' · ∞')
    label=orders+' ordres de '+maxOrders+', '+seconds(ticks)+(loop<0?'':', es repeteix per sempre')
    $('orderTotal').textContent=orders+' / '+maxOrders
    $('timeTotal').textContent=seconds(ticks)+' / '+seconds(maxTicks)
    $('orderBar').value=orders
    $('timeBar').value=ticks
    $('capacityBars').hidden=false
    $('capacityError').hidden=true
    capacity.dataset.state=orders>=maxOrders*.9||ticks>=maxTicks*.9?'near':'ok'
  }catch(error){
    boardDisplay(false)
    const roots=editor.workspace.getTopBlocks(false)
    const empty=!roots.length||roots.length===1&&['go','routine_start'].includes(roots[0].type)&&!roots[0].getNextBlock()
    status=empty?'0 / '+maxOrders:'Revisa'
    label=empty&&!editor.inDefinition?'Afegeix peces des de «Blocs» o «Els meus blocs».':error.message
    $('capacityError').textContent=label
    $('capacityError').hidden=false
    $('capacityBars').hidden=true
    capacity.dataset.state=empty?'ok':'error'
  }
  capacity.querySelector('span').textContent=status
  capacity.title=(editor.inDefinition?'Capacitat del bloc · ':'Capacitat del programa · ')+label
  capacity.setAttribute('aria-label',capacity.title)
}
let pending
export function updateCapacity(){
  cancelAnimationFrame(pending)
  pending=requestAnimationFrame(()=>{if(active()&&editor.workspace)capacityInfo()})
}
capacity.onclick=()=>{
  $('openPulse').hidden=editor.inDefinition
  $('capacityTitle').textContent=editor.inDefinition?'Quant ocupa aquest bloc?':'Quant ocupa el programa?'
  capacityInfo()
  dialog.showModal()
  dialog.scrollTop=0
}
dialog.addEventListener('close',silence)
$('openPulse').onclick=()=>{
  if(!$('copyNotice').hidden&&!confirm('Vols sortir d’aquesta còpia temporal i obrir «Cor sense fi»?'))return
  dialog.close()
  location.hash='batec'
}
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()})
