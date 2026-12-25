import {board,connection,connectionError} from './ble.mjs'
import {speaker,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const dialog=$('pairGuide')
const chromebook=/CrOS/.test(navigator.userAgent)||navigator.userAgentData?.platform==='Chrome OS'
const android=/Android/.test(navigator.userAgent)||navigator.userAgentData?.platform==='Android'
const stages={link:'B1',timeout:'B2',service:'U1',channels:'U2',notify:'U3',pairing:'V1',access:'P1'}
let selected,pending,step

function systemHelp(){
  const where=chromebook?'Al Chromebook, obre Configuració → Bluetooth → Vincula un dispositiu nou.':
    android?'A Android, obre Ajustos → Bluetooth → Vincula un dispositiu nou.':
    'Si el dispositiu ho permet, obre els ajustos de Bluetooth i busca un dispositiu nou.'
  $('systemPair').textContent=where+' Amb les barres enceses, tria '+(selected?.name||'la teva BBC micro:bit')+' si surt a la llista i accepta la vinculació. Espera que desaparegui el tic si apareix.'
}

function pattern(id,rows){
  for(const light of rows.join('')){
    const dot=document.createElement('i')
    if(light==='1')dot.className='on'
    $(id).append(dot)
  }
}
function status(message='',error=false){
  $('pairUsb').hidden=!error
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
  $('systemHelp').open=false
  $('systemHelp').hidden=ready
  systemHelp()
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
function busy(request){
  pending=request
  const value=!!request
  $('pairCancel').hidden=!value
  $('systemHelp').hidden=value||step==='ready'
  for(const id of ['goPair','goCheck','pairBoard','skipPair','checkBoard','otherBoard'])$(id).disabled=value
}
async function run(pair,other=false){
  if(pending||!dialog.open||step==='ready')return
  const request=new AbortController()
  const active=()=>pending===request&&dialog.open
  silence()
  busy(request)
  $('pairCancel').focus({preventScroll:true})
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
      await board.pair(remember,()=>{
        if(active())status('La placa ha respost. Espera uns segons mentre acaba la vinculació…')
      },request.signal)
      if(active())show('check','La micro:bit ha respost. Mira els llums de la placa.')
    }else{
      await board.connect({selected,onChoose:remember,signal:request.signal})
      if(active())show('ready')
    }
  }catch(e){
    if(active()){
      show(pair?'pair':'check',failure(e),true)
      if(e.stage==='pairing'||e.stage==='timeout')$('systemHelp').open=true
    }
  }finally{
    if(active()){
      busy(null)
      $(step==='pair'?'pairBoard':step==='check'?'checkBoard':'pairDone').focus({preventScroll:true})
    }
  }
}

export function pairingHelp(error,device){
  if(!connection().available||dialog.open)return
  selected=device
  show(board.connected?'ready':error||location.hash==='#connecta'?'check':'pair',error?failure(error):'',!!error)
  if(error?.stage==='timeout')$('systemHelp').open=true
  dialog.showModal()
  dialog.scrollTop=0
}

export function setupPairing(){
  pattern('barPattern',['00010','01010','11010','11011','11111'])
  pattern('tickPattern',['00000','00001','00010','10100','01000'])
  $('pairVoice').innerHTML=speaker('vincula')
  $('checkVoice').innerHTML=speaker('connecta')
  $('pairing').onclick=()=>pairingHelp()
  $('goPair').onclick=()=>{if(step!=='pair')show('pair')}
  $('goCheck').onclick=$('skipPair').onclick=()=>{if(step!=='check')show('check')}
  $('systemDone').onclick=()=>{show('check');$('checkBoard').focus()}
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
    pending?.abort()
    busy(null)
  }
  $('pairCancel').onclick=()=>{
    cancel()
    show(step,'Intent cancel·lat. Pots tornar-ho a provar.')
    $(step==='pair'?'pairBoard':'checkBoard').focus({preventScroll:true})
  }
  function close(){
    cancel()
    selected=null
  }
  dialog.querySelector('.close').addEventListener('click',close)
  dialog.addEventListener('cancel',close)
  dialog.addEventListener('close',()=>{if(!dialog.open)close()})
  for(const type of ['pagehide','hashchange'])window.addEventListener(type,()=>{
    if(dialog.open){
      close()
      dialog.close()
    }
  })
  window.addEventListener('boardchange',()=>{
    if(dialog.open&&step==='ready'&&!board.connected)
      show('check','La placa s’ha desconnectat. Torna a comprovar la connexió.',true)
  })
}
