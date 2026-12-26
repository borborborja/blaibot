import {board,connection} from './ble.mjs'
import {cableAvailable} from './cable.mjs'
import {icon} from './art.mjs'
import {speaker,silence} from './voice.mjs'

const $=id=>document.getElementById(id)
const key='blaiSendVia'
const choice=$('sendChoice')
const names={usb:'USB',bluetooth:'Bluetooth'}
const stored=value=>['ask','usb','bluetooth'].includes(value)?value:null
const active=()=>board.wired?'usb':board.connected?'bluetooth':null

// Remember a method, never a device, port or permission. Explicit actions in
// the USB panel also count, including saving a HEX without opening a port.
export function setupDestination({upload,help,busy}){
  let preference=null
  try{preference=stored(localStorage.getItem(key))}catch{}
  $('sendVoice').innerHTML=speaker('tria-connexio')
  function method(){
    const connected=active()
    if(preference==='ask'||connected&&preference&&preference!==connected)return null
    return connected||preference
  }
  function paint(){
    const via=method()
    const label=via?'Envia per '+names[via]:'Envia al robot'
    $('sendIcon').innerHTML=icon(via||'upload')
    $('sendLabel').textContent=via?' '+names[via]:' al robot'
    $('sendNow').dataset.method=via||'ask'
    $('sendNow').setAttribute('aria-label',label)
    $('sendNow').title=via?label+' i comença amb A':'Tria USB o Bluetooth'
    $('send').querySelector('span').textContent=label
    $('send').querySelector('.icon').outerHTML=icon(via||'upload')
    $('chooseSend').title='Tria USB o Bluetooth'
  }
  function remember(via){
    preference=via
    try{localStorage.setItem(key,via)}catch{$('storageWarning').hidden=false}
    paint()
  }
  function select(){
    if(busy()||choice.open)return
    silence()
    const current=active()
    $('rememberSend').checked=preference!=='ask'
    $('methodProblem').textContent=''
    $('methodHint').textContent=current?'Ara tens '+names[current]+' connectat. Si canvies de connexió, es desconnectarà. Atura el robot abans de canviar.':
      'Pots canviar de connexió amb la fletxa del botó «Envia».'
    $('usbHint').textContent=board.wired?'Envia els blocs pel cable connectat.':
      cableAvailable()?'Connecta el cable, grava els blocs o baixa el fitxer.':'Descarrega el fitxer per copiar-lo a MICROBIT.'
    $('btHint').textContent=current==='bluetooth'?'Envia els blocs a la placa connectada.':
      connection().available?'Tria la micro:bit per enviar els blocs sense cable.':'Consulta com connectar des d’un altre navegador.'
    for(const [id,via] of [['useUsb','usb'],['useBluetooth','bluetooth']])
      $(id).classList.toggle('preferred',(current||preference)===via)
    choice.showModal()
  }
  function send(via){
    if(busy())return
    if(!via){
      if(preference==='ask'||board.connected){select();return}
      if(!connection().available){
        if(cableAvailable()&&!connection().apple)$('cableMenu').click()
        else help()
      }else select()
      return
    }
    // Never use a different connection, even if a remembered one is missing.
    if(active()&&active()!==via){select();return}
    if(via==='usb'&&!board.wired){$('cableMenu').click();return}
    if(via==='bluetooth'&&!board.connected&&!connection().available){help();return}
    upload()
  }
  function choose(via){
    if(busy())return
    const other=active()&&active()!==via
    if(other&&(board.link?.halting||board.link?.cancelUpload)){
      $('methodProblem').textContent='Espera que acabi l’operació en curs.'
      return
    }
    if(via==='bluetooth'&&!connection().available&&!board.connected){
      choice.close()
      help()
      return
    }
    if(other&&via==='bluetooth'&&!connection().available){
      $('methodProblem').textContent='Aquest navegador no ofereix Bluetooth. Pots continuar per USB.'
      return
    }
    if(other)board.disconnect()
    remember($('rememberSend').checked?via:'ask')
    choice.close()
    // Request Bluetooth directly in the initiating click. A disconnected
    // USB board goes to the panel, which always asks before writing flash.
    send(via)
  }
  $('chooseSend').onclick=$('changeSend').onclick=select
  $('useUsb').onclick=()=>choose('usb')
  $('useBluetooth').onclick=()=>choose('bluetooth')
  $('sendNow').onclick=$('send').onclick=()=>send(method())
  choice.addEventListener('close',silence)
  window.addEventListener('hashchange',()=>choice.close())
  window.addEventListener('boardchange',paint)
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null)return
    preference=stored(e.newValue)
    paint()
  })
  paint()
  return {
    useUsb(){if(preference!=='ask')remember('usb')},
    sendUsb(){if(board.wired){if(preference!=='ask')remember('usb');send('usb')}}
  }
}
