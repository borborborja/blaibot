import {editor} from './editor.mjs'
import {programs,sameName} from './collection.mjs'
import {inputs} from './simulation.mjs'
import {compile} from './core.mjs'
import {program} from './lessons.mjs'
import {withPieces} from './customBlock.mjs'
import {encodeBlocks,decodeBlocks,cleanName} from './transfer.mjs'
import {speaker} from './voice.mjs'
import {$,el,show,closeAll,ask,action,card,manage,toast} from './shelfUI.mjs'

const fileShelf=$('fileShelf'),saveDialog=$('saveDialog'),nameField=$('programName')
const currentLevel=()=>Number($('level').value)
const stamp=new Intl.DateTimeFormat('ca',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const draftKey='blaiDraft1'
const original=()=>$('copyNotice').hidden

function download(name,blocks){
  if(!blocks)throw Error('Per fer-ne un fitxer editable, encaixa tots els blocs sota l’inici i revisa el comptador. Pots desar un esborrany en aquest navegador.')
  const data=JSON.stringify({format:'BlaiBot',version:1,name,blocks})
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  const link=el('a')
  link.download=name.replace(/[\\/:*?"<>|]+/g,'-')+'.blaibot'
  link.href=url
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
// A single saved block can travel as a one-block program. It opens for
// inspection like any other file, without modifying the receiver's palette.
export function downloadRoutine({name,rows}){
  const blocks=withPieces([['routine',name,rows]],(_,ws)=>encodeBlocks(ws,0))
  download(name,blocks)
}
// External files use the same allow-listed instruction format as shared
// links. Raw Blockly XML is only ever used for local workspace snapshots.
export async function readProgram(file){
  if(file.size>48000)throw Error('El fitxer és massa gran per ser un programa de BlaiBot.')
  try{
    const data=JSON.parse(await file.text())
    if(data?.format!=='BlaiBot'||data.version!==1||typeof data.blocks!=='string'||!data.blocks.startsWith('BB1-'))throw Error()
    const name=cleanName(data.name)
    const {xml,level,rows}=decodeBlocks(data.blocks)
    withPieces(rows,(_,ws)=>compile(ws))
    return {name,xml,level}
  }catch{throw Error('No s’ha pogut obrir. Tria un fitxer .blaibot descarregat des de «Desa».')}
}
export function setupPrograms({read,save,openWorkshop}){
  let active,changed=false,suggestion=''
  $('programVoice').innerHTML=speaker('programes')
  function paint(){
    if(!original())return
    const name=active?.name||suggestion||'Taller lliure'
    $('labTitle').textContent=name
    $('labTitle').title=name
    $('currentProgram').textContent=active?.name||suggestion
    $('myPrograms').setAttribute('aria-label',active||suggestion?'Els meus programes · '+name:'Els meus programes')
    document.title=name+' · BlaiBot'
    $('saveProgram').classList.toggle('changed',changed)
    $('saveProgram').title=changed?'Desa els canvis del taller':'Desa el programa'
    $('saveProgram').querySelector('span').textContent=active&&!changed?'Desat':'Desa'
    $('myPrograms').title=active?'Obre un programa · Ara edites «'+name+'»':'Obre els meus programes'
  }
  function remember(){
    save(draftKey,JSON.stringify({id:active?.id,rev:active?.rev,changed,suggestion,values:inputs()}))
  }
  function enter(){
    active=null
    changed=false
    suggestion=''
    if(!original()){
      $('currentProgram').textContent=''
      $('myPrograms').setAttribute('aria-label','Els meus programes')
      $('saveProgram').classList.remove('changed')
      $('saveProgram').querySelector('span').textContent='Desa'
      $('saveProgram').title='Desa aquesta còpia amb un nom'
      $('myPrograms').title='Obre els meus programes'
      return
    }
    const raw=read(draftKey)
    let values
    try{
      const meta=JSON.parse(raw)
      if(meta?.id)active=programs.all().items.find(item=>item.id===meta.id&&item.rev===meta.rev)
      values=meta?.values||active?.values
      if(meta?.suggestion)suggestion=cleanName(meta.suggestion)
      changed=!!(meta?.changed||meta?.id&&!active||!meta&&read('blaibot3'))
    }catch{changed=true}
    paint()
    return values
  }
  function edit(){
    if(!original()||changed)return
    changed=true
    remember()
    paint()
  }
  editor.onExample=key=>{
    if(!original())return
    active=null
    const example=Array.from($('examples').options).find(option=>option.value===key)
    suggestion=example?programs.suggest(example.textContent):''
    changed=true
    remember()
    paint()
  }
  $('level').addEventListener('change',()=>{if(!editor.inDefinition)edit()})
  function snapshot(name){
    let token=null
    try{token=encodeBlocks(editor.workspace,currentLevel())}catch{}
    return {xml:editor.snapshot(),level:currentLevel(),name,values:inputs(),token}
  }
  function saveAs(continuation){
    const source=active
    let copy=false
    const fallback=original()?suggestion:$('labTitle').textContent
    nameField.value=source?.name||programs.suggest(fallback||'Programa 1')
    $('saveHeading').textContent=source?'Desa els canvis':'Desa el programa'
    $('saveProblem').textContent=''
    function update(){
      const replace=!!source&&!copy&&sameName(source.name,nameField.value.trim().replace(/\s+/g,' '))
      $('saveHere').querySelector('span').textContent=replace?'Actualitza':'Desa'
      $('saveAs').hidden=!replace
      $('saveInfo').textContent=replace?'S’actualitzarà «'+source.name+'». Fes-ne una còpia si vols conservar les dues versions.':
        'Torna’l a obrir des de «Programes» en aquest navegador.'
      $('saveForm').onsubmit=e=>{
        e.preventDefault()
        try{
          const name=cleanName(nameField.value)
          const item=programs.put(snapshot(name),replace?source:null)
          if(original()){
            active=item
            changed=false
            suggestion=''
            save('blaibot3',item.xml)
            remember()
            paint()
          }
          saveDialog.close()
          if(continuation)continuation()
          else toast('«'+item.name+'» desat a Programes')
        }catch(error){$('saveProblem').textContent=error.message}
      }
    }
    nameField.oninput=update
    $('saveAs').onclick=()=>{
      copy=true
      $('saveHeading').textContent='Desa una còpia'
      nameField.value=programs.suggest(source.name)
      update()
      nameField.select()
    }
    $('saveDownload').onclick=()=>{
      try{
        const name=cleanName(nameField.value)
        download(name,snapshot(name).token)
        $('saveProblem').textContent=''
      }catch(error){$('saveProblem').textContent=error.message}
    }
    update()
    show(saveDialog)
    nameField.select()
  }
  $('saveProgram').onclick=()=>saveAs()
  function replace(item,fromFile=false){
    const open=()=>{
      try{
        // Saving first can have just updated this very same program.
        // Never reopen the older snapshot captured when the list opened.
        if(item.id){
          const current=programs.all().items.find(copy=>copy.id===item.id)
          if(!current)throw Error()
          item=current
        }
        openWorkshop(item)
        active=item.id?item:null
        changed=fromFile
        suggestion=fromFile?programs.suggest(item.name):''
        remember()
        paint()
        closeAll()
      }catch{$('fileProblem').textContent='No s’ha pogut obrir aquest programa. El taller s’ha conservat.'}
    }
    if(!original()||changed){
      ask('Desem el que tens al taller?',original()?'Hi ha canvis sense desar. Si continues, es perdran.':
        'Es tancarà la còpia temporal i se substituirà l’esborrany del taller. Els programes amb nom es conservaran.', 'Continua sense desar',open,()=>saveAs(open))
    }else open()
  }
  function list(before,after){
    if(before&&active?.id===before.id){
      active=after
      if(!active)changed=true
      remember()
      paint()
    }
    const {items,problem}=programs.all()
    $('fileProblem').textContent=problem
    const box=$('programList')
    box.replaceChildren()
    if(!items.length){
      const empty=el('div','shelfEmpty')
      empty.append(el('h3','','Encara no hi ha programes'),el('p','','Dona un nom al que tens al taller per tornar-lo a obrir quan vulguis.'),
        action('disk','Desa el del taller',()=>{fileShelf.close();saveAs()}))
      box.append(empty)
    }
    for(const item of items){
      const downloadBtn=action('save','Descarrega',()=>{
        try{download(item.name,item.token);$('fileProblem').textContent=''}
        catch(error){$('fileProblem').textContent=error.message;fileShelf.scrollTop=0}
      })
      const note=editor.levels[item.level]+' · '+stamp.format(item.time)+(item.token?'':' · Esborrany')
      const row=card(item.name,note,'folder',()=>replace(item),manage(programs,item,list,[downloadBtn]))
      const open=action('next','Obre',()=>replace(item),'outline rowGo')
      if(active?.id===item.id){
        row.classList.add('current')
        row.querySelector('small').prepend('Al taller · ')
      }
      row.querySelector('.moreRow').before(open)
      box.append(row)
    }
  }
  $('myPrograms').onclick=()=>{list();show(fileShelf)}
  $('newProgram').onclick=()=>replace({xml:program(),level:currentLevel()})
  $('openFile').onclick=()=>{$('programFile').value='';$('programFile').click()}
  $('programFile').onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    try{
      const item=await readProgram(file)
      if(fileShelf.open)replace(item,true)
    }catch(error){$('fileProblem').textContent=error.message}
  }
  return {
    enter,edit,
    sensorsChanged(){if(original()){if(changed)remember();else edit()}},
    detach(values){save(draftKey,JSON.stringify({changed:true,values}))}
  }
}
