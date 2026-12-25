import {board,connection,connectionError} from './ble.mjs'
import {speaker,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const dialog=$('pairGuide')
const chromebook=/CrOS/.test(navigator.userAgent)||navigator.userAgentData?.platform==='Chrome OS'
const stages={link:'B1',service:'U1',channels:'U2',notify:'U3',pairing:'V1',access:'P1'}
let selected,pending=false,step,ticket=0

function pattern(id,rows){
  for(const light of rows.join('')){
    const dot=document.createElement('i')
    if(light==='1')dot.className='on'
    $(id).append(dot)
  }
}
function status(message='',error=false){
  $('pairStatus').dataset.error=String(error)
  $('pairStatus').textContent=message
}
function show(next,message='',error=false){
  silence()
  step=next
  const pair=step==='pair',ready=step==='ready'
  $('pairTabs').hidden=$('pairHints').hidden=ready
  $('goPair').setAttribute('aria-pressed',String(pair))
  $('goCheck').setAttribute('aria-pressed',String(!pair))
  $('pairSteps').hidden=!pair
  $('checkSteps').hidden=step!=='check'
  $('pairReady').hidden=!ready
  $('chosenBoard').textContent=selected?.name||''
  $('otherBoard').hidden=!selected
  $('checkBoard').querySelector('span').textContent=selected?'Comprova la mateixa placa':'Comprova la connexió'
  $('pairMore').open=false
  if(ready){
    $('readyBoard').textContent=board.name
    $('pairDone').textContent=!$('home').hidden?'Obre el comandament':!$('remote').hidden?'Torna al comandament':'Torna a BlaiBot'
    $('pairHeart').hidden=$('home').hidden
  }
  status(message,error)
  dialog.scrollTop=0
}
function failure(e){
  if(e.name==='NotFoundError')return 'No has triat cap placa. Pots tornar-ho a provar.'
  const tag=stages[e.stage]
  return (tag?tag+' · ':'')+connectionError(e,true)
}
function busy(value){
  pending=value
  for(const id of ['goPair','goCheck','pairBoard','skipPair','checkBoard','otherBoard'])$(id).disabled=value
}
async function run(pair,other=false){
  if(pending||!dialog.open||step==='ready')return
  const current=++ticket
  const active=()=>current===ticket&&dialog.open
  silence()
  busy(true)
  dialog.scrollTop=0
  if(other||pair)selected=null
  status(selected?'Comprovant la connexió…':'Tria la teva BBC micro:bit.')
  const remember=device=>{
    if(!active())throw Error('Connexió cancel·lada.')
    selected=device
    status(pair?'Accepta la petició de vinculació si apareix.':'Comprovant el servei UART…')
  }
  try{
    if(pair){
      await board.pair(remember)
      if(active())show('check','La micro:bit ha respost. Ara deixa que acabi la vinculació.')
    }else{
      await board.connect({selected,onChoose:remember})
      if(active())show('ready')
    }
  }catch(e){
    if(active()){
      show(pair?'pair':'check',failure(e),true)
      if(pair&&e.stage==='pairing')$('pairMore').open=true
    }
  }finally{
    if(active()){
      busy(false)
      $(step==='pair'?'pairBoard':step==='check'?'checkBoard':'pairDone').focus({preventScroll:true})
    }
  }
}

export function pairingHelp(error,device){
  if(!connection().available||dialog.open)return
  selected=device
  show(board.connected?'ready':error||location.hash==='#connecta'?'check':'pair',error?failure(error):'',!!error)
  dialog.showModal()
  dialog.scrollTop=0
}

export function setupPairing(){
  pattern('barPattern',['00010','01010','11010','11011','11111'])
  pattern('tickPattern',['00000','00001','00010','10100','01000'])
  $('pairVoice').innerHTML=speaker('vincula')
  $('checkVoice').innerHTML=speaker('connecta')
  $('systemPair').textContent=(chromebook?
    'Al Chromebook, obre Configuració → Bluetooth → Vincula un dispositiu nou.':
    'Si el teu dispositiu ho permet, obre els ajustos de Bluetooth.')+
    ' Amb les barres enceses, vincula la BBC micro:bit. Quan el tic desaparegui, torna al pas 2. Si ja hi figura però falla després de canviar el firmware, oblida només aquesta placa i torna-la a vincular.'
  $('pairing').onclick=()=>pairingHelp()
  $('goPair').onclick=()=>show('pair')
  $('goCheck').onclick=$('skipPair').onclick=()=>show('check')
  $('pairBoard').onclick=()=>run(true)
  $('checkBoard').onclick=()=>run(false)
  $('otherBoard').onclick=()=>run(false,true)
  $('pairDone').onclick=$('pairHeart').onclick=e=>{
    if(!board.connected)return
    dialog.close()
    $('robot').close()
    if(!$('home').hidden)location.hash=e.currentTarget.id==='pairHeart'?'cor':'comandament'
  }
  function cancel(){
    ticket++
    if(pending)board.disconnect()
    busy(false)
    selected=null
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)cancel()})
  for(const type of ['pagehide','hashchange'])window.addEventListener(type,()=>{
    if(dialog.open){
      cancel()
      dialog.close()
    }
  })
  window.addEventListener('boardchange',()=>{
    if(dialog.open&&step==='ready'&&!board.connected)
      show('check','La placa s’ha desconnectat. Torna a comprovar la connexió.',true)
  })
}
