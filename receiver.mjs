// The same approved, complete image is used for WebUSB and manual installation.
export const receiver = {
  board:'V2', version:'v4.2', bytes:1007169,
  sha256:'42e11a5eb7639cf31a12bbf5f3698fdf0bfc97e2adfcd327132ab2feaba016a6'
}
export async function verifyReceiver(bytes, subtle=globalThis.crypto?.subtle) {
  if(!subtle || bytes.length!==receiver.bytes) throw new Error('image')
  const digest=new Uint8Array(await subtle.digest('SHA-256',bytes))
  if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==receiver.sha256)throw new Error('image')
  return new TextDecoder().decode(bytes)
}

// The V2 receiver reserves 297 ASCII bytes inside one constant. Locate that
// exact slot in flash, even across Intel HEX records. Never rewrite a header,
// an address, the entry point, UICR settings or an instruction.
const width=297, prefix='BLAIBOT42[', slot=prefix+'.'.repeat(width)+']END42'
const hexByte=n=>n.toString(16).padStart(2,'0').toUpperCase()
export async function programHex(bytes,code){
  if(typeof code!=='string'||code.length>width||!/^([FBLRGHSWIMTJUENPVXQYDCa-ru-x]\d{2})+$/.test(code))
    throw Error('Programa no vàlid. Revisa els blocs.')
  const rows=(await verifyReceiver(bytes)).split('\r\n')
  const flash=new Uint8Array(512*1024)
  let base=0
  const records=[]
  for(const [index,row] of rows.entries()){
    const type=row.slice(7,9)
    if(type==='04')base=parseInt(row.slice(9,13),16)*65536
    if(type!=='00'||base>=flash.length)continue
    const start=base+parseInt(row.slice(3,7),16)
    const end=start+parseInt(row.slice(1,3),16)
    for(let i=start,p=9;i<end;i++,p+=2)flash[i]=parseInt(row.slice(p,p+2),16)
    records.push({index,start,end})
  }
  // latin1 is single-byte, so all indices are also addresses.
  const binary=new TextDecoder('latin1').decode(flash)
  const found=binary.indexOf(slot)
  if(found<0||found!==binary.lastIndexOf(slot))throw Error('image')
  const offset=found+prefix.length
  flash.set(new TextEncoder().encode(code),offset)
  let changed=0
  for(const {index,start,end} of records){
    if(end<=offset||start>=offset+code.length)continue
    const row=rows[index]
    let updated=row.slice(0,9),sum=0
    for(let p=1;p<9;p+=2)sum+=parseInt(row.slice(p,p+2),16)
    for(let i=start;i<end;i++){
      updated+=hexByte(flash[i])
      sum+=flash[i]
      if(i>=offset&&i<offset+code.length)changed++
    }
    rows[index]=updated+hexByte((-sum)&255)
  }
  if(changed!==code.length)throw Error('image')
  return rows.join('\r\n')
}

// Keep the selected device and the verified image bound to one explicit confirmation.
export async function prepareUpdate(usb,bytes,code){
  await usb.initialize()
  await usb.connect()
  const device=usb.getDevice()
  if(!device || usb.getBoardVersion()!==receiver.board) throw new Error('board')
  const hex=code===undefined?await verifyReceiver(bytes):await programHex(bytes,code)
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
