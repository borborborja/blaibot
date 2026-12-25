// The same approved, complete image is used for WebUSB and manual installation.
export const receiver = {
  board:'V2', version:'v3', bytes:988747,
  sha256:'3a43c6cac15966ee64eb86c3d953757f59c9e05906cc3157786c412dbd02fd7f'
}
export async function verifyReceiver(bytes, subtle=globalThis.crypto?.subtle) {
  if(!subtle || bytes.length!==receiver.bytes) throw new Error('image')
  const digest=new Uint8Array(await subtle.digest('SHA-256',bytes))
  if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==receiver.sha256)throw new Error('image')
  return new TextDecoder().decode(bytes)
}

// Keep the selected device and the verified image bound to one explicit confirmation.
export async function prepareUpdate(usb,bytes){
  await usb.initialize()
  await usb.connect()
  const device=usb.getDevice()
  if(!device || usb.getBoardVersion()!==receiver.board) throw new Error('board')
  const hex=await verifyReceiver(bytes)
  let used=false
  return async function write(onProgress){
    if(used||usb.status!=='Connected'||usb.getDevice()!==device)throw new Error('unplugged')
    used=true
    await usb.flash(async board=>{
      if(board!==receiver.board || usb.getDevice()!==device)throw new Error('board')
      return hex
    },{partial:false,minimumProgressIncrement:0.01,progress:(_,value)=>{
      if(Number.isFinite(value))onProgress(Math.max(0,Math.min(99,Math.round(value*100))))
    }})
    onProgress(100)
  }
}
