import * as S from 'scratch-blocks'
import {compile,upload,validNumber,limits,hint,specs,isSensor,icons} from './core.mjs'
const $=id=>document.getElementById(id)
S.ScratchMsgs.setLocale('ca')
const say=s=>$('status').textContent=s
const dialog=$('numberDialog'), entry=$('entry'), slider=$('slider')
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
const val=(name,n)=>'<value name="'+name+'"><shadow type="num_'+name+'"><field name="NUM">'+n+'</field></shadow></value>'
const block=(type,content='',next='')=>'<block type="'+type+'">'+content+(next?'<next>'+next+'</next>':'')+'</block>'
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
const required=id=>specs[id]?.[0]??(id==='negate'?2:['under','effect','signal','G','H','B','near','sonar','line','lights','control_repeat','control_if','control_if_else'].includes(id)?1:0)
let tier=0
try{tier=Number(localStorage.getItem('blaiTier'))||0}catch{}
if(![0,1,2].includes(tier))tier=0
$('level').value=String(tier)
function palette(){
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
 return '<xml>'+category('Inici','#ffbf00',['go'])+
 category('Motor','#4c97ff',['F','B','L','R','S','G','H','zero'])+
 category('Control','#ffab19',['control_wait','control_repeat','control_if','control_if_else','negate'])+
 category('Llums','#9966ff',['flash','face','lights','under','effect','pixel'])+
 category('So','#cc59ab',['note','signal','volume','hear'])+
 category('Sensor','#5cb1d6',['sonar','line','near','pattern','offset','gray0','gray1','gray2','gray3'])+
 category('Placa','#4bacbc',['bright','touch','heat','pitch','roll','strength','heading'])+
 category('Rodes','#4c97ff',['speed0','speed1','angle0','angle1'])+
 category('Extres','#9161eb',['servo0','servo1','servo2','servo3'])+'</xml>'
}
const toolbox=palette()
const blockStyles={}
for(const [id,primary,edge] of [["looks","#9161eb","#7046c1"],["motion","#4c97ff","#3373cc"],["control","#ffab19","#cf8b17"],["event","#ffbf00","#cc9900"],["sensing","#45b3da","#278fb4"],["text","#ffffff","#aaaaaa"],["textField","#ffffff","#aaaaaa"]]) blockStyles[id]={colourPrimary:primary,colourSecondary:edge,colourTertiary:edge}
const theme=new S.Theme("blai",blockStyles,{},{})
const ws=S.inject($('editor'),{theme,toolbox,media:'media/',sounds:false,trashcan:true,scrollbars:true,
 zoom:{controls:true,startScale:innerWidth<600?.72:.85,minScale:.35,maxScale:1.5},grid:{spacing:24,length:2,colour:'#d3dbef'}})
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
 ws.clear()
 S.Xml.domToWorkspace(root,ws)
 if(innerWidth<540)ws.setScale(root.querySelector('block[type="control_if_else"]')?Math.max(.36,Math.min(.59,(innerWidth/.74-315)/380)):.72)
 ws.scrollCenter()
}
const attr=(name,v)=>'<field name="'+name+'">'+v+'</field>'
const lamp=(n,next='')=>block('lights',attr('SIDE',0)+attr('RGB',n),next)
const conditional=(sensor,yes,no,next='')=>block('control_if_else',
 '<value name="CONDITION">'+sensor+'</value><statement name="SUBSTACK">'+yes+'</statement><statement name="SUBSTACK2">'+no+'</statement>',next)
const demo='<xml>'+block('go','',conditional(block('sonar',val('CM',25)),lamp(1,block('S')),
 lamp(2,conditional(block('line',attr('CHANNEL',1)),block('G',power),block('H',power),
 block('control_wait',val('DURATION',1),block('S'))))))+'</xml>'
const opt=(id,n,next='')=>block(id,attr('OPTION',n),next)
const repeat=(n,body)=>block('control_repeat',val('TIMES',n)+'<statement name="SUBSTACK">'+body+'</statement>')
const program=body=>'<xml>'+block('go','',body)+'</xml>'
const pause=(t,after='')=>block('control_wait',val('DURATION',t),after)
const examples={
 walk:example,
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
$('level').onchange=()=>{
 tier=Number($('level').value)
 try{localStorage.setItem('blaiTier',String(tier))}catch{}
 ws.updateToolbox(palette())
 ws.getToolbox().forceRerender()
 ws.scrollCenter()
 reportLevel()
}
$('examples').onchange=()=>{
 const key=$('examples').value
 $('examples').value=''
 if(!key||!confirm('Vols substituir els blocs per aquest exemple?'))return
 ++run
 stopTone()
 load(examples[key])
 reportLevel()
 say(({clap:'Ajusta el so a Simula i prem Prova.',obstacle:'Canvia els cm i la línia 1.',line:'Marca i desmarca la línia 2 durant la prova.',wheel:'Ajusta el gir a Simula. El bloc posa els comptadors a zero.'})[key]||'Prem Prova per començar.')
}
try {load(localStorage.getItem('blaibot3')||localStorage.getItem('blaibot2')||localStorage.getItem('blaibot1')||example)}
catch(e){load(example);say('Programa desat rebutjat. S’ha obert l’exemple. '+e.message)}
new ResizeObserver(()=>S.svgResize(ws)).observe($('editor'))

ws.addChangeListener(e=>{
 if(e.isUiEvent||e.type===S.Events.FINISHED_LOADING)return
 reportLevel()
 try{localStorage.setItem('blaibot3',S.Xml.domToText(S.Xml.workspaceToDom(ws)))}catch{}
})
reportLevel()
$('undo').onclick=()=>ws.undo(false)
$('send').onclick=async()=>{
 try {
   const code=compile(ws)
   if(!isSecureContext||!navigator.bluetooth) throw Error('Cal un navegador amb Web Bluetooth i HTTPS o localhost.')
   $('send').disabled=true
   say('Tria la micro:bit. Primer comprovarem si té el receptor v3.')
   await upload(code,navigator.bluetooth)
   say(code.includes('g')?'Rebut! El primer A després d’engegar calibra la brúixola. Després, A inicia i B atura.':'Rebut! Ja pots tancar el navegador. Prem A per començar i B per parar.')
 } catch(e){say(e.name==='NotFoundError'?'No s’ha confirmat l’enviament. Revisa l’aparellament i el receptor.':e.message)}
 finally{$('send').disabled=false}
}
const colours=['#26334e','#ff3434','#31e372','#ffed48','#348aff','#cd55ff','#32eeff','#ffffff']
const lamps=[$('left'),$('right')]
function lights(n){
 const side=Math.floor(n/10)
 lamps.forEach((lamp,i)=>{if(!side||side===i+1)lamp.style.backgroundColor=colours[n%10]})
}
$('distance').oninput=()=>{$('cm').textContent=Number($('distance').value)===100?'Sense eco':$('distance').value+' cm'}
const sources={
 r:['Desviació × 100',30,0],a:['So %',100,15], b:['Llum %',100,65], c:['Placa °C',99,24],d:['Capcineig °',90,0],e:['Inclinació °',90,0],
 f:['Acceleració × 0,1 g',20,10],g:['Rumb °',359,0],
 i:['Velocitat esq. cm/s',99,0],j:['Velocitat dreta cm/s',99,0],
 k:['Gir esq. °',990,0],l:['Gir dret °',990,0],
 m:['Gris 1 %',100,50],n:['Gris 2 %',100,50],o:['Gris 3 %',100,50],p:['Gris 4 %',100,50]
}
for(const [id,[title,max,value]] of Object.entries(sources)){
 const label=document.createElement('label')
 label.innerHTML=title+' <output>'+value+'</output><input type="range" id="sim'+id+'" min="0" max="'+max+'" value="'+value+'">'
 label.lastChild.oninput=()=>label.querySelector('output').textContent=label.lastChild.value
 $('sliders').append(label)
}
for(const [i,name] of specs.touch[3].entries()){
 const label=document.createElement('label')
 label.innerHTML='<input type="checkbox" id="simq'+i+'"> '+name
 $('gestures').append(label)
}
$('simulate').onclick=()=>$('sensors').showModal()
$('closeSim').onclick=()=>$('sensors').close()
function sense(op,n){
 if(op==='q')return $('simq'+n).checked
 if(op==='h')return [1,2,3,4].reduce((v,i)=>v+($('ch'+i).checked?1<<(i-1):0),0)===n
 const reading=Number($('sim'+op).value)
 if(op==='g')return Math.floor(((reading+45)%360)/90)===n
 return reading>=('kl'.includes(op)?10*n:n)
}
const dots=Array.from({length:25},()=> $('matrix').appendChild(document.createElement('i')))
function showIcon(n){dots.forEach((d,i)=>d.classList.toggle('on',icons[n][i]==='1'))}
let audio,voice,volume=.35
function stopTone(){
 if(voice){voice.stop();voice=null}
}
function playNote(n){
 $('effect').textContent='♪ '+specs.note[3][n]
 if(!window.AudioContext)return
 audio??=new AudioContext()
 audio.resume().catch(()=>{})
 stopTone()
 voice=audio.createOscillator()
 voice.frequency.value=[262,294,330,349,392,440,494,523][n]
 const gain=audio.createGain()
 gain.gain.value=volume*.13
 voice.connect(gain).connect(audio.destination)
 voice.start()
 voice.stop(audio.currentTime+.2)
}
let run=0
$('test').onclick=async()=>{
 const token=++run
 stopTone()
 volume=.35
 showIcon(0)
 $('effect').textContent=''
 const start=performance.now()
 try {
   const code=compile(ws)
   let test=false,x=0,y=0,a=0,op='S',p=0
   function paint(){$('car').style.transform='translate('+x+'px,'+y+'px) rotate('+a+'deg)'}
   paint()
   for(let i=0;i<code.length;i+=3){
     const cmd=code[i]
     let n=Number(code.slice(i+1,i+3))
     if(run!==token||performance.now()-start>=30000)break
     if(isSensor(cmd)){test=sense(cmd,n);continue}
     if(cmd==='Y'){
       for(const i of [1,2])if(n<10||Math.floor(n/10)===i)$('under'+i).style.backgroundColor=colours[n%10]
       continue
     }
     if(cmd==='Q'){lights(n);continue}
     if(cmd==='E'){showIcon(n);continue}
     if(cmd==='P'){dots[Math.floor(n/10)+5*(n%10)].classList.add('on');continue}
     if(cmd==='V'){volume=n/100;continue}
     if(cmd==='X'){
       for(const key of ['k','l']){const el=$('sim'+key);el.value=0;el.oninput()}
       continue
     }
     if('uvwx'.includes(cmd)){$('effect').textContent='S'+('uvwx'.indexOf(cmd)+1)+' · '+(2*n)+'°';continue}
     if(cmd==='N'){playNote(n);n=2}
     if(cmd==='M'){lights(n);continue}
     if(cmd==='C'){test=$('ch'+n).checked;continue}
     if(cmd==='D'){test=Number($('distance').value)<n;continue}
     if(cmd==='I'||cmd==='J'||cmd==='T'||cmd==='U'){
       if(cmd==='J'||(cmd==='U'&&test)||(cmd==='T'&&!test)||(cmd==='I'&&Number($('distance').value)>=20))i+=3*n
       continue
     }
     if(cmd!=='W'&&cmd!=='N'){op=cmd;p=n;continue}
     say('Simulació · '+({F:'Endavant',B:'Enrere',L:'Esquerra',R:'Dreta',S:'Aturat',G:'Corba esquerra',H:'Corba dreta'})[op])
     for(let j=0;j<n*2;j++){
       await new Promise(r=>setTimeout(r,50))
       if(run!==token)return
       if(performance.now()-start>=30000)break
       if(op==='R'||op==='L')a+=(op==='R'?1:-1)*p*.12
       const curve=op==='G'||op==='H'
       const inner=Math.max(1,Math.floor(p/2))
       if(curve)a+=(op==='G'?-1:1)*(p-inner)*.06
       const step=curve?(p+inner)*.025:op==='F'?p*.05:op==='B'?-p*.05:0
       x=Math.max(-85,Math.min(85,x+step*Math.cos(a*Math.PI/180)))
       y=Math.max(-50,Math.min(50,y+step*Math.sin(a*Math.PI/180)))
       paint()
     }
   }
   say('Prova acabada · motors aturats.')
 } catch(e){say(e.message)}
}
$('halt').onclick=()=>{++run;stopTone();say('Prova aturada. Al robot, prem B.')}
$('send').addEventListener('click',()=>{++run;stopTone()},true)
