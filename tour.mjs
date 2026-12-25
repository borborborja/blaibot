// A read-only tour points to the existing workshop controls. The modal prevents
// accidental edits, sensor changes or connections while the guide is open.
import {tour} from './narration.mjs'
import {icon} from './art.mjs'
import {readStep,speaker,silence} from './voice.mjs'
import {cancelOnEdit} from './simulation.mjs'
const $=id=>document.getElementById(id)
const dialog=$('tour'),card=$('tourCard'),spot=$('spot')
let step=0,originalY=0
const clamp=(value,min,max)=>Math.max(min,Math.min(value,max))
const px=n=>Math.round(n)+'px'

function position(move=false){
  if(!dialog.open)return
  const w=dialog.clientWidth,h=dialog.clientHeight
  const target=$(tour[step][0])
  if(move)target.scrollIntoView({block:'nearest',behavior:'instant'})
  let box=target.getBoundingClientRect()
  if(target.id==='board'){
    const stack=$('editor').querySelector('.blocklyWorkspace:not(.blocklyFlyout) > .blocklyBlockCanvas')
    const number=stack?.querySelector('.num_DURATION')||stack?.querySelector('.blocklyShadow')
    const focus=(step===3&&number||stack)?.getBoundingClientRect()
    if(focus?.width&&focus.left>=box.left&&focus.right<=box.right&&focus.top>=box.top&&focus.bottom<=box.bottom)box=focus
  }
  const pad=7,gap=18
  let left=Math.max(3,box.left-pad),right=Math.min(w-3,box.right+pad)
  let top=Math.max(3,box.top-pad),bottom=Math.min(h-3,box.bottom+pad)
  const width=card.offsetWidth
  card.style.maxHeight=px(h-24)
  const height=card.offsetHeight
  let x,y
  if(w-right>width+gap+12||left>width+gap+12){
    x=w-right>width+gap+12?right+gap:left-width-gap
    y=clamp((top+bottom-height)/2,12,h-height-12)
  }else{
    // On a narrow display, put the control and the card one above the other.
    x=clamp((left+right-width)/2,12,w-width-12)
    const above=top>h-bottom&&top>=height+gap+12
    if(above)y=top-gap-height
    else{
      if(move&&bottom+height+gap+12>h){
        const previous=scrollY
        window.scrollBy(0,Math.min(top-8,bottom+height+gap+12-h))
        const delta=scrollY-previous
        top-=delta
        bottom-=delta
      }
      bottom=Math.min(bottom,Math.max(top+32,h-height-gap-12))
      y=bottom+gap
      card.style.maxHeight=px(Math.max(100,h-y-12))
    }
  }
  Object.assign(spot.style,{left:px(left),top:px(top),width:px(right-left),height:px(bottom-top)})
  Object.assign(card.style,{left:px(x),top:px(y)})
}
function show(index){
  if(index===tour.length){dialog.close();return}
  if(!tour[index])return
  step=index
  const [,title,text]=tour[index]
  $('tourCount').textContent='Guia del taller · '+(index+1)+' de '+tour.length
  $('tourTitle').textContent=title
  $('tourTip').textContent=text
  $('tourVoice').innerHTML=speaker('tour'+index)
  $('tourPrev').disabled=index===0
  $('tourNext').innerHTML=index===tour.length-1?'Fet'+icon('check'):'Següent'+icon('next')
  if(!dialog.open)dialog.showModal()
  card.scrollTop=0
  position(true)
  readStep($('tourVoice').querySelector('.speaker'))
}
$('openTour').onclick=()=>{
  cancelOnEdit()
  originalY=scrollY
  show(0)
}
$('tourPrev').onclick=()=>show(step-1)
$('tourNext').onclick=()=>show(step+1)
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')show(step+1)
  if(e.key==='ArrowLeft')show(step-1)
})
dialog.addEventListener('close',()=>{
  if(location.hash==='#taller')window.scrollTo(0,originalY)
})
window.addEventListener('hashchange',()=>{if(dialog.open){silence();dialog.close()}})
window.addEventListener('resize',()=>{if(dialog.open)position(true)})
window.addEventListener('scroll',()=>{if(dialog.open)position()},{passive:true})
new ResizeObserver(()=>position()).observe(card)
