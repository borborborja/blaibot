import {editor} from './editor.mjs'
import {cleanName,entry,entries,routineXml,rowsXml,indicatorIdeas} from './transfer.mjs'
import {compile} from './core.mjs'
import {downloadRoutine} from './programs.mjs'
import {customs,sameName} from './collection.mjs'
import {speaker,silence} from './voice.mjs'
import {inputs,setInputs,resetStage} from './simulation.mjs'
import {blockView,updateCapacity,tryBlock} from './workshop.mjs'
import {$,el,show,closeAll,ask,action,card,manage,toast} from './shelfUI.mjs'

const shelf=$('blockShelf'),lab=$('lab'),nameField=$('blockName')
const samePieces=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const count=n=>n===1?'1 peça':n+' peces'

// A range is a sequence of adjacent statements. A conditional is one
// statement in the outer stack. Each branch has its own selectable range.
function stacks(ws){
  const groups=[]
  if(!ws)return groups
  function visit(first){
    if(!first)return
    const list=[]
    for(let b=first;b;b=b.getNextBlock()){
      if(b.type!=='control_forever'){
        if(!list.length)groups.push(list)
        list.push(b)
      }
      visit(b.getInputTargetBlock('SUBSTACK'))
      visit(b.getInputTargetBlock('SUBSTACK2'))
    }
  }
  for(const root of ws.getTopBlocks(true)){
    if(root.type==='go')visit(root.getNextBlock())
    else if(root.previousConnection)visit(root)
  }
  return groups
}

export function setupRoutines(){
  const levels=[]
  let selection,session
  const current=()=>levels.at(-1)
  const isFree=()=>!lab.hidden&&lab.classList.contains('free')&&!lab.classList.contains('monitoring')
  $('customVoice').innerHTML=speaker('els-meus-blocs')
  $('makeVoice').innerHTML=speaker('crea-bloc')
  $('pickVoice').innerHTML=speaker('agrupa-peces')
  $('tryBlock').onclick=tryBlock
  function problem(message=''){
    $('routineProblem').hidden=!message
    $('routineProblem').textContent=message
  }
  function refresh(){
    const {items,problem}=customs.all()
    $('blockProblem').textContent=problem
    editor.setRoutines(items)
    render(items)
  }
  function add(item){
    try{
      editor.insertRoutine(item)
      closeAll()
      toast('«'+item.name+'» afegit. Toca el bloc per editar-lo.')
    }catch(error){$('blockProblem').textContent=error.message}
  }
  function render(items){
    const row=(item,idea)=>{
      const buttons=idea?[]:manage(customs,item,refresh,[
        action('save','Descarrega',()=>{
          try{downloadRoutine(item);$('blockProblem').textContent=''}
          catch(error){$('blockProblem').textContent=error.message;shelf.scrollTop=0}
        })
      ])
      const label=idea?'Un flaix groc · Edita':count(item.rows.length)+' · Edita'
      const line=card(item.name,label,idea?'hint':'piece',()=>open({item}),buttons,true)
      const addButton=action('plus','Afegeix',()=>add(item),'rowGo outline')
      addButton.setAttribute('aria-label','Afegeix '+item.name)
      if(idea)line.append(addButton)
      else line.querySelector('.moreRow').before(addButton)
      return line
    }
    $('blockList').replaceChildren(...items.map(item=>row(item,false)))
    if(!items.length)$('blockList').append(el('p','intro','Crea un bloc amb la paleta del taller o agrupa peces del teu programa.'))
    $('blockIdeas').replaceChildren(...indicatorIdeas.map(item=>row(item,true)))
    $('tryIndicators').hidden=!$('copyNotice').hidden
    $('fromSelection').disabled=!stacks(editor.workspace).length
  }

  // The program remains in its own live workspace, including its undo
  // history. Swapping the canvas never serializes a definition as a program.
  function begin(){
    silence()
    closeAll()
    $('shelfToast').hidden=true
    problem()
    if(session)return
    session={title:document.title,status:$('status').textContent,values:inputs(),logo:$('touchLogo').hidden,
      top:window.scrollY,focus:document.activeElement}
    resetStage()
    $('touchLogo').hidden=true
    lab.classList.add('editingBlock')
    document.body.classList.add('editingBlock')
    window.scrollTo(0,0)
  }
  function end(){
    silence()
    problem()
    if(!session)return
    lab.classList.remove('editingBlock')
    document.body.classList.remove('editingBlock')
    document.title=session.title
    setInputs(session.values)
    $('touchLogo').hidden=session.logo
    $('status').textContent=session.status
    updateCapacity()
    session.focus?.focus?.({preventScroll:true})
    window.scrollTo(0,session.top)
    session=null
  }
  function dirty(state=current()){
    return state&&(state.edited||state.name!==state.initial)
  }
  function draw(){
    const s=current()
    if(!s)return
    const nested=levels.length>1
    const back=nested?'Torna a «'+(levels.at(-2).name||'El meu bloc')+'»':'Torna al programa'
    $('backBlock').title=back
    $('backBlock').setAttribute('aria-label',back)
    $('backBlock').querySelector('span').textContent=nested?'Bloc anterior':'Programa'
    $('groupChoice').hidden=!!s.block
    $('groupChoice').querySelector('span').textContent=s.range?'Agrupa al programa':'Afegeix al programa'
    $('groupHere').checked=s.group
    $('keepRoutine').hidden=!s.block||s.kept&&!dirty(s)
    $('unpackRoutine').hidden=!s.block
    $('createBlock').querySelector('span').textContent=s.block?dirty(s)?'Aplica':'Fet':'Desa el bloc'
    $('createBlock').classList.toggle('changed',!!dirty(s))
    $('definitionTip').textContent=s.block&&s.kept&&!dirty(s)?
      'Aquest bloc ja és a «Meus». Toca un nombre o arrossega una peça per provar un canvi. Amb «Aplica» només canviarà aquesta còpia.':
      s.block?
      'Canvia les peces com al programa. «Aplica» canvia aquesta còpia. Amb «Desa a Meus» també podràs fer servir la nova versió en altres programes.':
      s.range?'Modifica les peces i dona un nom al bloc. Amb «Agrupa al programa» un sol bloc rosa substituirà les peces que has triat.':
      s.item?'Canvia el que vulguis. Les còpies que ja has posat en altres programes es conserven.':
      'Posa un nom al bloc i arrossega peces sota l’inici rosa. Quan el desis, també el trobaràs a «Blocs → Meus».'
    document.title=(s.name.trim()||'Crea un bloc')+' · Els meus blocs · BlaiBot'
  }
  function showCanvas(){
    const active=!!current()
    for(const id of ['definitionTools','definitionActions','definitionHelp'])$(id).hidden=!active
    if(!active)return
    nameField.value=current().name
    draw()
    $('status').textContent='Prem Prova per veure què fa el bloc.'
  }
  function open({item,block,range,rows=item?.rows||[]}={}){
    if(!isFree()||selection)return
    begin()
    const name=item?.name||''
    const saved=customs.all().items.find(i=>sameName(i.name,name))
    const state={item,block,range,name,initial:name,group:!!range||!item,edited:false,
      kept:!!saved&&samePieces(saved.rows,rows),values:inputs()}
    levels.push(state)
    showCanvas()
    state.restore=blockView(false,!rows.length)
    try{
      resetStage()
      editor.openDefinition(name,rows)
      state.initialProgram=editor.snapshot()
      updateCapacity()
    }catch(error){
      levels.pop()
      state.restore()
      showCanvas()
      if(!current())end()
      problem(error.message)
    }
  }
  function pop(){
    silence()
    problem()
    resetStage()
    const s=levels.pop()
    editor.closeDefinition()
    s.restore()
    setInputs(s.values)
    showCanvas()
    if(!current())end()
    else updateCapacity()
  }
  function changed(){
    if(!current())return
    problem()
    current().edited=current().initialProgram!==editor.snapshot()
    draw()
  }
  nameField.oninput=()=>{
    if(!current())return
    problem()
    current().name=nameField.value
    editor.defineName(nameField.value)
    draw()
  }
  nameField.onkeydown=event=>{
    if(event.key==='Enter'){event.preventDefault();nameField.blur()}
    event.stopPropagation()
  }
  $('groupHere').onchange=()=>{current().group=$('groupHere').checked}
  function commit(mode='apply',after){
    const s=current()
    if(!s)return
    problem()
    try{
      const unpack=mode==='unpack'
      const keep=!s.block||mode==='keep'
      if(!dirty(s)&&!keep&&!unpack){pop();after?.();return}
      if(!nameField.value.trim())nameField.focus()
      const name=cleanName(nameField.value,32)
      compile(editor.workspace)
      const rows=entries(editor.workspace.getTopBlocks(false)[0].getNextBlock())
      const xml=unpack?rowsXml(rows):routineXml(name,rows)
      if(s.group&&!s.block&&!s.range){
        try{editor.insertionPoint()}
        catch{throw Error('Desmarca «Afegeix al programa» per desar el bloc a Meus. Al programa li cal un sol inici groc.')}
      }
      const previous=keep?customs.all().items.find(entry=>sameName(entry.name,name)):null
      const identical=previous&&previous.name===name&&samePieces(previous.rows,rows)
      const updating=!!s.item?.id&&sameName(s.item.name,name)
      function apply(){
        if(keep&&!identical)customs.put({name,rows},updating?s.item:previous)
        pop()
        if(s.block){
          if(unpack)editor.replace(s.block,s.block,xml)
          else if(name!==s.initial||!samePieces(rows,s.item.rows))editor.updateRoutine(s.block,xml)
        }else if(s.group){
          if(s.range)editor.replace(s.range[0],s.range.at(-1),xml)
          else editor.insertRoutine({name,rows})
        }
        if(keep)refresh()
        toast(unpack?'Peces desagrupades.':keep?'«'+name+'» desat a «Meus».':'Canvis aplicats a «'+name+'».')
        after?.()
      }
      if(previous&&!updating&&!identical)
        ask('Actualitzem «'+name+'» a Meus?', 'Els blocs dels altres programes es conservaran. Si vols guardar les dues versions, torna enrere i tria un altre nom.', 'Actualitza',apply)
      else apply()
    }catch(error){problem(error.message)}
  }
  $('createBlock').onclick=()=>commit()
  $('keepRoutine').onclick=()=>commit('keep')
  $('unpackRoutine').onclick=()=>commit('unpack')
  function back(after){
    if(!current())return
    if(!dirty()){pop();after?.();return}
    const s=current()
    // A copy received via a link disappears when navigating away.
    const keep=after&&s.block&&levels.length===1&&!$('copyNotice').hidden
    const title=s.name.trim()?'Conservem els canvis de «'+s.name.trim()+'»?':'Vols desar els canvis del bloc?'
    const hint=keep?'El programa és temporal. Desa el bloc a Meus per poder-lo tornar a fer servir.':
      'Si surts sense desar, recuperaràs el que hi havia abans d’entrar al bloc.'
    ask(title,hint,'Surt sense desar',()=>{pop();after?.()},()=>commit(keep?'keep':'apply',after),
      keep?'Desa a Meus':s.block?'Aplica':'Desa el bloc')
  }
  $('backBlock').onclick=()=>back()

  // Select directly on the original blocks. The canvas remains scrollable
  // and zoomable, but taps on fields pick their owning statement.
  function pick(){
    if(!isFree()||selection||current())return
    const groups=stacks(editor.workspace)
    if(!groups.length){toast('Primer encaixa alguna peça al programa.');return}
    begin()
    selection={groups,range:[],restore:blockView(true)}
    $('pickBar').hidden=$('pickVoice').hidden=false
    lab.classList.add('picking')
    mark([])
  }
  function mark(range,first=false){
    for(const b of selection.range)b.getSvgRoot()?.classList.remove('inRange')
    selection.range=range
    selection.first=first?range[0]:null
    for(const b of range)b.getSvgRoot()?.classList.add('inRange')
    $('pickSummary').textContent=!range.length?'Toca la primera peça':first?'Toca l’última peça o crea el bloc':count(range.length)+' per agrupar'
    $('finishPick').disabled=!range.length
    $('pickAll').disabled=selection.groups.length>1&&!range.length
  }
  function choose(b){
    if(!selection)return
    while(b&&!b.previousConnection)b=b.getParent()
    if(!b||b.type==='control_forever'){
      $('pickSummary').textContent='Toca una peça de dins de la pila.'
      return
    }
    const group=selection.groups.find(group=>group.includes(b))
    if(!group)return
    const from=group.indexOf(selection.first),to=group.indexOf(b)
    if(from<0)mark([b],true)
    else mark(group.slice(Math.min(from,to),Math.max(from,to)+1))
  }
  function pickEvent(e){
    if(!selection)return
    const block=e.target.closest?.('[data-id]')
    if(!block)return
    const b=editor.workspace.getBlockById(block.getAttribute('data-id'))
    if(!b)return
    e.preventDefault()
    e.stopImmediatePropagation()
    if(e.type==='pointerdown'&&e.button===0&&e.isPrimary)choose(b)
  }
  for(const type of ['pointerdown','click','contextmenu'])$('editor').addEventListener(type,pickEvent,true)
  $('pickAll').onclick=()=>{
    const s=selection
    mark(s.groups.find(group=>group.includes(s.range[0]))||s.groups[0])
  }
  function cancelPick(){
    if(!selection)return
    mark([])
    selection.restore()
    selection=null
    $('pickBar').hidden=$('pickVoice').hidden=true
    lab.classList.remove('picking')
    end()
  }
  $('cancelPick').onclick=cancelPick
  $('finishPick').onclick=()=>{
    if(!selection?.range.length)return
    try{
      const range=selection.range
      const rows=range.map(entry)
      rowsXml(rows)
      cancelPick()
      open({range,rows})
    }catch{problem('Acaba d’encaixar els sensors i les peces dins dels blocs taronja abans d’agrupar-los.')}
  }

  editor.onRoutine=b=>{
    if(!isFree()||selection||document.querySelector('dialog[open]')||b.workspace!==editor.workspace)return
    open({item:b.recipe,block:b})
  }
  editor.onCreate=$('newBlock').onclick=()=>{if(!current())open()}
  editor.onGroup=$('fromSelection').onclick=pick
  $('tryIndicators').onclick=()=>{closeAll();location.hash='intermitents'}
  $('myBlocks').onclick=()=>{const {items,problem}=customs.all();$('blockProblem').textContent=problem;render(items);show(shelf)}
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(customs.prefix))refresh()})
  editor.setRoutines(customs.all().items)
  window.addEventListener('keydown',e=>{
    if(selection&&(e.key==='Delete'||e.key==='Backspace'||(e.ctrlKey||e.metaKey)&&/^[xvzy]$/i.test(e.key))){
      e.preventDefault()
      e.stopImmediatePropagation()
      return
    }
    if(e.key!=='Escape'||e.defaultPrevented||!session||lab.classList.contains('wide')||
      document.querySelector('dialog[open],.blocklyDropDownDiv[aria-hidden=false]'))return
    if(selection)cancelPick()
    else back()
  },true)
  window.addEventListener('beforeunload',event=>{
    if(!levels.some(dirty))return
    event.preventDefault()
    event.returnValue=''
  })
  function leave(after){
    if(selection)cancelPick()
    if(current())back(()=>leave(after))
    else after()
  }
  // Following the workshop link from a temporary example must not save a
  // partially edited definition into the underlying workshop.
  $('toFree').addEventListener('click',e=>{
    if(!session||location.hash!=='#taller')return
    e.preventDefault()
    leave(()=>{})
  })
  return {changed,leaveForRoute(event){
    if(!session)return false
    if(!levels.some(dirty)){leave(()=>{});return false}
    const hash=location.hash
    history.replaceState(null,'',event.oldURL)
    leave(()=>{location.hash=hash})
    return true
  }}
}
