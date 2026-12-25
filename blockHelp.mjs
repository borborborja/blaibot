import {blocks,blockKey} from './narration.mjs'
import {speaker,readStep,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const dialog=$('blockDialog')
let list=[],index=0,highlight,historyMode=false
const actions=[]
const buttonLabel=text=>document.querySelector('#blockBook span').textContent=text
const root=block=>block.getSvgRoot()
const path=block=>root(block)?.querySelector(':scope > .blocklyPath')
function clear(){
  highlight?.classList.remove('studyBlock')
  highlight=null
}
function show(i,history=historyMode){
  const total=history?actions.length:list.length
  if(i<0||i>=total)return
  historyMode=history
  index=i
  clear()
  const b=history?actions[i].block:list[i]
  const [name,meaning]=blocks[b.type]
  highlight=root(b)
  highlight.classList.add('studyBlock')
  $('blockCounter').textContent=(history?'Pas ':'Peça ')+(i+1)+' de '+total
  $('blockAction').hidden=!history
  $('blockAction').textContent=history?actions[i].what:''
  $('blockTitle').textContent=name
  $('blockMeaning').textContent=meaning
  const label=b.type==='control_if_else'?'si … llavors … si no …':
    b.type==='control_repeat'?'repeteix '+b.getInputTargetBlock('TIMES').getFieldValue('NUM')+' vegades':
    b.toString(68).replaceAll('\u00a0',' ').replace(/(\d)\.(\d)/g,'$1,$2')
  $('blockText').textContent=label
  $('blockText').style.borderColor=path(b).getAttribute('fill')||b.getColour()
  $('blockAudio').innerHTML=speaker(blockKey(b.type))
  $('blockPrev').disabled=i===0
  $('blockNext').disabled=i===total-1
  if(!dialog.open)dialog.showModal()
  readStep($('blockAudio').querySelector('.speaker'))
  dialog.scrollTop=0
}

// The example workspace is inert. Resolve taps against the actual SVG outlines,
// from the innermost sensor to its enclosing control. Numbers belong to their block.
$('board').addEventListener('click',event=>{
  if(!list.length||$('blockBook').disabled)return
  for(let i=list.length-1;i>=0;i--){
    const shape=path(list[i])
    const matrix=shape?.getScreenCTM()
    if(!matrix)continue
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
    if(shape.isPointInFill(point)){show(i,false);return}
  }
})
$('blockBook').onclick=()=>{
  const playing=actions.length>0&&$('stage').classList.contains('running')
  show(playing?actions.length-1:0,actions.length>0)
}
$('blockNext').onclick=()=>show(index+1)
$('blockPrev').onclick=()=>show(index-1)
dialog.addEventListener('close',clear)

export const blockHelp={
  load(workspace){
    clear()
    this.start()
    $('blockBook').hidden=!workspace
    list=workspace?[...$('guidedEditor').querySelectorAll('.blocklyBlockCanvas g[data-id]')]
      .map(g=>workspace.getBlockById(g.dataset.id)).filter(b=>b&&Object.hasOwn(blocks,b.type)):[]
    if(!workspace&&dialog.open){silence();dialog.close()}
  },
  start(){actions.length=0;buttonLabel('Toca un bloc')},
  mark(block,what){
    actions.push({block,what})
    buttonLabel('Què ha fet?')
  }
}
