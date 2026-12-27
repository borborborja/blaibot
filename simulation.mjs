import {compile,icons,isSensor,specs} from './core.mjs'
import {measure,operand} from './program.mjs'
const $=id=>document.getElementById(id)
const say=s=>$('status').textContent=s
const colours=['#26334e','#ff3434','#31e372','#ffed48','#348aff','#cd55ff','#32eeff','#ffffff']
export const directions={F:'Endavant',B:'Enrere',L:'Gira esq.',R:'Gira dreta',G:'Corba esq.',H:'Corba dreta'}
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
function sense(op,n,sample){
 if(op==='C')return sample===undefined?$('ch'+n).checked:!!(sample&(1<<(n-1)))
 if(op==='D'||op==='I')return (sample??Number($('distance').value))<(op==='I'?20:n)
 if(op==='q')return sample===undefined?$('simq'+n).checked:sample===n
 if(op==='h')return (sample??[1,2,3,4].reduce((v,i)=>v+($('ch'+i).checked?1<<(i-1):0),0))===n
 const reading=sample??Number($('sim'+op).value)
 if(op==='g')return Math.floor(((reading+45)%360)/90)===n
 return reading>=('kl'.includes(op)?10*n:n)
}
const dots=Array.from({length:25},()=> $('matrix').appendChild(document.createElement('i')))
function showIcon(n){
 $('matrix').setAttribute('aria-label','Pantalla · '+specs.face[3][n])
 dots.forEach((d,i)=>d.classList.toggle('on',icons[n][i]==='1'))}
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

let running=false
let highlighted
function highlightNext(block){
 highlighted?.getSvgRoot()?.classList.remove('litBlock')
 highlighted=block
 block?.getSvgRoot()?.classList.add('litBlock')
}
export function stop(){
 ++run
 highlightNext()
 running=false
 stopTone()
 $('stage').classList.remove('running')
 $('test').disabled=false
}
export function resetStage(){
 stop()
 $('trialResult').hidden=true
 lights(0)
 for(const i of [1,2])$('under'+i).style.backgroundColor=colours[0]
 showIcon(0)
 $('effect').textContent=''
 $('car').style.transform=''
 $('trail').removeAttribute('d')
 $('matrix').setAttribute('aria-label','Pantalla buida')
}
$('halt').onclick=()=>{stop();say($('lab').matches('.tutorial,.editingBlock')?'Prova aturada. Torna a provar quan vulguis.':'Prova aturada. Al robot, prem B.')}
export function inputs(){
 return {
   distance:Number($('distance').value),
   ...Object.fromEntries(Object.keys(sources).map(id=>['sim'+id,Number($('sim'+id).value)])),
   line:[1,2,3,4].reduce((v,i)=>v+($('ch'+i).checked?1<<(i-1):0),0)
 }
}
export function setInputs(state){
 for(const [key,value] of Object.entries(state)){
   if(key==='line'){
     for(let i=1;i<=4;i++)$('ch'+i).checked=!!(value&(1<<(i-1)))
   }else if(key==='distance'||key.startsWith('sim')&&Object.hasOwn(sources,key.slice(3))){
     $(key).value=value
     $(key).oninput()
   }
 }
}
const homes={distance:document.querySelector('.inputs'),line:document.querySelector('.inputs'),sima:$('sliders'),simb:$('sliders')}
const labels={distance:$('sonar'),line:$('lineChannels'),sima:$('sima').parentNode,simb:$('simb').parentNode}
export function configure(project){
 for(const [key,node] of Object.entries(labels)){
   if(key===project?.input)$('guideInputs').append(node)
   else if(node.parentNode!==homes[key])homes[key].prepend(node)
 }
 $('finish').hidden=project?.id!=='viatge'
 $('track').classList.toggle('display-mode',['cara','punts','palmada'].includes(project?.id))
 $('simulate').hidden=!!project
 document.querySelector('.inputs').hidden=!!project
 resetStage()
}
export function cancelOnEdit(){
 if(running){stop();say('Has fet canvis. Torna a prémer Prova.')}
}
// Keep A and B available after the child changes the waits in Cor sense fi.
// Sensor and chassis programs still need the controls of the normal track.
export function boardDisplay(screenOnly){
 const logo=!$('touchLogo').hidden,board=logo||screenOnly
 $('demoPad').hidden=!board
 $('touchPad').disabled=!logo
 $('stage').classList.toggle('boardDemo',board)
 $('stageTitle').textContent=board?'Simulador':'Pista de proves'
}
export async function simulate(ws,completed,failed,coach,trial){
 resetStage()
 const token=run
 running=true
 $('stage').classList.add('running')
 $('test').disabled=true
 const initial=inputs()
 const trail=$('trail')
 const origin=[$('track').clientWidth/2,$('track').clientHeight/2]
 let path='M'+origin.join(' ')
 volume=.35
 showIcon(0)
 $('effect').textContent=''
 let start=performance.now()
 try {
   const source=[],parts=[]
   const code=compile(ws,source,parts)
   const {extended,loop}=measure(code)
   const limit=extended?150000:30000
   let round=0,ticks=0
   const maxLaps=coach?.maxLaps??trial?.laps
   const actions=[]
   let test=false,x=0,y=0,a=0,op='S',p=0
   let previous,lastAction=''

   function paint(){
     $('car').style.transform='translate('+x+'px,'+y+'px) rotate('+a+'deg)'
     // Keep a finite trail even when the program never ends.
     if(path.length>12000)path='M'+path.slice(path.indexOf('L',4000)+1)
     path+='L'+(origin[0]+x).toFixed(1)+' '+(origin[1]+y).toFixed(1)
     trail.setAttribute('d',path)
   }
   paint()
   for(let i=0;i<code.length||loop>=0;i+=3){
     if(run!==token||performance.now()-start>=limit)break
     if(coach?.previewTicks&&ticks>=coach.previewTicks)break
     if(i===code.length){
       if(maxLaps&&round>=maxLaps)break
       // Give the browser time for Stop, even if the body has no wait.
       await new Promise(resolve=>setTimeout(resolve,30))
       if(run!==token)return
       start=performance.now()
       i=loop*3
     }
     const cmd=code[i]
     let n=operand(code,i)
     if(cmd==='Z'){
       round++
       say(maxLaps?'Mostra · Volta '+round+' de '+maxLaps:'Per sempre · Volta '+round+' · Prem Atura per acabar.')
       continue
     }
     const visible=!'JTU'.includes(cmd)
     if(visible&&coach&&previous){
       // Reading and thinking time is not part of the simulated program.
       const reading=performance.now()
       await coach.between(previous)
       if(run!==token)return
       start+=performance.now()-reading
     }
     if(visible)highlightNext(source[i/3])
     const sensor=isSensor(cmd)||cmd==='C'||cmd==='D'||cmd==='I'
     if(sensor)test=sense(cmd,n,trial?.read(cmd,n,ticks,round,parts[i/3]))
     if(trial&&visible)trial.observe?.(cmd,n)
     if(visible&&coach){
       previous={cmd,n,drive:op,round,part:parts[i/3],result:sensor?test:undefined}
       coach.mark(previous,source[i/3])
     }
     if(sensor&&cmd!=='I')continue
     if(ws.isDefinition&&visible&&cmd!=='W'){
       lastAction=source[i/3]?.toString(42).replaceAll('\u00a0',' ')||''
     }
     if(cmd==='Y'){
       for(const i of [1,2])if(n<10||Math.floor(n/10)===i)$('under'+i).style.backgroundColor=colours[n%10]
       continue
     }
     if(cmd==='Q'){lights(n);continue}
     if(cmd==='E'){showIcon(n);continue}
     if(cmd==='P'){dots[Math.floor(n/10)+5*(n%10)].classList.add('on');$('matrix').setAttribute('aria-label','Punts encesos · '+dots.filter(d=>d.classList.contains('on')).length);continue}
     if(cmd==='V'){volume=n/100;continue}
     if(cmd==='X'&&!trial){
       for(const key of ['k','l']){const el=$('sim'+key);el.value=0;el.oninput()}
     }
     if(cmd==='X')continue
     if('uvwx'.includes(cmd)){$('effect').textContent='S'+('uvwx'.indexOf(cmd)+1)+' · '+(2*n)+'°';continue}
     if(cmd==='N'){playNote(n);n=2}
     if(cmd==='M'){lights(n);continue}
     if(cmd==='I'||cmd==='J'||cmd==='T'||cmd==='U'){
       if(cmd==='J'||(cmd==='U'&&test)||('TI'.includes(cmd)&&!test))i+=3*n
       continue
     }
     if(cmd!=='W'&&cmd!=='N'){
       op=cmd;p=n
       if(trial&&op!=='S'&&actions.length<12)actions.push(op)
       continue
     }
     if(!$('touchLogo').hidden){
       const loop=parts[i/3].loops[0]
       say('Volta '+loop.cycle+'/'+loop.total+(test?' · Toc → cor':' · Sense toc → somriure'))
     }else if(!coach&&parts[i/3]?.inside){
       const {inside,loops}=parts[i/3]
       const lap=loops[0]
       const progress=round?'Volta '+round+' · ':lap?'Volta '+lap.cycle+'/'+lap.total+' · ':''
       say(progress+inside.replaceAll('\u00a0',' ').replace(/(\d)\.(\d)/g,'$1,$2'))
     }else if(!coach&&ws.isDefinition){
       const wait=cmd==='W'?'Espera '+(n/10).toLocaleString('ca')+' s':''
       say([lastAction,wait].filter(Boolean).join(' · '))
     }else if(!coach){
       const action=({F:'Endavant',B:'Enrere',L:'Esquerra',R:'Dreta',S:'Aturat',G:'Corba esquerra',H:'Corba dreta'})[op]
       say(round?'Per sempre · Volta '+round+(op==='S'?'':' · '+action):'Simulació · '+action)
     }
     ticks+=n
     for(let j=0;j<n*2;j++){
       await new Promise(r=>setTimeout(r,50))
       if(run!==token)return
       if(performance.now()-start>=limit)break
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

   if(run!==token)return
   if(performance.now()-start>=limit){const message='S’ha acabat el temps. Fes una prova més curta.';say(message);failed?.(message);return}
   if(coach&&previous){
     await coach.between(previous,true)
     if(run!==token)return
   }
   say(ws.isDefinition?'Prova del bloc acabada.':!$('touchLogo').hidden?'Sis voltes fetes. Què passa si mantens el toc?':$('demoPad').hidden?'Prova acabada · motors aturats.':'Prova acabada. Prem A per repetir.')
   if(trial){
     trial.finish?.()
     const motion=actions.length&&actions.length<4?actions.map(op=>directions[op]).join(' → '):''
     say((motion||'Mostra acabada')+' · Motors aturats.')
   }
   completed?.({code,inputs:initial})
 }catch(e){say(e.message);failed?.(e.message)}
 finally{if(token===run)stop()}
}
