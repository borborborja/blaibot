import {createUSBConnection,DeviceSelectionMode} from '@microbit/microbit-connection/usb'
import bytes from './web/BlaiBot.hex'
import {prepareUpdate,programHex,receiver,verifyReceiver} from './receiver.mjs'

const $=id=>document.getElementById(id)
const messages={
  'no-device-selected':'No has triat cap placa. Pots tornar-ho a provar.',
  'device-in-use':'La placa està ocupada. Tanca les altres pestanyes o aplicacions que la fan servir.',
  'firmware-update-required':'La interfície USB no admet la connexió. Consulta la guia de micro:bit.',
  'device-disconnected':'S’ha perdut la connexió USB. Comprova el cable i torna a triar la placa.',
  'not-connected':'Torna a triar la placa.',
  timeout:'La placa no respon. Revisa el cable i tanca les altres pestanyes que la fan servir.',
  board:'Aquesta placa no és una micro:bit V2 compatible. No s’hi ha escrit res.',
  image:'El fitxer del receptor no coincideix amb la versió esperada. Torna a baixar BlaiBot.',
  unplugged:'La placa s’ha desconnectat. Torna a triar-la abans d’instal·lar.',
  NotFoundError:'No has triat cap placa. Pots tornar-ho a provar.'
}

const filename=code=>code===undefined?'BlaiBot.hex':code==='E01'?'BlaiBot-cor.hex':'BlaiBot-programa.hex'

export async function saveHex(code){
  let data=bytes
  if(code!==undefined)data=await programHex(bytes,code)
  else if(window.crypto?.subtle)await verifyReceiver(bytes)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}))
  link.download=filename(code)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  return link.download
}

export function setupUsb(createConnection=createUSBConnection){
  const dialog=$('firmware'), status=$('usbMessage'), connect=$('usbConnect'), install=$('usbInstall')
  const agree=$('agree'), meter=$('usbProgress'), close=$('closeUsb'), manual=$('manual')
  const capable=window.isSecureContext && navigator.usb?.requestDevice && window.crypto?.subtle
  let usb,write,code,busy=false
  const update=s=>status.textContent=s
  function guard(on){
    busy=on
    close.disabled=connect.disabled=on
    install.disabled=on || !agree.checked || !write
    agree.disabled=on
    manual.hidden=on
  }
  async function release(){
    write=null
    const connection=usb
    usb=null
    if(connection){
      connection.removeEventListener('status',onStatus)
      try{await connection.disconnect()}catch{}finally{connection.dispose()}
    }
  }
  function onStatus({status}){
    if(!busy && write && status!=='Connected'){
      reset()
      update(messages.unplugged)
      void release()
    }
  }
  function reset(){
    write=null
    agree.checked=false
    meter.hidden=true
    $('usbConfirm').hidden=true
    connect.hidden=!capable
    guard(false)
    manual.open=!capable
  }
  function open(program){
    if(busy||dialog.open)return
    code=program
    reset()
    $('usbTitle').textContent=code?'Grava el programa i el receptor '+receiver.version:'Receptor BlaiBot '+receiver.version
    install.textContent=code?'Grava el programa':'Instal·la el receptor '+receiver.version
    $('hex').textContent='Descarrega '+filename(code)
    update(capable?'Tria «BBC micro:bit» o «DAPLink» quan el navegador t’ho demani.':'Aquí no hi ha WebUSB. Obre el taller en Chrome o Edge en un context segur, o fes la còpia manual.')
    dialog.showModal()
  }
  $('openUsb').onclick=()=>open()
  close.onclick=()=>dialog.close()
  dialog.oncancel=e=>{if(busy)e.preventDefault()}
  dialog.onclose=()=>{void release()}
  agree.onchange=()=>{install.disabled=busy||!agree.checked||!write}
  function failure(e,writing=false){
    reset()
    const info=messages[e.code]||messages[e.message]||messages[e.name]||'Revisa el cable de dades i els permisos USB. També pots fer la còpia manual.'
    update((writing?'No s’ha pogut confirmar la instal·lació. No facis funcionar el robot. ':'')+info)
  }
  connect.onclick=async()=>{
    if(busy||!capable)return
    guard(true)
    update('Busco la micro:bit V2…')
    try{
      usb=createConnection({deviceSelectionMode:DeviceSelectionMode.AlwaysAsk,pauseOnHidden:false,logging:{log(){},event(){},error(){}}})
      usb.addEventListener('status',onStatus)
      write=await prepareUpdate(usb,bytes,code)
      if(usb.status!=='Connected')throw new Error('unplugged')
      connect.hidden=true
      $('usbConfirm').hidden=false
      update('micro:bit V2 detectada. Receptor '+receiver.version+' verificat.'+(code?' S’hi gravaran també els teus blocs.':''))
      guard(false)
      agree.focus()
    }catch(e){await release();failure(e)}
  }
  const warn=e=>{e.preventDefault();e.returnValue=true}
  install.onclick=async()=>{
    if(busy||!write||!agree.checked)return
    guard(true)
    window.addEventListener('beforeunload',warn)
    meter.hidden=false
    meter.value=0
    update('Instal·lant… No tanquis la pestanya ni desconnectis el cable.')
    try{
      await write(percent=>{
        meter.value=percent
        if(percent<100)update('Instal·lant · '+percent+' %. Mantén el cable connectat i la pestanya oberta.')
      })
      await release()
      $('usbConfirm').hidden=true
      update('Transferència completada. Espera que el llum deixi de parpellejar. '+(code?
        'Prem A per començar i B per aturar.'+(code.includes('g')?' El primer cop, prem A per calibrar la brúixola.':''):
        'Ja pots connectar la placa per USB o Bluetooth i enviar els blocs.'))
      guard(false)
      close.focus()
    }catch(e){await release();failure(e,true)}
    finally{window.removeEventListener('beforeunload',warn)}
  }
  $('hex').onclick=async e=>{
    e.preventDefault()
    if(busy)return
    try{await saveHex(code)}catch{update(messages.image)}
  }
  return open
}
