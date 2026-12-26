import {chromium} from 'playwright'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {prepareUpdate,programHex,verifyReceiver,receiver} from './receiver.mjs'
import {createHash} from 'node:crypto'

const bytes=await readFile('web/BlaiBot.hex')
const hex=await verifyReceiver(bytes)
assert.ok(hex.endsWith(':00000001FF\r\n'))
for(const line of hex.trim().split(/\r?\n/)){
  assert.match(line,/^:(?:[A-F0-9]{2})+$/i)
  const data=Buffer.from(line.slice(1),'hex')
  assert.equal(data.length,data[0]+5)
  assert.equal(data.reduce((s,n)=>s+n,0)%256,0)
}
const damaged=Buffer.from(bytes)
damaged[55]^=1
await assert.rejects(verifyReceiver(damaged),/image/)
await assert.rejects(verifyReceiver(bytes.slice(0,-1)),/image/)
let device={},writes=0,board='V2'
const connection={
  initialize(){},connect(){},status:'Connected',getDevice:()=>device,getBoardVersion:()=>board,
  async flash(source,options){
    assert.equal(options.partial,false)
    const received=await source(board)
    assert.equal(received,hex)
    writes++
    options.progress('Initializing')
    for(const n of [0,.5,1])options.progress('FullFlashing',n)
  }
}
for(const type of ['V1','unknown',undefined]){
  board=type
  await assert.rejects(prepareUpdate(connection,bytes),/board/)
}
board='V2'
await assert.rejects(prepareUpdate(connection,damaged),/image/)
let write=await prepareUpdate(connection,bytes)
device={}
await assert.rejects(write(()=>{}),/unplugged/)
write=await prepareUpdate(connection,bytes)
board='V1'
await assert.rejects(write(()=>{}),/board/)
assert.equal(writes,0)
board='V2'
write=await prepareUpdate(connection,bytes)
const progress=[]
await write(n=>progress.push(n))
assert.deepEqual(progress,[0,50,99,100])
await assert.rejects(write(()=>{}),/unplugged/)
assert.equal(writes,1)
console.log('HEX, comprovació de la placa i protecció contra duplicats OK')

// Bundle the production dialog controller against a mock connection. No real USB calls.
const script=(await build({stdin:{resolveDir:process.cwd(),contents:`
  import {setupUsb} from './usb.mjs'
  const state=window.testUsb={board:'V1',calls:0,releases:0,probes:0}
  const serial=new Set()
  window.openTestUsb=setupUsb(()=>({
    initialize(){}, async connect(){
      if(state.slow)await new Promise(resolve=>state.connectLate=resolve)
    }, getBoardVersion:()=>state.board,
    getDevice:()=>state, status:'Connected',
    addEventListener(type,fn){
      if(type==='status')state.disconnect=()=>fn({status:'Disconnected'})
      if(type==='serialdata')serial.add(fn)
    },
    removeEventListener(type,fn){if(type==='serialdata')serial.delete(fn)},
    disconnect(){state.releases++},dispose(){},
    async serialWrite(line){
      if(!/^B\\?[a-f0-9]{8}\\n$/.test(line))throw Error('Unexpected command')
      state.probes++
      if(state.silent)return
      for(const listener of serial)listener({data:'B44:'+line.slice(2,10)+':0\\n'})
    },
    async flash(source,opts){
      if(!serial.size)throw Error('Serial listener missing')
      state.calls++
      const hex=await source(state.board)
      state.hexSize=hex.length
      state.digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(hex))),
        n=>n.toString(16).padStart(2,'0')).join('')
      opts.progress('FullFlashing',.49)
      await new Promise((ok,fail)=>{state.finish=ok;state.fail=()=>fail(new Error('USB'))})
    }
  }))
`},write:false,bundle:true,loader:{'.hex':'binary'}})).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.CHROME})
try{
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4500)
  await p.addInitScript(()=>{
    const usb=new EventTarget()
    usb.requestDevice=async options=>{
      window.webUsbPickerFilters=options.filters
      throw new DOMException('No device selected.','NotFoundError')
    }
    Object.defineProperty(navigator,'usb',{value:usb})
    Object.defineProperty(navigator,'serial',{value:{requestPort(){
      window.serialTried=true
      throw new DOMException('No port selected.','NotFoundError')
    }}})
  })
  await p.goto(process.env.URL||new URL('./dist/index.html',import.meta.url).href)
  await p.click('#openRobot')
  await p.click('#openUsb')
  await p.click('#usbConnect')
  await p.waitForSelector('#usbConnect:enabled')
  assert.deepEqual(await p.evaluate(()=>window.webUsbPickerFilters),[{vendorId:0x0d28,productId:0x0204}])
  assert.ok(await p.isHidden('#usbConfirm'))
  assert.match(await p.innerText('#usbMessage'),/cap placa/)
  await p.click('#closeUsb')
  await p.addScriptTag({content:script})
  await p.click('#openUsb')
  await p.click('#usbConnect')
  assert.match(await p.innerText('#usbMessage'),/no és una micro:bit V2/)
  assert.equal(await p.evaluate(()=>testUsb.calls),0)
  await p.evaluate(()=>testUsb.board='V2')
  await p.click('#usbConnect')
  await p.waitForSelector('#usbConfirm')
  assert.ok(await p.isDisabled('#usbInstall'))
  await p.check('#agree')
  await p.evaluate(()=>testUsb.disconnect())
  assert.ok(await p.isHidden('#usbConfirm'))
  assert.equal(await p.evaluate(()=>testUsb.calls),0)
  for(const fails of [true,false]){
    await p.click('#usbConnect')
    await p.waitForSelector('#usbConfirm')
    assert.ok(await p.isDisabled('#usbInstall'))
    await p.check('#agree')
    await p.click('#usbInstall')
    await p.waitForFunction(()=>document.querySelector('#usbProgress').value===49)
    await p.keyboard.press('Escape')
    assert.ok(await p.isVisible('#firmware'))
    assert.ok(await p.isDisabled('#closeUsb'))
    assert.ok(await p.isDisabled('#usbInstall'))
    assert.equal(await p.evaluate(()=>testUsb.hexSize),receiver.bytes)
    await p.evaluate(fails=>fails?testUsb.fail():testUsb.finish(),fails)
    await p.waitForSelector('#closeUsb:enabled')
    if(fails)assert.match(await p.innerText('#usbMessage'),/No s’ha pogut confirmar/)
    else assert.match(await p.innerText('#usbMessage'),/Transferència completada.*v4\.4.*micro:bit sola/)
  }
  assert.equal(await p.evaluate(()=>testUsb.calls),2)
  assert.equal(await p.evaluate(()=>testUsb.releases),4)
  assert.equal(await p.evaluate(()=>testUsb.digest),receiver.sha256)
  await p.click('#closeUsb')
  await p.evaluate(()=>openTestUsb('E01'))
  await p.click('#usbConnect')
  await p.waitForSelector('#usbConfirm')
  assert.ok(await p.isDisabled('#usbInstall'))
  assert.equal(await p.evaluate(()=>testUsb.calls),2)
  assert.equal(await p.innerText('#usbInstall'),'Grava el programa')
  await p.check('#agree')
  await p.click('#usbInstall')
  await p.waitForFunction(()=>document.querySelector('#usbProgress').value===49)
  const expected=await programHex(bytes,'E01')
  assert.equal(await p.evaluate(()=>testUsb.digest),createHash('sha256').update(expected).digest('hex'))
  await p.evaluate(()=>testUsb.finish())
  await p.waitForSelector('#closeUsb:enabled')
  assert.match(await p.innerText('#usbMessage'),/Prem A per començar i B per aturar/)
  assert.equal(await p.evaluate(()=>testUsb.calls),3)
  assert.equal(await p.evaluate(()=>testUsb.probes),2)
  await p.click('#closeUsb')
  await p.evaluate(()=>{testUsb.silent=true;openTestUsb('E01')})
  await p.click('#usbConnect')
  await p.check('#agree')
  await p.click('#usbInstall')
  await p.waitForFunction(()=>document.querySelector('#usbProgress').value===49)
  await p.evaluate(()=>testUsb.finish())
  await p.waitForSelector('#closeUsb:enabled')
  assert.match(await p.innerText('#usbMessage'),/Transferència completada.*no s’ha pogut confirmar l’arrencada/)
  assert.doesNotMatch(await p.innerText('#usbMessage'),/Prem A/)
  assert.equal(await p.evaluate(()=>testUsb.calls),4)
  await p.click('#closeUsb')
  await p.evaluate(()=>{testUsb.slow=true;openTestUsb()})
  await p.click('#usbConnect')
  await p.waitForFunction(()=>!!testUsb.connectLate)
  await p.click('#cancelUsbCheck')
  assert.match(await p.innerText('#usbMessage'),/cancel·lada/)
  assert.ok(await p.isHidden('#usbConfirm'))
  await p.evaluate(()=>testUsb.slow=false)
  await p.click('#usbConnect')
  await p.waitForSelector('#usbConfirm')
  const prevReleases=await p.evaluate(()=>testUsb.releases)
  await p.evaluate(()=>testUsb.connectLate())
  await p.waitForFunction(n=>testUsb.releases>n,prevReleases)
  assert.ok(await p.isVisible('#usbConfirm'))
  assert.ok(await p.isDisabled('#usbInstall'))
  assert.equal(await p.evaluate(()=>testUsb.calls),4)

  // Reload without injecting the test controller and follow the real buttons.
  await p.reload()
  await p.click('#cableMenu')
  await p.click('#connectCable')
  await p.waitForSelector('#dapChoice[open]')
  assert.equal(await p.evaluate(()=>window.serialTried),true)
  assert.equal(await p.evaluate(()=>window.webUsbPickerFilters),undefined)
  await p.click('#altCable')
  await p.waitForSelector('#cableStatus[data-error=true]')
  assert.deepEqual(await p.evaluate(()=>window.webUsbPickerFilters),[{vendorId:0x0d28,productId:0x0204}])
  assert.ok(await p.isHidden('#usbConfirm'))
  await p.click('#flashProgram')
  assert.match(await p.innerText('#usbTitle'),/Grava el programa i el receptor v4\.4/)
  await p.click('#manual summary')
  const file=p.waitForEvent('download')
  await p.click('#hex')
  const received=await file
  assert.equal(received.suggestedFilename(),'BlaiBot-cor.hex')
  assert.equal(await readFile(await received.path(),'utf8'),expected)
  await received.delete()
  await p.click('#closeUsb')
  await p.click('#openRobot')
  await p.click('#openUsb')
  assert.match(await p.innerText('#usbTitle'),/^Receptor BlaiBot v4\.4$/)
  assert.equal(await p.textContent('#hex'),'Descarrega BlaiBot.hex')
  assert.deepEqual(errors,[])
  console.log('WebUSB simulat, cancel·lació, rebuig de V1, desconnexió, confirmació, blocs i còpia manual OK')
}finally{await browser.close()}
