import {icon} from './art.mjs'
import {silence} from './voice.mjs'
import {cancelOnEdit} from './simulation.mjs'
import {customs} from './collection.mjs'

export const $=id=>document.getElementById(id)
export function el(tag,cls='',label=''){
  const node=document.createElement(tag)
  node.className=cls
  if(label)node.textContent=label
  return node
}
export function action(symbol,label,handler,cls='outline'){
  const button=el('button',cls)
  button.type='button'
  button.innerHTML=icon(symbol)
  button.append(document.createTextNode(label))
  button.onclick=handler
  return button
}
let timer
export function toast(message){
  const area=$('shelfToast')
  clearTimeout(timer)
  area.querySelector('span').textContent=message
  area.hidden=false
  timer=setTimeout(()=>area.hidden=true,3200)
}
$('shelfToast').querySelector('button').onclick=()=>$('shelfToast').hidden=true
export function show(dialog){
  silence()
  cancelOnEdit()
  $('shelfToast').hidden=true
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
export function closeAll(){
  for(const dialog of document.querySelectorAll('dialog.shelfDialog[open]'))dialog.close()
}
window.addEventListener('hashchange',()=>{closeAll();$('shelfToast').hidden=true})
for(const dialog of document.querySelectorAll('dialog.shelfDialog'))dialog.addEventListener('close',silence)
export function ask(title,body,label,approve,save,saveLabel='Desa abans'){
  const dialog=$('askShelf')
  $('askHeading').textContent=title
  $('askText').textContent=body
  $('askProblem').textContent=''
  $('saveFirst').hidden=!save
  $('saveFirst').textContent=saveLabel
  $('saveFirst').onclick=()=>{dialog.close();save()}
  $('askYes').textContent=label
  $('askYes').onclick=function confirmCurrent(){
    // Leaving an inner block may immediately ask about its parent.
    try{approve();if($('askYes').onclick===confirmCurrent)dialog.close()}
    catch(e){$('askProblem').textContent=e.message}
  }
  show(dialog)
}
function rename(store,item,onDone,{copy=false}={}){
  const dialog=$('editName'),input=$('newName')
  const block=store===customs
  $('editKind').textContent=block?'Els meus blocs':'Els meus programes'
  $('editHeading').textContent=copy?'Desa una còpia':'Canvia el nom'
  $('renameHint').textContent=block?'Els blocs que ja tens als programes es conserven tal com són.':''
  input.maxLength=block?32:40
  input.value=copy?store.suggest(item.name):item.name
  $('renameProblem').textContent=''
  $('renameForm').onsubmit=e=>{
    e.preventDefault()
    try{
      const updated=store.put({...item,name:input.value},copy?null:item)
      dialog.close()
      onDone(updated)
    }catch(error){$('renameProblem').textContent=error.message}
  }
  show(dialog)
  input.select()
}
export function card(title,subtitle,symbol,activate,actions,custom=false){
  const line=el('div','shelfRow')
  const main=action(symbol,'',activate,'rowMain')
  const label=el('span')
  label.append(el('b','',title),el('small','',subtitle))
  main.append(label)
  main.title=title
  main.setAttribute('aria-label',(custom?'Edita ':'Obre ')+title)
  line.append(main)
  if(actions.length){
    const row=el('div','rowActions')
    row.hidden=true
    const more=action('more','',()=>{
      row.hidden=!row.hidden
      more.setAttribute('aria-expanded',String(!row.hidden))
      if(!row.hidden)row.scrollIntoView({block:'nearest'})
    },'quiet square moreRow')
    more.setAttribute('aria-expanded','false')
    more.setAttribute('aria-label','Opcions de '+title)
    row.append(...actions)
    line.append(more,row)
  }
  return line
}
export function manage(store,item,refresh,other=[]){
  const custom=store===customs
  return [
    action('pencil','Canvia el nom',()=>rename(store,item,updated=>refresh(item,updated))),
    action('copy','Duplica',()=>rename(store,item,()=>refresh(),{copy:true})),
    ...other,
    action('trash','Esborra',()=>ask('Vols esborrar «'+item.name+'»?',custom?
      'Deixarà de sortir a la paleta. Els programes que el fan servir continuaran funcionant.':
      'S’esborrarà la còpia desada en aquest navegador. El programa que tens al taller es mantindrà.',
      'Esborra',()=>{store.remove(item);refresh(item,null)}),'outline danger')
  ]
}
