import {barHeights,board,connection,connectionError} from './ble.mjs'
import {identify,receiverStatus} from './cable.mjs'
import {speaker,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const dialog=$('pairGuide')
const chromebook=/CrOS/.test(navigator.userAgent)||navigator.userAgentData?.platform==='Chrome OS'
const android=/Android/.test(navigator.userAgent)||navigator.userAgentData?.platform==='Android'
const stages={link:'B1',timeout:'B2',service:'U1',channels:'U2',notify:'U3',pairing:'V1',access:'P1'}
const example=['00010','01010','11010','11011','11111']
let selected,pending,step,countdown,probe

function systemHelp(){
  const where=chromebook?'Al Chromebook, obre Configuració → Bluetooth → Vincula un dispositiu nou.':
    android?'A Android, obre Ajustos → Bluetooth → Vincula un dispositiu nou.':
    'Si el dispositiu ho permet, obre els ajustos de Bluetooth i busca un dispositiu nou.'
  $('systemPair').textContent=where+' Amb les barres enceses, tria '+(selected?.name||'la teva BBC micro:bit')+' si surt a la llista i accepta la vinculació. Espera que desaparegui el tic si apareix.'
}

function pattern(id,rows){
  $(id).replaceChildren()
  for(const light of rows.join('')){
    const dot=document.createElement('i')
    if(light==='1')dot.className='on'
    $(id).append(dot)
  }
}
function drawBoard(){
  const name=selected?.name,heights=barHeights(name)
  const rows=heights?[5,4,3,2,1].map(y=>heights.map(h=>h>=y?'1':'0').join('')):example
  for(const id of ['barPattern','waitPattern'])pattern(id,rows)
  $('barTitle').textContent=heights?'Compara les barres':'Busca les barres'
  $('barName').textContent=name||'Cada placa té el seu patró de llums.'
  $('waitName').textContent=name||'BBC micro:bit'
  $('waitTip').textContent=heights?'Aquest és el patró de la placa triada.':'Exemple de barres. El patró pot variar.'
  $('otherPair').hidden=!selected
  $('chosenBoard').textContent=name||''
  $('otherBoard').hidden=!selected
  $('checkBoard').querySelector('span').textContent=selected?'Comprova la mateixa placa':'Comprova la connexió'
  systemHelp()
}
function status(message='',error=false){
  $('pairUsb').hidden=!error&&step!=='wait'
  $('pairStatus').dataset.error=String(error)
  $('pairStatus').textContent=message
}
function readyActions(){
  const solo=board.link?.info?.robot===0
  $('pairDone').textContent=!$('home').hidden&&!solo?'Obre el comandament':!$('remote').hidden?'Torna al comandament':'Torna a BlaiBot'
  $('pairHeart').hidden=$('home').hidden&&!solo
  $('pairLogo').hidden=!solo||location.hash==='#placa'
  $('pairLogo').className=solo?'primary':'outline'
  $('pairDone').className=solo?'quiet':'primary'
}
function show(next,message='',error=false){
  clearInterval(countdown)
  silence()
  step=next
  const pair=step==='pair',ready=step==='ready',wait=step==='wait'
  $('pairTabs').hidden=$('pairHints').hidden=ready||wait
  $('goPair').setAttribute('aria-pressed',String(pair))
  $('goCheck').setAttribute('aria-pressed',String(!pair))
  $('pairSteps').hidden=!pair
  $('pairWait').hidden=!wait
  $('checkSteps').hidden=step!=='check'
  $('stillBars').hidden=!wait&&step!=='check'
  $('pairReady').hidden=!ready
  $('pairMore').open=$('systemHelp').open=false
  $('systemHelp').hidden=!pair
  drawBoard()
  if(ready){
    $('readyBoard').textContent=board.name
    $('readyDetail').textContent=board.link?.info?receiverStatus(board.link.info):'El canal UART està obert. Encara no s’ha enviat cap ordre.'
    readyActions()
    $('pairProbe').hidden=board.wired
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
  $('systemHelp').hidden=value||(step!=='pair'&&!$('systemHelp').open)
  for(const id of ['goPair','goCheck','pairBoard','otherPair','skipPair','checkBoard','otherBoard','stillBars','checkEarly'])$(id).disabled=value
}
function cancel(){
  clearInterval(countdown)
  const request=pending
  pending=null
  request?.abort()
  busy(null)
}

// The protected read is not proof of bonding. CODAL can spend ~2 s settling
// the bond, display a tick for 15 s, then reboot into the MakeCode program.
// Wait from the read, not from the click. No new picker or UART writes.
function waitForRestart(since){
  show('wait','La placa ha respost. Esperem que arrenqui BlaiBot.')
  function tick(){
    if(!dialog.open||step!=='wait'){clearInterval(countdown);return}
    const left=Math.max(0,Math.ceil((since+19000-Date.now())/1000))
    $('pairSeconds').textContent=left+' s'
    $('pairClock').value=19-left
    if(!left){
      if(document.hidden)show('check','Ja pots comprovar la connexió.')
      else verifyAfterRestart(true)
    }
  }
  countdown=setInterval(tick,250)
  tick()
}
function verifyAfterRestart(auto=false){
  if(pending||step!=='wait'||!dialog.open)return
  show('check')
  void run(false,false,auto)
}
function settle(signal){
  return new Promise(resolve=>{
    const timer=setTimeout(done,1300)
    function done(){
      clearTimeout(timer)
      signal.removeEventListener('abort',done)
      resolve()
    }
    signal.addEventListener('abort',done)
  })
}
async function run(pair,other=false,auto=false){
  if(pending||!dialog.open||step==='ready')return
  const request=new AbortController()
  const active=()=>pending===request&&dialog.open
  silence()
  busy(request)
  $('pairCancel').focus({preventScroll:true})
  dialog.scrollTop=0
  if(other){selected=null;drawBoard()}
  status(selected?'Comprovant la connexió…':'Tria la teva BBC micro:bit.')
  const remember=device=>{
    if(!active())throw Error('Connexió cancel·lada.')
    selected=device
    drawBoard()
    status(pair?'Accepta la petició de vinculació si apareix.':'Comprovant el servei UART…')
  }
  try{
    if(pair){
      let response
      await board.pair(remember,()=>{
        response=Date.now()
        if(active())status('La placa ha respost. Espera uns segons mentre acaba la vinculació…')
      },request.signal,selected)
      if(!active())return
      if(board.connected)show('ready')
      else if(document.hidden)show('check','Quan s’apagui el tic, comprova la connexió.')
      else waitForRestart(response)
    }else{
      const connect=()=>board.connect({selected,onChoose:remember,signal:request.signal})
      try{await connect()}catch(e){
        // A reboot may leave an incomplete GATT cache. Retry discovery on
        // a fresh connection only for the selected board after the wait.
        if(!active()||!auto||!selected||!['link','service'].includes(e.stage))throw e
        status('La placa pot estar arrencant. Tornem a comprovar el canal UART…')
        await settle(request.signal)
        if(!active())return
        if(document.hidden){show('check','Ja pots comprovar la connexió.');return}
        await connect()
      }
      if(active())show('ready')
    }
  }catch(e){
    if(active()){
      show(pair&&!['notify','channels'].includes(e.stage)?'pair':'check',failure(e),true)
      if(e.stage==='pairing'||e.stage==='timeout')$('systemHelp').open=true
    }
  }finally{
    if(active()){
      busy(null)
      $(step==='pair'?'pairBoard':step==='check'?'checkBoard':step==='wait'?'checkEarly':'pairDone').focus({preventScroll:true})
    }
  }
}

export function pairingHelp(error,device){
  if(!connection().available||dialog.open)return
  selected=device||error?.selection
  show(board.connected?'ready':error||location.hash==='#connecta'?'check':'pair',error?failure(error):'',!!error)
  if(error?.stage==='timeout'){$('systemHelp').hidden=false;$('systemHelp').open=true}
  dialog.showModal()
  dialog.scrollTop=0
}

function probeControls(){
  const link=board.link,wireless=board.connected&&!board.wired
  $('boardProbe').hidden=!wireless
  $('probeResult').hidden=!wireless||!link.info
  $('probeResult').textContent=wireless&&link.info?receiverStatus(link.info):''
}
async function checkReceiver(fromPair){
  if(probe||!board.connected||board.wired)return
  const link=board.link,owner=fromPair?dialog:$('robot')
  const request=probe=new AbortController()
  const controls=fromPair?['pairProbe','pairDone','pairHeart','pairLogo']:['boardProbe','send','fromRobot','linkBoard','openUsb','robotCable','startHeart','startLogo','heartTest','previewBlocks']
  const previous=controls.map(id=>[id,$(id).disabled])
  for(const id of controls)$(id).disabled=true
  const result=$(fromPair?'readyDetail':'probeResult')
  result.hidden=false
  result.textContent='Comprovant el receptor sense moure el robot…'
  const close=()=>request.abort()
  owner.addEventListener('close',close,{once:true})
  try{
    const info=await identify(link,request.signal)
    if(board.link!==link)return
    probeControls()
    if(fromPair)readyActions()
    result.textContent=receiverStatus(info)
  }catch(e){
    if(!request.signal.aborted&&board.link===link)result.textContent=e.message
  }finally{
    owner.removeEventListener('close',close)
    for(const [id,value] of previous)$(id).disabled=value
    probe=null
  }
}

export function setupPairing(){
  pattern('tickPattern',['00000','00001','00010','10100','01000'])
  $('pairVoice').innerHTML=speaker('vincula')
  $('checkVoice').innerHTML=speaker('connecta')
  $('pairing').onclick=()=>pairingHelp()
  $('goPair').onclick=()=>{if(step!=='pair')show('pair')}
  $('goCheck').onclick=$('skipPair').onclick=()=>{if(step!=='check')show('check')}
  $('systemDone').onclick=()=>{show('check');$('checkBoard').focus()}
  $('pairBoard').onclick=()=>run(true)
  $('otherPair').onclick=()=>run(true,true)
  $('checkBoard').onclick=()=>run(false)
  $('otherBoard').onclick=()=>run(false,true)
  $('checkEarly').onclick=()=>verifyAfterRestart()
  $('stillBars').onclick=()=>{
    show('pair','Amb les barres enceses, el receptor encara no està actiu. Acaba la vinculació o fes servir el cable.',true)
    $('systemHelp').open=true
    $('systemHelp').querySelector('summary').focus({preventScroll:true})
  }
  $('pairProbe').onclick=()=>checkReceiver(true)
  $('boardProbe').onclick=()=>checkReceiver(false)
  $('pairDone').onclick=$('pairHeart').onclick=$('pairLogo').onclick=e=>{
    if(!board.connected)return
    dialog.close()
    $('robot').close()
    if(e.currentTarget.id==='pairLogo')location.hash='placa'
    else if(e.currentTarget.id==='pairHeart')location.hash='cor'
    else if(!$('home').hidden&&board.link?.info?.robot!==0)location.hash='comandament'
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
  $('pairUsb').addEventListener('click',close)
  dialog.querySelector('.close').addEventListener('click',close)
  dialog.addEventListener('cancel',close)
  dialog.addEventListener('close',()=>{if(!dialog.open)close()})
  for(const type of ['pagehide','hashchange'])window.addEventListener(type,()=>{
    if(dialog.open){
      close()
      dialog.close()
    }
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&dialog.open&&step==='wait')show('check','Quan s’apagui el tic, comprova la connexió.')
  })
  window.addEventListener('boardchange',()=>{
    probeControls()
    if(dialog.open&&step==='ready'&&!board.connected)
      show('check','La placa s’ha desconnectat. Torna a comprovar la connexió.',true)
  })
}
