import {board,connection,connectionError} from './ble.mjs'
import {pairingHelp} from './pairing.mjs'
import {setupCable} from './cablePanel.mjs'
import {cableAvailable} from './cable.mjs'
import {compile,upload} from './core.mjs'
import {editor} from './editor.mjs'
import {cancelOnEdit} from './simulation.mjs'
import {speaker,silence} from './voice.mjs'
import {encodeBlocks,decodeBlocks,routePrefix,heartTest} from './transfer.mjs'

const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value
const modal=$('robot')
const desktop='Pots provar Chrome en un ordinador compatible o en un dispositiu Android.'
const published='https://borborborja.github.io/blaibot/'
function address(){
  // Don't leak URL parameters, credentials or a machine-local file name.
  if(location.protocol!=='https:'||/^(localhost|127\..*|\[::1\])$/.test(location.hostname))return published
  return location.origin+location.pathname
}
const remote=()=>location.hash==='#comandament'
function buttons({available}){
  $('connectRobot').hidden=!available||board.wired
  $('robotTools').classList.add('capable')
  available=available||board.wired
  $('sendNow').setAttribute('aria-label',available?'Envia al robot':'Envia al robot, ajuda per connectar')
  $('sendNow').title=available?'Envia el programa i comença amb A':'Com puc enviar el programa al robot?'
  $('liveStart').classList.toggle('unavailable',!available)
  $('liveStart').title=available?'Segueix el robot en directe':'Com puc connectar el robot en directe?'
  $('liveStart').setAttribute('aria-label',available?'En directe':'En directe, ajuda per connectar el robot')
  $('fromFree').querySelector('span').textContent=available?'Connexió i firmware':'Com puc connectar el robot?'
}
function explain(info){
  const {apple,device,chrome,secure,usb}=info
  const available=info.available||board.wired
  buttons(info)
  $('boardPanel').hidden=!available
  $('btHelp').hidden=available
  $('pairing').hidden=!available||board.connected
  $('prepareRobot').hidden=apple&&!usb
  $('usbOnComputer').hidden=!$('prepareRobot').hidden
  $('appleSteps').hidden=!apple
  text('robotTitle',!available&&apple?'Bluetooth a l’'+device:'El meu robot')
  if(available){
    text('btIntro','')
    return
  }
  if(apple){
    const who=chrome?'Chrome':'Aquest navegador'
    const why=!secure&&!chrome?'Aquesta adreça no és segura.':who+' a l’'+device+' no dona accés al Bluetooth des de la web.'
    text('btIntro',why+' Pots continuar programant i provant els blocs al simulador.')
    text('helpHeading','Com puc connectar el robot?')
    text('openInBrowser','Copia l’enllaç de sota i enganxa’l a la barra d’adreces de Bluefy.')
    text('appleAction',remote()?'Al comandament, tria «Robot real» i selecciona la teva BBC micro:bit.':'Prem «Envia al robot» o «En directe» i tria la teva BBC micro:bit.')
    text('altBrowser','Si no funciona, prova Chrome en un ordinador compatible o en un dispositiu Android.')
  }else{
    text('btIntro','Pots continuar programant i provant els blocs al simulador.')
    text('helpHeading',secure?'Aquí no hi ha Web Bluetooth':'Cal una connexió segura')
    text('altBrowser',secure?desktop+' Obre BlaiBot amb HTTPS.':
      'Obre BlaiBot amb HTTPS o amb localhost al mateix ordinador que serveix la web. Una IP local amb HTTP no permet connectar la placa.')
  }
}

function copying(base,level){
  let token='',warning=''
  if(level!==null){
    try{token=encodeBlocks(editor.workspace,level)}
    catch(e){warning=e.message+' '}
  }
  const pad=remote()
  const value=base+(pad?'#comandament':token?routePrefix+token:'#cor')
  const label=pad?'Copia l’enllaç del comandament':token?'Copia l’enllaç amb els blocs':'Copia l’enllaç de la prova del cor'
  $('copyCode').hidden=!token
  $('copyBlocks').querySelector('span').textContent=label
  const manual=$('manualCopy')
  manual.hidden=true
  manual.value=''
  text('copyResult','')
  text('whatToCopy',pad?'El comandament s’obrirà en mode simulador.':warning+(token?
    'L’enllaç inclou els blocs i el nivell. El progrés es queda aquí.':
    'L’enllaç obre un exemple que només mostra un cor. Per copiar els teus blocs, obre un programa complet al taller o en un projecte.'))
  async function copy(value,success){
    try{
      await navigator.clipboard.writeText(value)
      manual.hidden=true
      text('copyResult',success)
    }catch{
      manual.value=value
      manual.hidden=false
      manual.focus()
      manual.select()
      manual.setSelectionRange(0,value.length)
      text('copyResult','Selecciona tot el text de sota i tria «Copia».')
    }
  }
  $('copyBlocks').onclick=()=>copy(value,'Enllaç copiat. Enganxa’l a la barra d’adreces de l’altre navegador.')
  $('copyCode').onclick=()=>copy(token,'Codi copiat. Als ajustos del robot, tria «Enganxa els blocs que has copiat».')
}

export function clearDelivery(){
  $('delivery').hidden=true
}
function delivery(kind,message,done,total){
  const area=$('delivery')
  area.hidden=false
  area.dataset.state=kind
  const busy=kind==='pending'
  $('deliveryBar').hidden=!total
  if(total){$('deliveryBar').max=total;$('deliveryBar').value=done}
  $('deliveryClose').hidden=busy
  $('deliveryHelp').hidden=kind!=='error'
  text('deliveryText',message)
  if(kind==='sent'){
    // A and B refer to physical keys, not buttons in the browser.
    for(const [letter,description] of [['A','Comença'],['B','Atura']]){
      const group=document.createElement('span')
      const key=document.createElement('kbd')
      key.textContent=letter
      group.append(key,description)
      $('deliveryText').append(group)
    }
  }
}

export function setupRobot({level,updateUsb}){
  buttons(connection())
  setupCable({level,updateUsb})
  $('connectVoice').innerHTML=speaker('connexio')
  let pending=false,showPrecaution=true,deliveryIssue
  const connect=$('connectRobot')
  function refresh(event){
    const paired=board.connected
    buttons(connection())
    $('pairing').hidden=!connection().available||paired
    if(paired){
      text('connectProblem','')
      if(deliveryIssue){clearDelivery();text('btStatus','');deliveryIssue=null}
    }
    if(!paired)showPrecaution=true
    $('robotTools').classList.toggle('connected',paired)
    connect.querySelector('span').textContent=paired?'Connectat':board.opening?'Connectant…':'Connecta'
    connect.title=paired?board.name+' · Gestiona la connexió':'Connecta la micro:bit per Bluetooth'
    text('boardName',paired?board.name:'Bluetooth')
    text('boardState',paired?'Connectat':'Tria la teva BBC micro:bit.')
    text('linkBoard',paired?'Desconnecta':'Connecta')
    if(event==='lost'){
      const message='Connexió perduda. Si el robot es mou, prem B o apaga’l. Torna a connectar la placa.'
      text('connectProblem',message)
      if(!pending&&level()!==null)delivery('error',message)
    }
    if(event==='closed'&&$('delivery').dataset.state==='sent')clearDelivery()
    window.dispatchEvent(new Event('boardchange'))
  }
  board.changed=refresh
  refresh()
  function open(){
    cancelOnEdit()
    const info=connection()
    const current=level()
    const base=address()
    copying(base,current)
    explain(info)
    refresh()
    const available=info.available||board.wired
    $('transferPanel').open=!available
    $('firstConnection').hidden=!available||current!==null||remote()
    $('robotActions').hidden=!available||current===null
    $('heartTest').hidden=remote()||!$('firstConnection').hidden||location.hash==='#cor'||location.hash===routePrefix+heartTest
    $('importPanel').open=false
    $('pastedBlocks').value=''
    for(const id of ['pasteResult','btStatus','connectProblem'])text(id,'')
    $('send').disabled=$('fromRobot').disabled=current===null
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
  }
  $('openRobot').onclick=$('fromFree').onclick=open
  $('deliveryHelp').onclick=()=>deliveryIssue?pairingHelp(deliveryIssue):open()
  $('deliveryClose').onclick=clearDelivery
  $('openUsb').addEventListener('click',()=>board.disconnect())
  window.addEventListener('pagehide',()=>{if($('monitor').hidden)board.disconnect()})
  window.addEventListener('hashchange',()=>{if(pending)board.disconnect();clearDelivery()})
  const connecting=$('connectingBoard')
  function waiting(device){
    text('connectingName',device?.name||'Comprovant la connexió Bluetooth…')
    if(!connecting.open)connecting.showModal()
  }
  function cancel(){
    if(pending&&connecting.open)board.cancelOpening()
    connecting.close()
  }
  $('cancelLink').onclick=cancel
  connecting.oncancel=cancel
  // The USB stop moves between the header and the expanded workshop. Lock
  // editing during an upload without locking this button or the progress text.
  const locked=new Set()
  function lock(area){
    if(area.inert||area.id==='delivery'||area.id==='stopCable')return
    if(area.querySelector('#stopCable,#delivery')){
      for(const child of area.children)lock(child)
    }else{
      area.inert=true
      locked.add(area)
    }
  }
  function busy(on){
    pending=on
    if(!on)connecting.close()
    for(const id of ['connectRobot','openRobot','linkBoard','sendNow','send','fromRobot','openUsb','robotCable','previewBlocks','heartTest','startHeart','startLogo','pairing'])$(id).disabled=on
    if(on){
      for(const el of document.querySelectorAll('header,main'))lock(el)
    }else{
      for(const el of locked)el.inert=false
      locked.clear()
    }
    modal.querySelector('.close').disabled=on
    modal.oncancel=on?e=>e.preventDefault():null
  }
  async function choose(){
    if(pending)return
    if(!connection().available){open();return}
    silence()
    text('connectProblem','')
    busy(true)
    connect.querySelector('span').textContent='Connectant…'
    text('boardState','Tria la teva BBC micro:bit.')
    let selected
    const route=location.hash
    try{
      await board.connect({onChoose:device=>{selected=device;waiting(device);text('boardState','Connectant…')}})
      if($('delivery').dataset.state==='error')clearDelivery()
    }catch(error){
      connecting.close()
      if(route!==location.hash||error.name==='AbortError')return
      if(error.stage){pairingHelp(error,selected);return}
      if(!modal.open)open()
      text('connectProblem',error.name==='NotFoundError'?'No s’ha triat cap placa. Torna a prémer «Connecta» per buscar-la.':connectionError(error,true))
    }finally{busy(false);refresh()}
  }
  connect.onclick=()=>board.connected?open():choose()
  $('linkBoard').onclick=()=>{
    if(!board.connected){choose();return}
    board.disconnect()
    open()
  }
  function preview(token){
    const hash=routePrefix+token
    if(location.hash===hash){
      text('pasteResult','Aquesta còpia ja és oberta.')
      return
    }
    modal.close()
    location.hash=hash
  }
  $('previewBlocks').onclick=()=>{
    try{preview(decodeBlocks($('pastedBlocks').value).token)}
    catch(e){text('pasteResult',e.message)}
  }
  $('startHeart').onclick=$('heartTest').onclick=()=>{modal.close();location.hash='cor'}
  $('startLogo').onclick=()=>{modal.close();location.hash='placa'}
  $('pastedBlocks').oninput=()=>text('pasteResult','')
  $('send').onclick=$('sendNow').onclick=async()=>{
    if(level()===null||pending)return
    deliveryIssue=null
    if(!board.connected&&!connection().available){
      if(cableAvailable()&&!connection().apple)$('cableMenu').click()
      else open()
      return
    }
    silence()
    cancelOnEdit()
    const route=location.hash
    const status=(mode,msg,done,total)=>{
      if(route!==location.hash)return
      delivery(mode,msg,done,total)
      text('btStatus',msg)
    }
    const progress=(stage,done,total)=>{
      if(stage==='connecting')waiting()
      else connecting.close()
      status('pending',stage==='connecting'?'Connectant amb la placa…':'Enviant el programa…',done,total)
    }
    try{
      const code=compile(editor.workspace)
      if(board.wired)modal.close()
      busy(true)
      if(!board.connected)status('pending','Tria la teva BBC micro:bit.')
      await upload(code,board,progress)
      if(route!==location.hash)return
      const extra=code.includes('g')?'Primer prem A per calibrar la brúixola. ':''
      const wheels=showPrecaution&&code.match(/.../g).some(cmd=>'FBLRGH'.includes(cmd[0]))?'Aixeca les rodes per a la primera prova. ':''
      if(wheels)showPrecaution=false
      status('sent',(board.wired?'Enviat per USB. ':'Enviat. ')+extra)
      if(wheels){
        const note=document.createElement('small')
        note.textContent=wheels
        $('deliveryText').append(note)
      }
      text('btStatus','Rebut! '+wheels+extra+'Prem A per començar i B per aturar.')
    }catch(e){
      connecting.close()
      if(e.name==='AbortError'){
        clearDelivery()
        text('btStatus','Connexió cancel·lada.')
        return
      }
      status('error',connectionError(e))
      if(e.stage&&route===location.hash){
        deliveryIssue=e
        if(modal.open)pairingHelp(e)
      }
    }
    finally{busy(false);refresh()}
  }
  return open
}
