import {editor} from './editor.mjs'
import {cleanName,entry,routineXml,rowsXml,indicatorIdeas} from './transfer.mjs'
import {compile} from './core.mjs'
import {downloadRoutine} from './programs.mjs'
import {customs,sameName} from './collection.mjs'
import {withPieces} from './customBlock.mjs'
import {speaker} from './voice.mjs'
import {$,el,show,closeAll,ask,action,card,manage,rename,toast} from './shelfUI.mjs'

const shelf=$('blockShelf'),creator=$('makeBlock'),detail=$('insideBlock')
function describe(b){
  if(b.type==='routine')return b.recipe.name
  if(b.type==='control_repeat')return 'Repeteix '+b.getInputTargetBlock('TIMES')?.getFieldValue('NUM')+' vegades'
  if(b.type.startsWith('control_if'))return 'Si '+(b.getInputTargetBlock('CONDITION')?.toString(42)||'…')
  return b.toString(72).replaceAll('\u00a0',' ').replace(/(\d)\.(\d)/g,'$1,$2')
}
function chip(b){
  const tone=b.type==='routine'?'custom':b.type.startsWith('control_')?'control':
    ['F','B','L','R','G','H','S','zero'].includes(b.type)?'drive':'output'
  const chip=el('span','codePill '+tone,describe(b))
  if(b.type==='control_if_else')chip.append(' · si no')
  return chip
}
function preview(box,first){
  for(let b=first;b;b=b.getNextBlock()){
    const step=el('div','insideStep')
    step.append(chip(b))
    box.append(step)
    for(const slot of ['SUBSTACK','SUBSTACK2']){
      const branch=b.getInputTargetBlock(slot)
      if(!branch)continue
      const children=el('div','insideBranch')
      if(slot==='SUBSTACK2')children.append(el('b','','Si no'))
      step.append(children)
      preview(children,branch)
    }
  }
}
// Selecting a range never cuts a condition in half. Its children can be
// selected in their own stack, including the body of a forever loop.
function groupsIn(ws){
  const groups=[]
  function visit(first,label){
    if(!first)return
    const list=[]
    const group={label,list}
    for(let b=first;b;b=b.getNextBlock()){
      if(b.type==='control_forever'){
        visit(b.getInputTargetBlock('SUBSTACK'),'Dins de «per sempre»')
        continue
      }
      if(list.length===0)groups.push(group)
      list.push(b)
      if(b.getInputTargetBlock('SUBSTACK'))visit(b.getInputTargetBlock('SUBSTACK'),'Dins de «'+describe(b)+'»')
      if(b.getInputTargetBlock('SUBSTACK2'))visit(b.getInputTargetBlock('SUBSTACK2'),'Si no · '+describe(b))
    }
  }
  for(const root of ws.getTopBlocks(true)){
    if(root.type==='go')visit(root.getNextBlock(),'Quan premi A')
    else if(root.previousConnection)visit(root,'Peces soltes · '+describe(root))
  }
  return groups
}
const count=n=>n===1?'1 peça':n+' peces'
export function setupRoutines(){
  $('customVoice').innerHTML=speaker('els-meus-blocs')
  $('makeVoice').innerHTML=speaker('crea-bloc')
  function refresh(){
    const {items,problem}=customs.all()
    $('blockProblem').textContent=problem
    editor.setRoutines(items)
    render(items)
  }
  function add(item,target){
    try{
      editor.insertRoutine(item)
      closeAll()
      toast('«'+item.name+'» afegit. Toca el bloc per veure les peces.')
    }catch(error){$(target).textContent=error.message}
  }
  function inspect(item,block){
    $('insideHeading').textContent=item.name
    $('insideProblem').textContent=''
    const list=$('insideList')
    list.replaceChildren()
    withPieces(item.rows,first=>preview(list,first))
    const kept=customs.all().items.some(x=>x.name===item.name&&JSON.stringify(x.rows)===JSON.stringify(item.rows))
    $('unpackRoutine').hidden=!block
    $('addRoutine').hidden=!!block
    $('keepRoutine').hidden=kept
    $('insideHelp').textContent=block?'Desagrupa per modificar les peces d’aquesta còpia. Les altres quedaran iguals.':
      'Després d’afegir-lo, toca el bloc al taller per desagrupar-lo i fer-hi canvis.'
    $('addRoutine').onclick=()=>add(item,'insideProblem')
    $('unpackRoutine').onclick=()=>{
      try{
        editor.replace(block,block,rowsXml(item.rows))
        closeAll()
        toast('Peces desagrupades. Ara les pots canviar.')
      }catch(error){$('insideProblem').textContent=error.message}
    }
    $('keepRoutine').onclick=()=>rename(customs,item,updated=>{
      refresh()
      closeAll()
      toast('«'+updated.name+'» desat a Els meus blocs')
    },{install:true})
    show(detail)
  }
  editor.onRoutine=b=>{
    if(!$('lab').classList.contains('free')||$('lab').classList.contains('monitoring')||
       document.querySelector('dialog[open]')||b.workspace!==editor.workspace)return
    inspect(b.recipe,b)
  }
  function render(items){
    const row=(item,idea)=>{
      const buttons=idea?[]:manage(customs,item,refresh,[
        action('save','Descarrega',()=>{
          try{downloadRoutine(item);$('blockProblem').textContent=''}
          catch(error){$('blockProblem').textContent=error.message;shelf.scrollTop=0}
        })
      ])
      const label=idea?'Un flaix groc · 0,6 s':count(item.rows.length)+' · Veure peces'
      const line=card(item.name,label,idea?'hint':'piece',()=>inspect(item),buttons,true)
      const addButton=action('plus','Afegeix',()=>add(item,'blockProblem'),'rowGo outline')
      addButton.setAttribute('aria-label','Afegeix '+item.name)
      if(idea)line.append(addButton)
      else line.querySelector('.moreRow').before(addButton)
      return line
    }
    $('blockList').replaceChildren(...items.map(item=>row(item,false)))
    if(!items.length)$('blockList').append(el('p','intro','Agrupa unes quantes peces del taller, posa-hi un nom i aprofita-les en altres programes.'))
    $('blockIdeas').replaceChildren(...indicatorIdeas.map(item=>row(item,true)))
    $('tryIndicators').hidden=!$('copyNotice').hidden
  }
  function openCreator(){
    const groups=groupsIn(editor.workspace)
    $('makeForm').hidden=!groups.length
    $('noPieces').hidden=!!groups.length
    $('buildFirst').onclick=closeAll
    if(!groups.length){show(creator);return}
    const input=$('blockName'),select=$('stackChoice'),area=$('pieceChoices')
    input.value=''
    $('makeProblem').textContent=''
    $('groupHere').checked=true
    select.replaceChildren(...groups.map(({label,list},i)=>new Option(label+' · '+count(list.length),String(i))))
    select.hidden=groups.length===1&&groups[0].label==='Quan premi A'
    let start,end,nextTapEnds
    const stack=()=>groups[Number(select.value)].list
    function paint(){
      for(const [i,child] of Array.from(area.children).entries())
        child.setAttribute('aria-pressed',String(i>=start&&i<=end))
      $('pickSummary').textContent=nextTapEnds?'Ara toca l’última o crea el bloc':count(end-start+1)+(end===start?' triada':' triades')
    }
    function all(){
      start=0
      end=stack().length-1
      nextTapEnds=false
      paint()
    }
    function chooseStack(){
      area.replaceChildren(...stack().map((b,i)=>{
        const btn=el('button','pickPiece')
        btn.type='button'
        btn.append(el('span','pieceIndex',String(i+1)),chip(b))
        if(b.type==='control_repeat'||b.type.startsWith('control_if'))
          btn.append(el('small','','Amb les peces de dins'))
        btn.onclick=()=>{
          if(nextTapEnds){[start,end]=[Math.min(start,i),Math.max(start,i)];nextTapEnds=false}
          else{start=end=i;nextTapEnds=stack().length>1}
          paint()
        }
        return btn
      }))
      area.scrollTop=0
      all()
    }
    select.onchange=chooseStack
    $('pickAll').onclick=all
    chooseStack()
    $('makeForm').onsubmit=e=>{
      e.preventDefault()
      const chosen=stack().slice(start,end+1)
      try{
        const name=cleanName(input.value,32)
        const rows=chosen.map(entry)
        const xml=routineXml(name,rows)
        withPieces(rows,(_,ws)=>compile(ws))
        const previous=customs.all().items.find(item=>sameName(item.name,name))
        function create(){
          customs.put({name,rows},previous)
          if($('groupHere').checked)editor.replace(chosen[0],chosen.at(-1),xml)
          refresh()
          closeAll()
          toast('«'+name+'» desat. El trobaràs a «Els meus blocs».')
        }
        if(previous)ask('Actualitzem «'+name+'»?', 'Les còpies dels programes anteriors no canviaran. Per conservar les dues versions a la llista, torna enrere i tria un altre nom.', 'Actualitza',create)
        else create()
      }catch(error){$('makeProblem').textContent=error.message}
    }
    show(creator)
  }
  $('newBlock').onclick=openCreator
  $('tryIndicators').onclick=()=>{closeAll();location.hash='intermitents'}
  $('myBlocks').onclick=()=>{const {items,problem}=customs.all();$('blockProblem').textContent=problem;render(items);show(shelf)}
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(customs.prefix))refresh()})
  editor.setRoutines(customs.all().items)
}
