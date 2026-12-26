import {board,connection} from './ble.mjs'
import {cableAvailable,cableError,openCable,openDapCable,receiverStatus,stopByCable} from './cable.mjs'
import {compile,needsRobot,missingRobot} from './core.mjs'
import {measure,upgrade} from './program.mjs'
import {editor} from './editor.mjs'
import {cancelOnEdit} from './simulation.mjs'
import {saveHex} from './usb.mjs'
import {speaker,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value
const dialog=$('cable')
const notice=$('haltNotice')

export function setupCable({level,updateUsb,destination}){
  let pending,stopping=false,code,problem
  $('cableVoice').innerHTML=speaker('usb')
  function status(message='',error=false){
    text('cableStatus',message)
    $('cableStatus').dataset.error=String(error)
  }
  function paint(){
    const connected=board.wired
    const bluetooth=board.connected&&!connected
    const supported=cableAvailable()
    const solo=connected&&board.link.info?.robot===0
    const needsCar=solo&&code&&needsRobot(code)
    const needsUpdate=connected&&code&&board.link.info?.version!=='v4.4'&&measure(code).extended
    $('stopCable').hidden=!connected
    if($('lab').classList.contains('tutorial'))$('robotTools').hidden=!connected
    $('stopCable').disabled=$('haltCable').disabled=stopping
    $('cableMenu').classList.toggle('linked',connected)
    $('cableMenu').title=connected?'USB connectat · Gestiona la connexió':'Envia o atura programes per USB'
    $('robotCable').querySelector('span').textContent=connected?'USB connectat · Envia o atura':'Programa per USB'
    $('cableChoices').classList.toggle('linked',connected||!$('remote').hidden)
    $('cableChoices').hidden=!!pending
    $('cancelCable').hidden=!pending
    $('flashProgram').hidden=!connection().usb||!crypto.subtle||bluetooth
    $('downloadProgram').className=$('flashProgram').hidden?'primary':'outline'
    $('flashProgram').disabled=$('downloadProgram').disabled=stopping||!code
    $('connectCable').hidden=!supported||connected||bluetooth
    $('dapChoice').hidden=$('connectCable').hidden||!connection().usb||typeof navigator.serial?.requestPort!=='function'
    $('sendCable').hidden=!connected||level()===null
    $('cableLive').hidden=$('sendCable').hidden
    $('cableLive').disabled=$('sendCable').disabled=stopping||!code||!!needsCar||!!needsUpdate
    $('haltCable').hidden=!connected
    $('useRemote').hidden=!connected||level()!==null||solo
    $('cableHeart').hidden=!solo||location.hash==='#cor'
    $('cableLogo').hidden=!solo||location.hash==='#placa'
    $('cableLogo').disabled=$('cableHeart').disabled=stopping
    $('unlinkCable').hidden=!board.connected
    $('unlinkCable').disabled=$('useRemote').disabled=stopping
    text('unlinkCable',bluetooth?'Desconnecta el Bluetooth':'Desconnecta')
    text('useRemote',$('remote').hidden?'Obre el comandament':'Torna al comandament')
    text('cableHeading',connected?(board.link.dap?'WebUSB connectat':'USB connectat'):bluetooth?'Bluetooth connectat':
      supported?'Ja tens BlaiBot a la placa?':'Connexió USB no disponible')
    text('cableText',needsCar?missingRobot:needsUpdate?upgrade:connected&&solo&&level()===null?
      'Pots obrir la prova del cor o aturar el programa iniciat amb A.':connected?level()===null?
      'Ja pots obrir el taller, fer servir el comandament o aturar el programa iniciat amb A.':
      'Envia els blocs i prem A. En reiniciar la placa, es recuperarà el programa gravat.':
      bluetooth?'Desconnecta el Bluetooth per canviar al cable.':
      supported?'Amb el receptor v4.2 o posterior pots enviar canvis temporals, aturar el programa o seguir els blocs en directe.':
      'Per a la connexió en directe, obre BlaiBot amb Chrome en un ordinador o Chromebook i fes servir HTTPS.')
    $('keepProgram').hidden=!code&&!!problem
    text('cableSafety',connected?'Per aturar un programa iniciat amb A, prem Atura o B. Treure el cable pot deixar el robot en marxa. Mantén les rodes a l’aire.':
      'Amb un adult, apaga el robot i treu-ne la placa abans de gravar. Per fer proves amb el cable, aixeca les rodes.')
  }
  function open(){
    if(dialog.open||pending||stopping)return
    silence()
    cancelOnEdit()
    for(const id of ['pairGuide','armPad','robot'])$(id).close()
    notice.hidden=true
    const example=level()===null
    code=problem=null
    try{code=example?'E01':compile(editor.workspace)}
    catch(e){problem=e.message}
    text('cableName',example||location.hash==='#cor'?'Prova del cor · sense moviment':$('labTitle').textContent)
    $('dapChoice').open=false
    status(problem||(board.wired&&board.link.info?receiverStatus(board.link.info):''),!!problem)
    paint()
    dialog.showModal()
    dialog.scrollTop=0
  }
  for(const id of ['cableMenu','armUsb','pairUsb','robotCable'])$(id).onclick=open
  function cancel(){
    pending?.abort()
    pending=null
    paint()
  }
  $('cancelCable').onclick=()=>{cancel();status('Connexió cancel·lada.');$('connectCable').focus()}
  dialog.querySelector('.close').addEventListener('click',cancel)
  dialog.addEventListener('cancel',cancel)
  dialog.addEventListener('close',()=>{if(!dialog.open)cancel()})
  for(const type of ['pagehide','hashchange'])window.addEventListener(type,()=>{
    if(dialog.open){cancel();dialog.close()}
  })
  $('connectCable').onclick=()=>connect(openCable)
  $('altCable').onclick=()=>connect(openDapCable)
  async function connect(usb){
    if(board.connected||pending||!dialog.open)return
    silence()
    const request=pending=new AbortController()
    paint()
    dialog.scrollTop=0
    status('Tria la teva micro:bit o DAPLink al selector USB.')
    $('cancelCable').focus({preventScroll:true})
    try{
      const link=await board.connect({usb,signal:request.signal,onChoose:()=>status('Comprovant el receptor USB…')})
      if(pending===request)destination.useUsb()
      if(pending===request)status(receiverStatus(link.info)+(problem?' '+problem:''),!!problem)
    }catch(error){
      if(pending===request){
        status(cableError(error),true)
        if(usb===openCable)$('dapChoice').open=true
      }
    }finally{
      if(pending===request){pending=null;paint();dialog.scrollTop=0}
    }
  }
  $('unlinkCable').onclick=async()=>{
    await board.disconnect()
    status(problem||'Placa desconnectada.',!!problem)
    paint()
  }
  $('sendCable').onclick=()=>{
    if(!board.wired||!code||stopping)return
    dialog.close()
    destination.sendUsb()
  }
  $('cableLive').onclick=()=>{
    if(!board.wired||!code||stopping)return
    dialog.close()
    $('liveStart').click()
  }
  $('cableLogo').onclick=$('cableHeart').onclick=e=>{
    if(!board.wired||stopping)return
    dialog.close()
    location.hash=e.currentTarget.id==='cableLogo'?'placa':'cor'
  }
  $('useRemote').onclick=()=>{
    dialog.close()
    if($('remote').hidden)location.hash='comandament'
  }
  $('downloadProgram').onclick=async()=>{
    if(!code||stopping)return
    silence()
    try{
      const filename=await saveHex(code)
      destination.useUsb()
      status('Copia '+filename+' a la unitat MICROBIT. Espera que acabi de parpellejar.'+
        (code.includes('g')?' Primer prem A per calibrar la brúixola.':''))
    }catch{
      status('No s’ha pogut preparar el fitxer. Obre BlaiBot per HTTPS o amb BlaiBot.html.',true)
    }
    dialog.scrollTop=0
  }
  $('flashProgram').onclick=async()=>{
    if(!code||stopping)return
    silence()
    const program=code
    destination.useUsb()
    if(board.connected)await board.disconnect()
    if(!dialog.open||code!==program)return
    dialog.close()
    updateUsb(program)
  }
  $('hideHalt').onclick=()=>{notice.hidden=true}
  for(const id of ['sendNow','send','liveStart','armConfirm','directions','openRobot'])
    $(id).addEventListener('pointerdown',()=>{notice.hidden=true})
  window.addEventListener('hashchange',()=>{notice.hidden=true})
  function report(message,error=false){
    if(dialog.open){
      status(message,error)
      dialog.scrollTop=0
    }else{
      notice.hidden=false
      notice.dataset.error=String(error)
      notice.querySelector('span').textContent=message
    }
  }
  $('haltCable').onclick=$('stopCable').onclick=async()=>{
    if(stopping||!board.wired)return
    stopping=true
    silence()
    paint()
    report('Aturant el programa…')
    try{
      const {local}=await stopByCable(board)
      report(local?'Programa de la micro:bit aturat. No s’ha detectat el Cutebot. Si el robot es mou, apaga’l.':
        'La placa ha confirmat l’aturada. El programa es conserva.')
    }catch(error){report(error.message,true)}
    finally{stopping=false;paint()}
  }
  window.addEventListener('boardchange',()=>{
    if(dialog.open&&!pending&&!stopping&&!board.connected&&$('cableMenu').classList.contains('linked'))
      status('Placa desconnectada. Si el robot encara es mou, prem B o apaga’l.',true)
    paint()
  })
  paint()
}
