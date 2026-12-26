import {inject as injectWorkspace} from 'blockly/core'
import {block,val,opt,program,conditional,repeat,forever,pause,attr,pieces} from './lessons.mjs'
import * as S from 'scratch-blocks'
import {validNumber,limits,hint,specs,isSensor} from './core.mjs'
import {registerCustomBlock} from './customBlock.mjs'
import {routineXml,rowsXml,decodeBlocks,indicatorTest} from './transfer.mjs'
const $=id=>document.getElementById(id)
S.ScratchMsgs.setLocale('ca')
// The category flyout scales with the workspace. Leave room for a finger.
S.FlyoutButton.TEXT_MARGIN_Y=21
registerCustomBlock()
const say=s=>$('status').textContent=s
const dialog=$('numberDialog'), entry=$('entry'), slider=$('slider')
// Scratch opens the editor on pointerup. A touch can otherwise synthesize
// a click on the new dialog button under that very same fingertip.
$('board').addEventListener('touchend',event=>{
 if(dialog.open&&event.cancelable)event.preventDefault()
},{capture:true,passive:false})
function editNumber(field,name){
 const [min,max,scale]=limits[name]
 $('range').textContent=hint(name)
 entry.inputMode=scale===1?'numeric':'decimal'
 Object.assign(slider,{min,max,step:1/scale,value:field.getValue()})
 entry.value=slider.value
 const check=()=>{
   const n=validNumber(name,entry.value)
   $('accept').disabled=n===null
   entry.setAttribute('aria-invalid',String(n===null))
   $('help').textContent=n===null?'Fora dels límits. Prova la barra.':'Pots escriure o moure la barra.'
   if(n!==null)slider.value=n
   return n
 }
 entry.oninput=check
 slider.oninput=()=>{entry.value=slider.value;check()}
 $('choose').onsubmit=e=>{
   e.preventDefault()
   const n=check()
   if(n===null)return
   field.setValue(String(n))
   dialog.close()
 }
 check()
 dialog.showModal()
 entry.select()
}
$('cancel').onclick=()=>dialog.close()
for(const name of Object.keys(limits)){
 S.Blocks['num_'+name]={init(){
   this.jsonInit({message0:'%1',args0:[{type:'field_input',name:'NUM',text:String(limits[name][0])}],
     output:'Number',outputShape:S.OUTPUT_SHAPE_ROUND,extensions:['colours_textfield']})
   const field=this.getField('NUM')
   field.setValidator(raw=>{
     const n=validNumber(name,raw)
     if(n===null){say('Valor rebutjat. '+hint(name));return null}
     return String(n)
   })
   field.showEditor_=()=>editNumber(field,name)
 }}
}
function define(type,message0,extensions,args0=[]) {
  S.Blocks[type]={init(){this.jsonInit({type,message0,args0,extensions})}}
}
define('go','Quan premi A',['colours_event','shape_hat'])
for(const [id,title] of Object.entries({F:'avança',B:'retrocedeix',L:'esquerra',R:'dreta',G:'corba ↶',H:'corba ↷'}))
  define(id,title+' al %1 %%',['colours_motion','shape_statement'],[{type:'input_value',name:'POWER',check:'Number'}])
define('S','atura els motors',['colours_motion','shape_statement'])
define('near','obstacle < 20 cm?',['colours_sensing','output_boolean'])
const dropdown=(name,options)=>({type:'field_dropdown',name,options})
define('sonar','obstacle < %1 cm?',['colours_sensing','output_boolean'],[{type:'input_value',name:'CM',check:'Number'}])
define('line','línia %1 activa?',['colours_sensing','output_boolean'],[dropdown('CHANNEL',['1','2','3','4'].map(v=>[v,v]))])
define('lights','far %1 %2',['colours_looks','shape_statement'],[
 dropdown('SIDE',[['tots','0'],['esq.','1'],['dret','2']]),
 dropdown('RGB',[['vermell','1'],['verd','2'],['blau','4'],['groc','3'],['lila','5'],['cian','6'],['blanc','7'],['apagat','0']])])
define('under','sota %1 %2',['colours_looks','shape_statement'],[
 dropdown('SIDE',[['tots','0'],['1','1'],['2','2']]),
 dropdown('RGB',[['vermell','1'],['verd','2'],['blau','4'],['groc','3'],['lila','5'],['cian','6'],['blanc','7'],['apagat','0']])])
const power=val('POWER',35), wait=block('control_wait',val('DURATION',1))
const cat=(name,colour,body)=>'<category name="'+name+'" colour="'+colour+'">'+body+'</category>'
const numeric=name=>({type:'input_value',name,check:'Number'})
for(const [id,[tier,op,label,key]] of Object.entries(specs)){
 const args=Array.isArray(key)?[dropdown('OPTION',key.map((v,i)=>[v,String(i)]))]:
   op==='P'?[numeric('X'),numeric('Y')]:key?[numeric(key)]:[]
 define(id,label,isSensor(op)?['colours_sensing','output_boolean']:['colours_looks','shape_statement'],args)
}
define('effect','efecte %1',['colours_looks','shape_statement'],[dropdown('STYLE',[['altern','0'],['colors','1'],['flaix','2']])])
define('signal','melodia %1',['colours_looks','shape_statement'],[dropdown('STYLE',[['sortida','0'],['arribada','1']])])
define('negate','no %1',['colours_sensing','output_boolean'],[{type:'input_value',name:'BOOL',check:'Boolean'}])
const levels=['Principiant','Mitjà','Avançat']
const required=id=>specs[id]?.[0]??(id==='negate'?2:['under','effect','signal','G','H','B','near','sonar','line','lights','control_repeat','control_forever','control_if','control_if_else'].includes(id)?1:0)
let tier=0
try{tier=Number(localStorage.getItem('blaiTier'))||0}catch{}
if(![0,1,2].includes(tier))tier=0
$('level').value=String(tier)
let routines=[]
function setRoutines(items){
 routines=items
 if(ws&&ws!==guided){refreshToolbox();resize()}
}
function refreshToolbox(){
 ws.updateToolbox(palette(ws.isDefinition))
 ws.getToolbox().forceRerender()
}
function palette(definition=false){
 const group=(ids)=>ids.filter(id=>required(id)<=tier).map(id=>{
   const [,,label,key,n]=specs[id]||[]
   let body=typeof key==='string'?val(key,n):''
   if(id==='pixel')body+=val('Y',2)
   if(id==='sonar')body=val('CM',20)
   if(id==='control_repeat')body=val('TIMES',3)
   if(id==='control_wait')body=val('DURATION',1)
   if(['F','B','L','R','G','H'].includes(id))body=power
   return block(id,body)
 }).join('')
 const category=(name,c,ids)=>{const content=group(ids);return content?cat(name,c,content):''}
 const commands=definition?'':'<button text="Crea un bloc" callbackKey="newRoutine"></button>'+
   '<button text="Agrupa peces" callbackKey="groupPieces"></button>'
 const mine=commands+routines.map(item=>routineXml(item.name,item.rows)).join('')
 return '<xml>'+(definition?'':category('Inici','#ffbf00',['go']))+
 category('Motor','#4c97ff',['F','B','L','R','S','G','H','zero'])+
 category('Control','#ffab19',['control_wait','control_repeat',...(definition?[]:['control_forever']),'control_if','control_if_else','negate'])+
 category('Llums','#9966ff',['flash','face','lights','under','effect','pixel'])+
 category('So','#cc59ab',['note','signal','volume','hear'])+
 category('Sensor','#5cb1d6',['sonar','line','near','pattern','offset','gray0','gray1','gray2','gray3'])+
 category('Placa','#4bacbc',['bright','touch','heat','pitch','roll','strength','heading'])+
 category('Rodes','#4c97ff',['speed0','speed1','angle0','angle1'])+
 category('Extres','#9161eb',['servo0','servo1','servo2','servo3'])+
 (mine?cat('Meus','#de4871',mine):'')+'</xml>'
}
const blockStyles={}
for(const [id,primary,edge] of [["looks","#9161eb","#7046c1"],["motion","#4c97ff","#3373cc"],["control","#ffab19","#cf8b17"],["event","#ffbf00","#cc9900"],["sensing","#45b3da","#278fb4"],["text","#ffffff","#aaaaaa"],["textField","#ffffff","#aaaaaa"]]) blockStyles[id]={colourPrimary:primary,colourSecondary:edge,colourTertiary:edge}
blockStyles.more={colourPrimary:'#dc416e',colourSecondary:'#c5335c',colourTertiary:'#b22652'}
const theme=new S.Theme("blai",blockStyles,{},{})
const example='<xml>'+block('go','',block('F',power,block('control_wait',val('DURATION',1),block('S')))).replace('<block ','<block x="38" y="46" ')+'</xml>'
function load(xml){
 const root=S.utils.xml.textToDom(xml)
 for(const value of root.querySelectorAll('value')){
   const name=value.getAttribute('name')
   if(!Object.hasOwn(limits,name))continue
   const item=value.firstElementChild
   const raw=item?.querySelector('field[name="NUM"]')?.textContent
   if(value.children.length!==1||item?.localName!=='shadow'||validNumber(name,raw)===null)throw Error(hint(name))
   item.setAttribute('type','num_'+name)
 }

 S.Events.disable()
 try{ws.clear();S.Xml.domToWorkspace(root,ws)}
 finally{S.Events.enable()}
 ws.clearUndo()
 fit()
}
const lamp=(n,next='')=>block('lights',attr('SIDE',0)+attr('RGB',n),next)
const demo='<xml>'+block('go','',conditional(block('sonar',val('CM',25)),lamp(1,block('S')),
 lamp(2,conditional(block('line',attr('CHANNEL',1)),block('G',power),block('H',power),
 block('control_wait',val('DURATION',1),block('S'))))))+'</xml>'
const examples={
 indicators:decodeBlocks(indicatorTest).xml,
 walk:example,
 forever:program(forever(opt('face',1,pause(.5,opt('face',0,pause(.5)))))),
 minute:program(repeat(30,opt('face',1,pause(1,opt('face',2,pause(1)))))),
 lights:program(opt('flash',2,opt('face',1,opt('note',0,pause(.2,opt('flash',4,opt('note',4))))))),
 obstacle:demo,
 line:program(repeat(8,conditional(block('line',attr('CHANNEL',2)),block('G',power),block('H',power),pause(.2)))),
 clap:program(repeat(10,conditional(block('hear',val('PCT',45)),opt('face',1,lamp(2)),opt('face',0,lamp(0)),pause(.2)))),
 wheel:program(block('zero','',block('F',power,repeat(9,conditional(block('angle0',val('TURN',36)),block('S'),pause(.1))))))
}
function reportLevel(){
 const extra=ws.getAllBlocks(false).filter(b=>required(b.type)>tier)
 const types=[...new Set(extra.map(b=>b.toString(32).split(' ?')[0]))]
 $('outside').textContent=extra.length?'També fas servir '+levels[Math.max(...extra.map(b=>required(b.type)))]+' · '+types.slice(0,2).join(', ')+(types.length>2?'…':''):''
}

let ws,free,guided,onEdit,plugins
const layers=[]
const surface=()=>ws.isDefinition?$('definitionEditor'):$('editor')
const snapshot=()=>S.Xml.domToText(S.Xml.workspaceToDom(ws))
let frame,resetView=false,previousArea
function rememberView(area){
 previousArea={width:area.width,height:area.height,x:ws.scrollX,y:ws.scrollY}
}
function fit(){resize(true)}
// Scratch computes drag distances in screen pixels. Shrink the flyout on
// phones, never the canvas with CSS zoom (the piece would lag behind a finger).
function sizePalette(workspace){
 const flyout=workspace.getFlyout()
 if(!flyout)return
 const phone=innerWidth<700
 const width=phone?Math.min(224,Math.max(122,Math.round(innerWidth*.36))):250
 const scale=phone?Math.min(.675,Math.max(.54,width/264)):.675
 if(flyout.getWidth()===width&&flyout.getFlyoutScale()===scale)return
 flyout.getWidth=()=>width
 flyout.getFlyoutScale=()=>scale
 flyout.reflow()
}
function resize(reset=false){
 resetView||=reset
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
   if(!ws||$('lab').hidden)return
   // The default radius spans a whole statement. On a diagonal drag from
   // the palette it can insert a piece one slot before the intended one.
   S.config.snapRadius=ws!==guided&&!$('board').classList.contains('no-palette')?25:48
   if(ws!==guided)sizePalette(ws)
   S.svgResize(ws)
   if(ws!==guided){
     const left=ws.getMetricsManager().getAbsoluteMetrics().left
     surface().style.setProperty('--palette',left+'px')
     S.svgResize(ws)
   }
   const area=ws.getMetricsManager().getViewMetrics()
   const bounds=ws.getBlocksBoundingBox()
   if(!Number.isFinite(bounds.left))return
   const before=previousArea
   // Opening a panel or turning a tablet should leave the same blocks
   // in view. Only loading a stack or pressing Centra resets the zoom.
   if(ws!==guided&&!resetView&&before){
     // svgResize can clamp the scrollbars as soon as the viewport shrinks.
     // Use the last view *before* clamping, not the adjusted offsets.
     let x=before.x+(area.width-before.width)/2
     // Keep a visible stack's sockets accessible when the phone palette
     // opens. An intentional pan beyond the edge is still respected.
     if(innerWidth<700&&area.width<before.width&&before.x+bounds.left*ws.scale>=0)
       x=Math.max(x,8-bounds.left*ws.scale)
     const y=before.y+(area.height-before.height)/2
     const tall=(bounds.bottom-bounds.top)*ws.scale>area.height-40
     const top=18-bounds.top*ws.scale
     ws.scroll(x,tall&&before.y>=top-2?top:y)
     rememberView(area)
     return
   }
   resetView=false
   if(ws===guided)$('desk').style.setProperty('--room',Math.min(470,Math.ceil(bounds.bottom-bounds.top)*.8+74+$('parts').offsetHeight)+'px')
   const margin=ws===guided?34:48
   const scale=Math.min(ws===guided?1.12:.9,
     (area.width-margin)/Math.max(1,bounds.right-bounds.left),
     (area.height-20)/Math.max(1,bounds.bottom-bounds.top))
   ws.setScale(Math.max(ws===guided ? .35 : .7,scale))
   ws.scrollCenter()
   if(ws!==guided){
     const tall=(bounds.bottom-bounds.top)*ws.scale>area.height-38
     const wide=(bounds.right-bounds.left)*ws.scale>area.width-48
     if(tall||wide)ws.scroll(wide?16-bounds.left*ws.scale:ws.scrollX,tall?18-bounds.top*ws.scale:ws.scrollY)
     rememberView(area)
   }
 })
}
const opts=()=>({theme,media:'media/',sounds:false,trashcan:true,scrollbars:true,
   zoom:{controls:true,startScale:.85,minScale:.35,maxScale:1.55},grid:{spacing:24,length:2,colour:'#d3dbef'}})
function initialize(){
 // Register Scratch fields once. The second canvas uses the same renderer without a flyout.
 const options={...opts(),toolbox:palette()}
 free=S.inject($('editor'),options)
 plugins=options.plugins
 free.registerButtonCallback('newRoutine',()=>editor.onCreate?.())
 free.registerButtonCallback('groupPieces',()=>editor.onGroup?.())
 guided=injectWorkspace($('guidedEditor'),{...opts(),renderer:'scratch_classic',trashcan:false,zoom:{controls:false,startScale:1,minScale:.35,maxScale:1.4}})
 watch(free,$('editor'))
 watch(guided,$('guidedEditor'))
}
function watch(w,node){
   const observer=new ResizeObserver(()=>{if(w===ws&&!$('lab').hidden)resize()})
   observer.observe(node)
   w.addChangeListener(e=>{
     if(w===ws&&w!==guided&&e.type===S.Events.CLICK&&e.blockId){
       const b=w.getBlockById(e.blockId)
       if(b?.type==='routine'&&!$('desk').inert)editor.onRoutine?.(b)
       if(b?.type==='routine_start'&&w.isDefinition){
         $('blockName').focus({preventScroll:true})
         $('blockName').select()
       }
     }
     if(w===ws&&w!==guided&&e.type===S.Events.VIEWPORT_CHANGE&&previousArea&&!resetView){
       const area=ws.getMetricsManager().getViewMetrics()
       if(area.width===previousArea.width&&area.height===previousArea.height)rememberView(area)
     }
     if(e.isUiEvent||e.type===S.Events.FINISHED_LOADING||w!==ws||$('lab').hidden)return
     if(w!==guided)reportLevel()
     if(w===guided&&[S.Events.BLOCK_CREATE,S.Events.BLOCK_DELETE].includes(e.type))fit()
     onEdit?.()
   })
 return observer
}
export function openEditor(isGuided,xml,changed){
 if(!free)initialize()
 ws=isGuided?guided:free
 onEdit=changed
 $('editor').hidden=isGuided
 $('guidedEditor').hidden=!isGuided
 $('outside').textContent=''
 S.svgResize(ws)
 load(xml??example)
 if(!isGuided)reportLevel()
}
function append(key,target){
 const root=ws.getTopBlocks(false)
 if(root.length!==1||root[0].type!=='go')throw Error('Uneix primer els blocs sota l’inici groc.')
 let connection=root[0].nextConnection
 if(target){
   const control=root[0].getNextBlock()
   connection=control?.getInput(target)?.connection
   if(!connection)throw Error('Recupera el bloc taronja amb «Torna al pas».')
 }
 while(connection.targetBlock())connection=connection.targetBlock().nextConnection
 S.Events.setGroup(true)
 try{
   const block=S.Xml.domToBlock(S.utils.xml.textToDom(pieces[key][2]),ws)
   connection.connect(block.previousConnection)
 }finally{S.Events.setGroup(false)}
 fit()
}
function edit([name,index]){
 const item=ws.getBlocksByType('num_'+name,true)[index]
 if(!item)throw Error('Torna al principi del pas per recuperar el nombre.')
 editNumber(item.getField('NUM'),name)
}
// Keep the parent workspace alive. Its selection, positions and undo
// history must survive edits to a definition, including a nested one.
function defineName(name){
 if(!ws?.isDefinition)return
 const hat=ws.getBlocksByType('routine_start',false)[0]
 if(!hat)return
 S.Events.disable()
 try{hat.getField('NAME').setValue(name.trim()||'el meu bloc')}
 finally{S.Events.enable()}
}
function openDefinition(name,rows){
 const src=rows.length?rowsXml(rows):''
 const parent=layers.at(-1)?.canvas||$('editor')
 const canvas=document.createElement('div')
 canvas.className='canvas'
 const host=$('definitionEditor')
 const frameData={ws,parent,canvas,previousArea,tier}
 layers.push(frameData)
 host.hidden=false
 host.append(canvas)
 parent.hidden=true
 try{
   // Scratch registers global fields only once. Reuse its plugins, renderer
   // and SVG zoom buttons for each additional workshop at this depth.
   const options=opts()
   options.zoom.controls=false
   ws=injectWorkspace(canvas,{...options,renderer:'scratch_classic',plugins,toolbox:palette(true)})
   ws.isDefinition=true
   const zoom=frameData.zoom=new S.ScratchZoomControls(ws)
   ws.getCanvas().parentNode.append(zoom.createDom())
   zoom.init()
   previousArea=null
   load('<xml>'+block('routine_start','',src)+'</xml>')
   defineName(name)
   const minimum=Math.max(tier,...ws.getAllBlocks(false).map(b=>required(b.type)))
   if(minimum>tier)setLevel(minimum,false)
   else reportLevel()
   frameData.observer=watch(ws,canvas)
   $('paletteToggle').setAttribute('aria-controls','definitionEditor')
   S.common.setMainWorkspace(ws)
 }catch(error){closeDefinition();throw error}
}
function closeDefinition(){
 const layer=layers.pop()
 if(!layer)return
 cancelAnimationFrame(frame)
 layer.observer?.disconnect()
 layer.zoom?.dispose()
 if(ws!==layer.ws)ws.dispose()
 layer.canvas.remove()
 layer.parent.hidden=false
 $('definitionEditor').hidden=layers.length===0
 $('paletteToggle').setAttribute('aria-controls',layers.length?'definitionEditor':'editor')
 ws=layer.ws
 S.common.setMainWorkspace(ws)
 tier=layer.tier
 $('level').value=String(tier)
 previousArea=layer.previousArea
 resetView=false
 S.svgResize(ws)
 refreshToolbox()
 reportLevel()
 resize()
}
function setLevel(n,persist=true){
 tier=n
 $('level').value=String(tier)
 if(persist)try{localStorage.setItem('blaiTier',String(tier))}catch{}
 refreshToolbox()
 fit()
 reportLevel()
}
$('level').onchange=()=>setLevel(Number($('level').value),!ws.isDefinition&&$('copyNotice').hidden)
$('examples').onchange=()=>{
 const key=$('examples').value
 $('examples').value=''
 if(!key||!confirm('Vols substituir els blocs per aquest exemple?'))return

 load(examples[key])
 editor.onExample?.(key)
 if(['forever','minute','indicators'].includes(key)&&tier===0)setLevel(1,$('copyNotice').hidden)
 onEdit()
 reportLevel()
 if(key==='forever'){say('Prem Prova. El cor batega fins que premis Atura. A la placa, prem B.');return}
 if(key==='indicators'){say('Prem Prova. Quin far s’encén primer? Toca un bloc rosa per veure’n les peces.');return}
 if(key==='minute'){say('Prem Prova. Cada volta dura dos segons. Quant dura tot el programa?');return}
 say(({clap:'Ajusta el so a Sensors i prem Prova.',obstacle:'Canvia els cm i la línia 1.',line:'Marca i desmarca la línia 2 durant la prova.',wheel:'Ajusta el gir a Sensors. El bloc posa els comptadors a zero.'})[key]||'Prem Prova per començar.')
}

$('undo').onclick=()=>ws.undo(false)
$('fit').onclick=fit
// Changing a copy should not disconnect it (or bump the surrounding stack).
// Blockly replays mutations as JSON when the block has loadExtraState.
function updateRoutine(b,xml){
 if(b?.type!=='routine'||b.workspace!==ws)throw Error('Torna a triar el bloc al taller.')
 const mutation=S.utils.xml.textToDom(xml).querySelector('mutation')
 const old=JSON.stringify(b.saveExtraState())
 S.Events.disable()
 try{b.domToMutation(mutation)}
 finally{S.Events.enable()}
 const next=JSON.stringify(b.saveExtraState())
 if(old!==next)S.Events.fire(new S.Events.BlockChange(b,'mutation',null,old,next))
 onEdit()
 reportLevel()
}
// Replace a contiguous group without rebuilding the rest of the workshop.
// One undo restores every original piece and its connections.
function replace(first,last,xml){
 if(ws===guided||first?.workspace!==ws||last?.workspace!==ws)throw Error('Torna a triar les peces al taller.')
 const previous=first.previousConnection?.targetConnection
 const next=last.getNextBlock()
 const pos=first.getRelativeToSurfaceXY()
 const anchor=first.getRootBlock()
 const start=anchor.getRelativeToSurfaceXY()
 S.Events.setGroup(true)
 try{
   const newer=S.Xml.domToBlock(S.utils.xml.textToDom(xml),ws)
   let tail=newer
   while(tail.getNextBlock())tail=tail.getNextBlock()
   if(next)last.nextConnection.disconnect()
   if(previous)first.previousConnection.disconnect()
   first.dispose(false)
   if(previous)previous.connect(newer.previousConnection)
   else newer.moveBy(pos.x,pos.y)
   if(next)tail.nextConnection.connect(next.previousConnection)
   if(previous){
     const end=anchor.getRelativeToSurfaceXY()
     if(start.x!==end.x||start.y!==end.y)anchor.moveBy(start.x-end.x,start.y-end.y)
   }
 }finally{S.Events.setGroup(false)}
 onEdit()
 reportLevel()
}
function insertionPoint(){
 const tops=free.getTopBlocks(false)
 const roots=tops.filter(b=>b.type==='go')
 if(tops.length&&roots.length!==1)throw Error('Posa un sol inici groc o arrossega el bloc des de «Blocs → Meus».')
 return roots[0]
}
function insertRoutine(item){
 if(!free||ws!==free)return
 const xml=routineXml(item.name,item.rows)
 const root=insertionPoint()
 S.Events.setGroup(true)
 try{
   if(!root){
     S.Xml.domToBlock(S.utils.xml.textToDom(block('go','',xml)),ws)
   }else{
     let socket=root.nextConnection
     while(socket.targetBlock()){
       const b=socket.targetBlock()
       socket=b.type==='control_forever'?b.getInput('SUBSTACK').connection:b.nextConnection
     }
     const added=S.Xml.domToBlock(S.utils.xml.textToDom(xml),ws)
     socket.connect(added.previousConnection)
   }
 }finally{S.Events.setGroup(false)}
 onEdit()
 fit()
 reportLevel()
}
export const editor={snapshot,append,edit,fit,levels,load,example,setLevel,setPalette,setRoutines,replace,insertRoutine,
 openDefinition,closeDefinition,defineName,updateRoutine,insertionPoint,
 get inDefinition(){return !!ws?.isDefinition},
 get workspace(){return ws}
}

function setPalette(visible){
 $('paletteToggle').setAttribute('aria-expanded',String(visible))
 $('board').classList.toggle('no-palette',!visible)
 if(ws&&ws!==guided)resize()
}
const compact=matchMedia('(max-width:940px)')
setPalette(!compact.matches)
let chosen=false
compact.addEventListener('change',()=>{if(!chosen)setPalette(!compact.matches)})
$('paletteToggle').onclick=()=>{
 chosen=true
 setPalette($('paletteToggle').getAttribute('aria-expanded')!=='true')
}
