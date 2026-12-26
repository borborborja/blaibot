import {stream,readingText} from './live.mjs'
import {BoardLink} from './ble.mjs'
import {control as drive} from './steering.mjs'
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {transformSync} from 'esbuild'
import assert from 'node:assert/strict'
import {compile,upload,service,validNumber,limits,specs,isSensor,needsRobot} from './core.mjs'
import vm from 'node:vm'
import MemoryMap from 'nrf-intel-hex'
import {programHex} from './receiver.mjs'
import {logoCode} from './transfer.mjs'
const errors=[]
if(!process.env.ONLY_VM){
const browser=await chromium.launch({executablePath:process.env.CHROME})
try {
 const p=await browser.newPage()
 p.setDefaultTimeout(3500)
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   const tx=new EventTarget()
   tx.properties={indicate:true}
   tx.startNotifications=async()=>{}
   window.lines=[]
   const rx={properties:{write:true},async writeValueWithResponse(bytes){
     const line=new TextDecoder().decode(bytes)
     lines.push(line)
     tx.value=new DataView(bytes.buffer)
     tx.dispatchEvent(new Event('characteristicvaluechanged'))
   }}
   const gatt={connected:true,disconnect(){this.connected=false},async connect(){return {
     async getPrimaryService(){return {async getCharacteristics(){return [tx,rx]}}}
   }}}
   Object.defineProperty(navigator,'bluetooth',{value:{async requestDevice(){return {gatt}}}})
 })
 const sendUI=async()=>{
   await p.click('#openRobot')
   await p.click('#send')
   await p.waitForSelector('#send:enabled')
   await p.click('#robot .close')
 }
 for (const width of [1280,393]){
   await p.goto('about:blank')
   await p.setViewportSize({width,height:820})
   await p.goto((process.env.URL||'http://127.0.0.1:8787/')+'#taller')
   assert.deepEqual(errors,[])
   await p.click('#test')
   await p.waitForFunction(()=>document.querySelector('#status').innerText.includes('acabada'),null,{timeout:3500})
   await sendUI()
   assert.match(await p.innerText('#deliveryText'),/Enviat/)
   assert.match(await p.innerText('#status'),/acabada/)
   assert.deepEqual(await p.evaluate(()=>lines),['BEGIN3\n','+F35W10S00\n','END9\n'])
   assert.deepEqual(errors,[])
   await p.screenshot({path:'screen'+width+'.png'})
   await p.locator('#board').scrollIntoViewIfNeeded()
   if(width<940){
     await p.click('#paletteToggle')
     await p.waitForTimeout(150)
   }
   const board=await p.locator('#board').boundingBox()
   const from=await p.locator(".blocklyFlyout .blocklyDraggable").first().boundingBox()
   await p.mouse.move(from.x+15,from.y+18)
   await p.mouse.down()
   await p.mouse.move(board.x+board.width*.8,board.y+70,{steps:25})
   await p.mouse.up()
   await p.waitForTimeout(300)
   await p.click("#test")
   assert.match(await p.innerText("#status"),/Uneix/)
   await p.click("#undo")
   if(width<940)await p.click('#paletteToggle')
   await p.waitForTimeout(300)
   assert.deepEqual(errors,[])
   const value=txt=>p.locator('#editor .blocklyWorkspace:not(.blocklyFlyout) > .blocklyBlockCanvas').first().getByText(txt,{exact:true}).first()
   await value('35').click({timeout:2000})
   await p.waitForSelector('#numberDialog[open]',{timeout:1500})
   for(const raw of ['0','61','-1','5.5','1e2','abc','']){
     await p.fill('#entry',raw)
     assert.ok(await p.isDisabled('#accept'),raw)
   }
   await p.fill('#entry','60')
   await p.click('#accept')
   await value('1').click({timeout:2000})
   await p.fill('#entry','0.15')
   assert.ok(await p.isDisabled('#accept'))
   await p.fill('#entry','0,1')
   await p.click('#accept')
   await sendUI()
   assert.deepEqual(await p.evaluate(()=>lines.slice(-3)),['BEGIN3\n','+F60W01S00\n','END9\n'])
   p.once('dialog',d=>d.accept())
   await p.selectOption('#examples','obstacle')
   await p.check('#ch1')
   await p.locator('#distance').press('Home')
   await p.click('#test')
   await p.waitForTimeout(120)
   assert.match(await p.innerText('#status'),/acabada/)
   assert.equal(await p.locator('#left').evaluate(el=>el.style.backgroundColor),'rgb(255, 52, 52)')
   await p.screenshot({path:'demo'+width+'.png'})
   await sendUI()
   const code=await p.evaluate(()=>lines.slice(7,-1).map(s=>s.slice(1,-1)).join(''))
   assert.equal(code,'D25T03M01S00J08M02C01T02G35J01H35W10S00')
   await p.locator('#distance').press('End')
   await p.click('#test')
   assert.match(await p.innerText('#status'),/Corba esquerra/)
   await p.uncheck('#ch1')
   await p.click('#halt')
   await p.click('#test')
   assert.match(await p.innerText('#status'),/Corba dreta/)
   assert.equal(await p.locator('#right').evaluate(el=>el.style.backgroundColor),'rgb(49, 227, 114)')
   await p.waitForTimeout(200)
   await p.evaluate(()=>localStorage.setItem('blaibot3',localStorage.getItem('blaibot3').replace('>25<','>999<')))
   await p.reload()
   assert.match(await p.innerText('#status'),/rebutjat/)
   const choose=async id=>{p.once('dialog',d=>d.accept());await p.selectOption('#examples',id);await p.waitForTimeout(130)}
   const tier=async n=>{await p.selectOption('#level',String(n));await p.waitForTimeout(120);assert.deepEqual(errors,[])}
   const uploadUI=async()=>{
     await p.evaluate(()=>window.lines.length=0)
     await sendUI()
     assert.match(await p.innerText('#deliveryText'),/Enviat/)
     return p.evaluate(()=>lines.slice(1,-1).map(l=>l.slice(1,-1)).join(''))
   }
   assert.equal(await p.inputValue('#level'),'0')
   await tier(1)
   await p.screenshot({path:'advanced1.png'})
   assert.match((await p.locator('.blocklyFlyout').allTextContents()).join(''),/repeteix/)
   await tier(2)
   assert.match((await p.locator('.blocklyFlyout').allTextContents()).join(''),/servo/)
   await choose('wheel')
   const wheelCode=await uploadUI()
   assert.equal(wheelCode,'X00F35'+'k36T02S00J01W01'.repeat(9))
   await tier(0)
   assert.match(await p.innerText('#outside'),/Avançat/)
   assert.doesNotMatch((await p.locator('.blocklyFlyout').allTextContents()).join(''),/servo/)
   assert.equal(await uploadUI(),wheelCode)
   await tier(2)
   await p.reload()
   assert.equal(await p.inputValue('#level'),'2')
   assert.equal(await uploadUI(),wheelCode)
   await p.screenshot({path:'advanced'+width+'.png'})
   await choose('clap')
   await p.click('#simulate')
   await p.locator('#sima').press('End')
   await p.click('#closeSim')
   await p.click('#test')
   await p.waitForTimeout(100)
   assert.equal(await p.locator('#left').evaluate(el=>el.style.backgroundColor),'rgb(49, 227, 114)')
   assert.equal(await p.locator('#matrix .on').count(),16)
   await p.click('#halt')
   assert.match(await p.innerText('#status'),/aturada/)
   assert.equal(await uploadUI(),'a45T03E01M02J02E00M00W02'.repeat(10))
   await choose('line')
   assert.equal(await uploadUI(),'C02T02G35J01H35W02'.repeat(8))
   await choose('lights')
   assert.equal(await uploadUI(),'Q04E01N00W02Q05N04')
   await p.click('#test')
   await p.waitForTimeout(850)
   assert.match(await p.innerText('#status'),/acabada/)
   assert.deepEqual(errors,[])
   for(const version of [1,2]){
     await p.evaluate(v=>{
       localStorage.clear()
       localStorage.setItem('blaibot'+v,'<xml><block type="go"><next><block type="F"><value name="POWER"><shadow type="'+(v===1?'math_number':'num_POWER')+'"><field name="NUM">42</field></shadow></value><next><block type="S"/></next></block></next></block></xml>')
     },version)
     await p.reload()
     assert.equal(await uploadUI(),'F42S00')
   }
   await p.evaluate(()=>localStorage.clear())
   assert.deepEqual(errors,[])
   console.log('Chromium OK',width)
 }
} finally {await browser.close()}

}
const block=(type,fields={},next)=>({type,getNextBlock:()=>next,getInputTargetBlock:k=>fields[k]})
const number=(n,key="POWER")=>({type:"num_"+key,getFieldValue:()=>n})
const workspace=b=>({getTopBlocks:()=>[block('go',{},b)]})
const walk=block('F',{POWER:number(35)},block('control_wait',{DURATION:number(1,"DURATION")},block('S')))
assert.equal(compile(workspace(walk)),'F35W10S00')
const seq=block('control_repeat',{TIMES:number(2,"TIMES"),SUBSTACK:block('control_if',{CONDITION:block('near'),SUBSTACK:walk})})
const mapped=[]
const parts=[]
assert.equal(compile(workspace(seq),mapped,parts),'I03F35W10S00'.repeat(2))
assert.deepEqual(mapped.map(b=>b.type),['near','F','control_wait','S','near','F','control_wait','S'])
assert.deepEqual(parts.map(p=>p.loops[0].cycle),[1,1,1,1,2,2,2,2])
const nestedParts=[]
const nestedLoop=block('control_repeat',{TIMES:number(2,'TIMES'),SUBSTACK:seq})
compile(workspace(nestedLoop),[],nestedParts)
assert.deepEqual(nestedParts[8].loops,[{cycle:2,total:2},{cycle:1,total:2}])
assert.throws(()=>compile(workspace(block('unknown'))))
assert.throws(()=>compile(workspace(block('B',{POWER:number(61)}))))
assert.throws(()=>compile(workspace(block('control_repeat',{TIMES:number(11,"TIMES"),SUBSTACK:seq}))))
for(const [key,min,max] of [['POWER',1,60],['TIMES',1,10],['CM',2,99],['DURATION',.1,9.9]]){
  for(const n of [min,max])assert.equal(validNumber(key,n),n)
  for(const n of [min-1,max+1,min+.05,'','-1','1e1','0x2','abc','1,2,3'])assert.equal(validNumber(key,n),null)
}
assert.throws(()=>compile(workspace(block('control_wait',{DURATION:number(0,'DURATION')}))))
assert.throws(()=>compile(workspace(block('control_repeat',{TIMES:number(11,'TIMES'),SUBSTACK:walk}))))
for(const [key,[min,max]] of Object.entries(limits)){
 assert.equal(validNumber(key,min),min)
 assert.equal(validNumber(key,max),max)
 for(const raw of [min-1,max+1,min+.05,'','NaN','1e1'])assert.equal(validNumber(key,raw),null)
}
const js=transformSync(readFileSync('firmware/main.ts','utf8'),{loader:'ts'}).code
// Feed the exact bytes from a generated image back into the firmware at boot.
const image=readFileSync('web/BlaiBot.hex')
const slot='BLAIBOT42['+'.'.repeat(297)+']END42'
assert.ok(js.includes(slot))
async function installed(code){
 const memory=MemoryMap.fromHex(await programHex(image,code))
 const data=Buffer.from(memory.slicePad(0,512*1024))
 const offset=data.indexOf('BLAIBOT42[')
 assert.ok(offset>0)
 return js.replace(slot,data.subarray(offset,offset+slot.length).toString('ascii'))
}
const heartImage=await installed('E01'),walkImage=await installed('F35W10S00')
for(const version of [1,2]){
 let bits=0,old=false,clock=0,commands=[],buttons={},onLine,onClose,line,echo=0,bad=false,cancel=false
 let onUsb,cableLine,cableOut
 const tx=new EventTarget()
 tx.properties={indicate:true}
 tx.startNotifications=async()=>{}
 const pixels=new Set(),tones=[],rgb=[]
 let calibrations=0,playing=false,watchdog
 const ctx={
   light:{sendWS2812Buffer:(buf,pin)=>rgb.push([pin,...buf])},pins:{i2cReadBuffer:()=>[0,0],setAudioPinEnabled(){},createBuffer:n=>new Uint8Array(n),i2cWriteBuffer:(addr,b)=>{commands.push([...b]);return 0},i2cReadNumber:()=>commands.at(-1)[1]===21?version:bits,
     setPull(){},digitalWritePin(){},pulseIn:()=>echo},
   Button:{A:1,B:2},DigitalPin:{P15:15},PinPullMode:{},PulseValue:{},NumberFormat:{},
   led:{plot:(x,y)=>pixels.add(x+5*y),unplot:(x,y)=>pixels.delete(x+5*y)},control:{waitMicros(){}},
   Gesture:{},Dimension:{},Rotation:{},
   music:{ringTone(n){tones.push(n);playing=true},setVolume(){},setBuiltInSpeakerEnabled(){},stopAllSounds(){playing=false}},
   input:{onGesture(){},calibrateCompass(){calibrations++},compassHeading:()=>90,logoIsPressed:()=>true,isGesture:()=>true,
     soundLevel:()=>140,temperature:()=>25,rotation:()=>-24,lightLevel:()=>160,acceleration:()=>1010,runningTime:()=>clock,buttonIsPressed:()=>cancel&&clock>=100,onButtonPressed:(id,fn)=>buttons[id]=fn},
   basic:{forever:fn=>watchdog=fn,pause:ms=>clock+=ms},
   serial:{setRxBufferSize(n){assert.ok(n>=64)},onDataReceived(d,fn){assert.equal(d,'\n');onUsb=fn},
     readUntil:()=>cableLine,writeString(s){cableOut=s}},
   bluetooth:{startUartService(){},onBluetoothDisconnected:fn=>onClose=fn,onUartDataReceived:(d,fn)=>onLine=fn,
     uartReadUntil:()=>line,uartWriteString(s){
       tx.value=new TextEncoder().encode(bad&&s.startsWith('+')?'ERR\n':s)
       tx.dispatchEvent(new Event('characteristicvaluechanged'))
     }}
 }
 for(const [firmware,attached] of [[heartImage,false],[walkImage,false],[walkImage,true]]){
   const card={...ctx,pins:{...ctx.pins,i2cWriteBuffer:(addr,b)=>{
     ctx.pins.i2cWriteBuffer(addr,b)
     return attached?0:-1
   }}}
   const idle=version===1?[153,9,3,0,0,0,136]:[255,249,16,4,2,0,0,0]
   vm.runInNewContext(firmware,card)
   assert.equal(vm.runInNewContext('program',card),firmware===heartImage?'E01':'F35W10S00')
   const probe=[153,21,1,0,0,0,136]
   assert.deepEqual(commands,attached?[probe,idle]:[probe,probe,probe])
   assert.deepEqual([...pixels],[12])
   commands=[]
   buttons[1]()
   if(firmware===heartImage){
     assert.equal(pixels.size,16)
     assert.equal(commands.length,0)
   }else if(!attached){
     assert.deepEqual(commands,[])
     assert.equal(pixels.size,9)
   }else{
     assert.ok(clock>=1000)
     assert.notDeepEqual(commands[0],idle)
     assert.deepEqual(commands.at(-1),idle)
   }
   commands=[]
   clock=0
   pixels.clear()
 }
 {
   const bare={...ctx,pins:{...ctx.pins,i2cWriteBuffer:(addr,b)=>{
     commands.push([...b])
     return -1
   }}}
   vm.runInNewContext(await installed(logoCode),bare)
   let reads=0
   bare.input={...ctx.input,logoIsPressed:()=>++reads%2===0}
   buttons[1]()
   assert.equal(reads,6)
   assert.equal(pixels.size,16)
   assert.equal(commands.length,3)
   commands=[]
   pixels.clear()
   const native={...bare,input:ctx.input}
   vm.runInNewContext(await installed('E01W05V30N02E02P00'),native)
   assert.equal(commands.length,3)
   commands=[]
   const ask=s=>{cableLine=s;cableOut='';onUsb();return cableOut.trim()}
   const state=s=>vm.runInNewContext(s,native)
   assert.equal(ask('B?0123abcd'),'B43:0123abcd:0')
   for(const op of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'){
     assert.equal(!needsRobot(op+'00'),state('onBoard("'+op+'")'))
   }
   buttons[1]()
   assert.ok(pixels.has(0)&&pixels.size===8)
   assert.deepEqual(tones.splice(0),[330])
   assert.equal(playing,false)
   for(const cmd of ['F35','M01','X00','u60','Y04','D20T01E02','q01T01F20']){
     assert.equal(ask('BEGIN3'),'BEGIN3')
     assert.equal(ask('+'+cmd),'+'+cmd)
     assert.equal(ask('END'+cmd.length),'ROBOT')
     assert.equal(state('program'),'E01W05V30N02E02P00')
     assert.equal(state('receiving'),false)
   }
   for(const cmd of ['F35','u60','X00','M01','Y02','D20','C01','i02','r02']){
     assert.equal(ask('LIVE4'),'READY4M')
     assert.equal(ask(':00'+cmd),'ROBOT')
     assert.equal(state('running'),false)
   }
   assert.equal(ask('BEGIN3'),'BEGIN3')
   assert.equal(ask('+q01T01E01'),'+q01T01E01')
   assert.equal(ask('END9'),'END9')
   buttons[1]()
   assert.equal(pixels.size,16)
   assert.equal(ask('LIVE4P'),'READY4PM')
   assert.equal(ask('RESUME4'),'PLAY')
   assert.equal(ask(':00c20'),'=00:1:25')
   assert.equal(ask(':01E02'),'=01')
   assert.equal(ask(':02W05'),'@02')
   assert.equal(ask('PAUSE4'),'HELD:02:500')
   assert.equal(ask('RESUME4'),'PLAY')
   assert.equal(ask('HALT:abcdef12'),'LOCAL:abcdef12')
   assert.equal(state('running'),false)
   assert.deepEqual(commands,[])
   assert.deepEqual(rgb,[])
   assert.equal(state('program'),'q01T01E01')
   const slow={...ctx,pins:{...ctx.pins,i2cWriteBuffer:(addr,b)=>{
     commands.push([...b])
     return commands.length===1?-1:0
   }}}
   vm.runInNewContext(js,slow)
   assert.deepEqual(commands[0],commands[1])
   assert.equal(commands.length,3)
   assert.equal(ask('B?0123abcd'),'B43:0123abcd:'+version)
   commands=[]
   clock=0
   pixels.clear()
 }
 console.log('HEX, micro:bit sola amb A i en directe, sensors, tall de motors i Cutebot lent OK',version)
 vm.runInNewContext(js,ctx)
 const rx={properties:{writeWithoutResponse:true},async writeValueWithoutResponse(bytes){
   assert.ok(bytes.length<=20)
   line=new TextDecoder().decode(bytes).trimEnd()
   if(old){ctx.bluetooth.uartWriteString('ERR\n');return}
   onLine()
 }}
 const gatt={connected:false,disconnect(){this.connected=false;onClose()},async connect(){
   this.connected=true
   return {async getPrimaryService(id){assert.equal(id,service);return {async getCharacteristics(){return [rx,tx]}}}}
 }}
 const device=Object.assign(new EventTarget(),{gatt})
 const ble={async requestDevice(){return device}}
 await upload(compile(workspace(walk)),ble)
 assert.equal(gatt.connected,false)
 commands=[]
 buttons[1]()
 assert.ok(clock>=1000&&clock<1050)
 assert.deepEqual(commands[0],version===1?[153,1,1,1,35,0,136]:[255,249,16,4,2,35,35,0])
 assert.deepEqual(commands.at(-1),version===1?[153,9,3,0,0,0,136]:[255,249,16,4,2,0,0,0])
 await upload(compile(workspace(seq)),ble)
 clock=0
 buttons[1]()
 assert.ok(clock<100)
 echo=500
 buttons[1]()
 assert.ok(clock>=2000)
 bad=true
 await assert.rejects(upload('S00',ble))
 assert.equal(vm.runInNewContext('program',ctx),compile(workspace(seq)))
 clock=0;cancel=true
 buttons[1]()
 assert.ok(clock>=100&&clock<150)
 cancel=false
 bad=false
 for(const invalid of ['','A00','F00','B61','G99','S01','W00','W99W99W99','M08','M28','M37','C00T01S00','C05T01S00','D01T01S00','D20','C01S00','T01S00','I00','J02S00','J01D20T01S00','W1x','F35'.repeat(100)]){
   assert.equal(ctx.valid(invalid),false,invalid)
 }
 assert.ok(ctx.valid('G01H60W01D99T01M27W99S00'))
 const demo='D25T03M01S00J08M02C01T02G35J01H35W10S00'
 await upload(demo,ble)
 commands=[]
 echo=500
 buttons[1]()
 const red=version===1?[153,15,3,255,0,0,136]:[255,249,32,4,2,255,0,0]
 assert.deepEqual(commands[0],red)
 assert.equal(commands.length,3)
 for(let ch=1;ch<=4;ch++){
   await upload('C0'+ch+'T01M14M20',ble)
   bits=1<<(ch-1)
   commands=[]
   buttons[1]()
   assert.deepEqual(commands[0],version===1?[153,18,0,0,0,0,136]:[255,249,96,1,0])
   assert.deepEqual(commands[1],version===1?[153,15,2,0,0,255,136]:[255,249,32,4,0,0,0,255])
   assert.deepEqual(commands[2],version===1?[153,15,1,0,0,0,136]:[255,249,32,4,1,0,0,0])
 }
 await upload(demo,ble)
 for(bits of [0,1]){
   commands=[]
   echo=0
   buttons[1]()
   assert.deepEqual(commands[0],version===1?[153,15,3,0,255,0,136]:[255,249,32,4,2,0,255,0])
   assert.deepEqual(commands[2],version===1?[153,1,1,1,bits?17:35,0,136]:[255,249,16,4,2,bits?17:35,bits?35:17,0])
 }
 await upload('Y11Y24',ble)
 buttons[1]()
 assert.deepEqual(rgb.at(-1),[15,0,32,0,0,0,32])
 assert.equal(ctx.valid('Y28'),false)
 // All new palette entries must compile into streams accepted by both boards.
 for(const [type,[tier,op,label,key,initial]] of Object.entries(specs)){
   const inputs=typeof key==='string'?{[key]:number(initial,key)}:{}
   if(type==='pixel')inputs.Y=number(3,'Y')
   const obj={...block(type,inputs),getFieldValue:()=>String(Array.isArray(key)?key.length-1:0)}
   const cmd=isSensor(op)?block('control_if',{CONDITION:obj,SUBSTACK:block('S')}):obj
   const str=compile(workspace(cmd))
   assert.ok(ctx.valid(str),type+' '+str)
 }
 for(const invalid of ['N08','P45','P05','V00','E06','Q08','a00T01S00','r31T01S00','d91T01S00','f21T01S00','q07T01S00','u91','h16T01S00','N00'.repeat(2)+'W99W99W90']){
   assert.equal(ctx.valid(invalid),false,invalid)
 }
 for(const type of ['effect','signal']){
   const code=compile(workspace({...block(type),getFieldValue:()=>'0'}))
   assert.ok(ctx.valid(code))
   await upload(code,ble)
   buttons[1]()
 }
 assert.deepEqual(tones.slice(-4),[262,392,330,523])
 tones.length=0
 await upload('a45T03E01M02J02E00M00W02',ble)
 buttons[1]()
 assert.deepEqual(tones,[])
 assert.deepEqual(commands.at(-2),version===1?[153,15,3,0,255,0,136]:[255,249,32,4,2,0,255,0])
 assert.equal(pixels.size,16)
 ctx.input.soundLevel=()=>0
 buttons[1]()
 assert.equal(pixels.size,0)
 await upload('a45U01P34',ble)
 buttons[1]()
 assert.ok(pixels.has(23))
 await upload('g01T01E01',ble)
 commands=[]
 buttons[1]()
 assert.equal(calibrations,1)
 assert.equal(commands.length,1)
 buttons[1]()
 assert.equal(pixels.size,16)
 for(const [op,n] of [['b',50],['c',25],['d',24],['e',24],['f',10],['q',1],['q',3]])assert.equal(ctx.sense(op,n),true,op)
 bits=9
 assert.ok(ctx.sense('h',9))
 assert.ok(!ctx.sense('h',6))
 bits=150
 for(const op of 'mnop')assert.ok(ctx.sense(op,55))
 assert.ok(ctx.sense('i',12)&&ctx.sense('j',12))
 assert.ok(ctx.sense('r',1))
 const read=ctx.pins.i2cReadNumber
 for(const op of 'kl'){
   const sample=[0,0,5,148,0,0,5,148,0,1]
   ctx.pins.i2cReadNumber=()=>version===1?sample.shift():-360
   assert.ok(ctx.sense(op,36))
 }
 ctx.pins.i2cReadNumber=read
 await upload('X00u45x90',ble)
 commands=[]
 buttons[1]()
 assert.deepEqual(commands[0],version===1?[153,10,1,0,0,0,136]:[255,249,80,1,0])
 assert.deepEqual(commands[2],version===1?[153,13,1,90,0,0,136]:[255,249,64,2,1,90])
 assert.deepEqual(commands[3],version===1?[153,13,4,180,0,0,136]:[255,249,64,2,4,180])
 const normalWrite=ctx.pins.i2cWriteBuffer
 ctx.pins.i2cWriteBuffer=(addr,b)=>{normalWrite(addr,b);return -1}
 await upload('F25W50',ble)
 clock=0
 commands=[]
 buttons[1]()
 assert.ok(clock<50)
 assert.deepEqual(commands.at(-1),version===1?[153,9,3,0,0,0,136]:[255,249,16,4,2,0,0,0])
 ctx.pins.i2cWriteBuffer=normalWrite
 clock=0;cancel=true
 await upload('F25N07W50',ble)
 buttons[1]()
 assert.ok(clock<160)
 assert.equal(playing,false)
 cancel=false
 commands=[]
 vm.runInNewContext('running=true;cancelRun=false;started=0',ctx)
 clock=30001
 watchdog()
 assert.equal(commands.length,1)
 assert.equal(vm.runInNewContext('cancelRun',ctx),true)
 vm.runInNewContext('running=true',ctx)
 await assert.rejects(upload('S00',ble),/en marxa/)
 vm.runInNewContext('running=false',ctx)
 old=true
 await assert.rejects(upload('S00',ble),/Receptor antic.*USB/)
 assert.equal(gatt.connected,false)
 await assert.rejects(stream('S00',ble,new AbortController().signal,()=>{}),/receptor v4/)
 old=false
 const before=vm.runInNewContext('program',ctx)
 const get=name=>vm.runInNewContext(name,ctx)
 const stopped=version===1?[153,9,3,0,0,0,136]:[255,249,16,4,2,0,0,0]
 const sendLine=s=>{line=s;onLine()}
 const usbLine=s=>{cableLine=s;cableOut='';onUsb();return cableOut.trim()}
 const liveState=()=>get('live')
 const begin=()=>{sendLine('LIVE4');assert.ok(liveState());assert.ok(get('running'))}
 const checkStop=()=>{
   assert.ok(!liveState())
   assert.ok(!get('running'))
   assert.equal(playing,false)
   assert.deepEqual(commands.at(-1),stopped)
   assert.equal(get('program'),before)
 }
 vm.runInNewContext('busError=false;compassReady=false',ctx)
 assert.equal(usbLine('B?0123abcd'),'B43:0123abcd:'+version)
 sendLine('B?12345678')
 assert.equal(new TextDecoder().decode(tx.value),'B43:12345678:'+version+'\n')
 assert.equal(get('program'),before)
 assert.equal(usbLine('BEGIN3'),'BEGIN3')
 assert.equal(usbLine('+F25W99'),'+F25W99')
 sendLine('END6')
 assert.equal(new TextDecoder().decode(tx.value),'BUSY\n')
 assert.equal(get('program'),before)
 onClose()
 assert.equal(get('receiving'),true)
 clock+=6001
 watchdog()
 assert.equal(get('receiving'),false)
 assert.equal(usbLine('END6'),'ERR')
 assert.equal(get('program'),before)
 assert.equal(usbLine('BEGIN3'),'BEGIN3')
 assert.equal(usbLine('+F25W99'),'+F25W99')
 assert.equal(usbLine('END6'),'END6')
 assert.equal(get('program'),'F25W99')
 // Deliver the stop while button A is in the middle of its wait.
 const delay=ctx.basic.pause
 clock=0
 let halted=false
 ctx.basic.pause=ms=>{
   delay(ms)
   if(clock>=120&&!halted){
     assert.notDeepEqual(commands.at(-1),stopped)
     assert.equal(usbLine('HALT:abcdef12'),'HALTED:abcdef12')
     assert.deepEqual(commands.at(-1),stopped)
     halted=true
   }
 }
 buttons[1]()
 ctx.basic.pause=delay
 assert.ok(halted&&clock<180)
 assert.equal(get('running'),false)
 assert.equal(get('program'),'F25W99')
 assert.equal(usbLine('LIVE4P'),'READY4P')
 assert.equal(usbLine('RESUME4'),'PLAY')
 assert.equal(usbLine(':00F25'),'=00')
 assert.equal(usbLine(':01W99'),'@01')
 assert.equal(usbLine('PAUSE4'),'HELD:01:9900')
 assert.deepEqual(commands.at(-1),stopped)
 assert.equal(usbLine('RESUME4'),'PLAY')
 onClose()
 assert.ok(liveState())
 clock+=800
 sendLine('!')
 assert.equal(new TextDecoder().decode(tx.value),'BUSY\n')
 clock+=210
 watchdog()
 assert.equal(cableOut,'TIMEOUT\n')
 assert.deepEqual(commands.at(-1),stopped)
 assert.ok(!liveState())
 await upload(before,ble)
 begin()
 assert.equal(usbLine(':00F30'),'BUSY')
 assert.equal(get('lastIndex'),-1)
 assert.equal(usbLine('HALT:11335577'),'HALTED:11335577')
 checkStop()
 console.log('USB · propietari, interrupció de la càrrega, aturada durant A i pèrdua del cable OK',version)
 await assert.rejects(stream('F35W01g00T01E02',ble,new AbortController().signal,()=>{}),/calibrar/)
 assert.equal(liveState(),false)
 for(const invalid of [':00F61',':00F00',':00D01',':00J01',':00T01',':00U01',':00I01',':00q07',':xxF01',':99S00',':00W00',':00g02',':00F35X','DONE4','BEGIN3']){
   begin()
   sendLine(invalid)
   checkStop()
 }
 begin()
 sendLine(':00F35')
 assert.deepEqual(commands.at(-1),stopped) // motion is armed, not started
 sendLine(':01W99')
 assert.ok(get('liveUntil')>clock)
 clock+=1001
 watchdog()
 checkStop()
 begin()
 sendLine(':00F60')
 sendLine(':01W50')
 buttons[2]()
 checkStop()
 begin()
 sendLine(':00F60')
 sendLine(':01N00')
 assert.ok(playing)
 onClose()
 checkStop()
 begin()
 sendLine(':00W50')
 sendLine(':01F35')
 checkStop()
 begin()
 sendLine(':00F31')
 sendLine(':00F31')
 checkStop()
 begin()
 clock+=30010
 sendLine('!')
 checkStop()
 begin()
 sendLine(':00S00')
 const writeFailed=ctx.pins.i2cWriteBuffer
 ctx.pins.i2cWriteBuffer=(addr,b)=>{writeFailed(addr,b);return -1}
 sendLine(':01F31')
 sendLine(':02W05')
 checkStop()
 ctx.pins.i2cWriteBuffer=writeFailed
 const response=()=>new TextDecoder().decode(tx.value).trim()
 const openPaused=()=>{
   sendLine('LIVE4P')
   assert.equal(response(),'READY4P')
   assert.ok(get('held'))
   assert.deepEqual(commands.at(-1),stopped)
 }
 const keepAlive=ms=>{
   const active=get('activeTime(input.runningTime())')
   while(ms>0){
     clock+=500
     sendLine('!')
     assert.equal(response(),'~'+active+':25')
     ms-=500
   }
 }
 // The child can take as long as needed to read while the link stays alive.
 openPaused()
 keepAlive(41000)
 sendLine('RESUME4')
 assert.equal(response(),'PLAY')
 sendLine(':00F35')
 sendLine(':01W10')
 assert.equal(response(),'@01')
 const moving=commands.at(-1)
 assert.notDeepEqual(moving,stopped)
 clock+=300
 sendLine('!')
 assert.equal(response(),'~300:25:01:700')
 sendLine('PAUSE4')
 assert.equal(response(),'HELD:01:700')
 assert.deepEqual(commands.at(-1),stopped)
 keepAlive(35000)
 sendLine('RESUME4')
 assert.equal(get('liveUntil'),clock+700)
 assert.deepEqual(commands.at(-1),moving)
 clock+=499
 sendLine('!')
 assert.equal(response(),'~799:25:01:201')
 sendLine('PAUSE4')
 assert.equal(response(),'HELD:01:201')
 keepAlive(1500)
 sendLine('RESUME4')
 clock+=200
 watchdog()
 assert.deepEqual(commands.at(-1),moving)
 watchdog()
 assert.equal(response(),'=01')
 assert.deepEqual(commands.at(-1),stopped)
 sendLine(':02N02')
 assert.ok(playing)
 clock+=85
 sendLine('PAUSE4')
 assert.equal(response(),'HELD:02:115')
 assert.ok(!playing)
 keepAlive(2000)
 sendLine('RESUME4')
 assert.ok(playing)
 assert.equal(tones.at(-1),330)
 clock+=115
 sendLine('PAUSE4')
 assert.equal(response(),'HELD')
 assert.equal(get('remaining'),0)
 assert.ok(!playing)
 sendLine('DONE4')
 assert.equal(response(),'DONE')
 checkStop()
 for(const action of [()=>buttons[2](),onClose,()=>sendLine('STOP4'),()=>{clock+=1001;watchdog()},
   ()=>sendLine('PAUSE4'),()=>sendLine('DONE4'),()=>sendLine(':01F55')]){
   openPaused()
   sendLine('RESUME4')
   sendLine(':00N01')
   sendLine('PAUSE4')
   action()
   checkStop()
   assert.equal(get('remaining'),0)
   sendLine('RESUME4')
   assert.equal(response(),'ERR')
   checkStop()
 }
 openPaused()
 sendLine(':00F35')
 checkStop()
 openPaused()
 sendLine('RESUME4')
 sendLine('RESUME4')
 checkStop()
 openPaused()
 keepAlive(30500)
 sendLine('RESUME4')
 for(let i=0;i<60;i++){clock+=500;sendLine('!')}
 assert.equal(response(),'TIMEOUT')
 checkStop()
 sendLine('LIVE4PC')
 assert.equal(response(),'COMPASS')
 checkStop()
 openPaused()
 sendLine('RESUME4')
 sendLine(':00W01')
 ctx.input.soundLevel=()=>160
 watchdog()
 clock+=100
 watchdog()
 sendLine('PAUSE4')
 ctx.input.soundLevel=()=>255
 watchdog()
 ctx.input.soundLevel=()=>0
 sendLine('RESUME4')
 sendLine(':01a45')
 assert.equal(response(),'=01:1:627')
 sendLine('DONE4')
 checkStop()
 const ticker=setInterval(()=>{if(liveState())watchdog()},6)
 try{
   const events=[]
   const runStream=async code=>{events.length=0;await stream(code,ble,new AbortController().signal,e=>events.push(e));checkStop()}
   echo=500
   await runStream(demo)
   assert.deepEqual(events.filter(e=>e.type==='ack').map(e=>e.index),[0,2,3])
   assert.equal(events.find(e=>e.op==='D').value,88)
   assert.equal(events.find(e=>e.op==='D').result,true)
   assert.match(readingText('D',25,events.find(e=>e.op==='D').value),/8.8 cm/)
   echo=0
   bits=1
   await runStream(demo)
   assert.deepEqual(events.filter(e=>e.type==='ack').map(e=>e.index),[0,5,6,8,11,12])
   assert.equal(events.find(e=>e.op==='D').value,-1)
   assert.ok(events.some(e=>e.type==='pulse'&&e.temperature===25))
   assert.ok(events.some(e=>e.type==='during'&&e.op==='W'))
   assert.equal(events.at(-1).type,'done')
   bits=0
   await runStream(demo)
   assert.ok(events.some(e=>e.op==='H'))
   await runStream('I01E01E04')
   assert.deepEqual(events.filter(e=>e.type==='ack').map(e=>e.index),[0,2])
   await runStream('b40U01Q03')
   assert.ok(!events.some(e=>e.op==='Q'))
   await runStream('b85U01Q03')
   assert.ok(events.some(e=>e.op==='Q'))
   await runStream('F35N00W02S00')
   assert.deepEqual(events.filter(e=>e.type==='during').map(e=>e.op),['N','W'])
   // Real stream code, real receiver code, simulated time and radio.
   const steps=async (code,controls,onEvent)=>{
     events.length=0
     await stream(code,ble,new AbortController().signal,e=>{
       events.push(e)
       onEvent(e)
     },0,controls)
     assert.ok(!controls.step&&!controls.pause&&!controls.resume)
     checkStop()
   }
   const positions=()=>events.filter(e=>e.type==='paused').map(e=>e.index)
   const acked=()=>events.filter(e=>e.type==='ack').map(e=>e.index)
   const controls={manual:true,parts:[]}
   const repeatEffect=block('control_repeat',{TIMES:number(2,'TIMES'),SUBSTACK:{...block('effect'),getFieldValue:()=>'0'}})
   const expanded=compile(workspace(repeatEffect),[],controls.parts)
   await steps(expanded,controls,e=>{
     if(e.type==='paused'){controls.step();controls.step();controls.resume()}
   })
   assert.deepEqual(positions(),[0,7])
   assert.deepEqual(acked(),Array.from({length:14},(_,i)=>i))
   controls.parts=[]
   for(const [cm,expected] of [[0,[0,5,6,10,11,12]],[500,[0,2,3]]]){
     echo=cm
     await steps(demo,controls,e=>{if(e.type==='paused')controls.step()})
     assert.deepEqual(positions(),expected)
     assert.deepEqual(acked(),expected)
   }
   controls.manual=false
   let interrupted=false
   await steps('F35W10S00',controls,e=>{
     if(e.type==='during'&&!interrupted){
       interrupted=true
       clock+=250
       controls.pause()
       controls.pause()
     }
     if(e.type==='paused'){
       assert.deepEqual(commands.at(-1),stopped)
       if(e.remaining){
         assert.equal(e.remaining,750)
         controls.step()
       }else controls.resume()
     }
   })
   assert.deepEqual(positions(),[1,2])
   assert.deepEqual(acked(),[0,1,2])
   assert.deepEqual(events.filter(e=>e.type==='during').map(e=>e.duration),[1000,750])
   const timerEvents=[]
   await stream('W08',ble,new AbortController().signal,e=>timerEvents.push(e),0,{manual:false})
   assert.ok(timerEvents.some(e=>e.type==='pulse'&&e.index===0&&e.remaining>0&&e.remaining<800))
   checkStop()
   await steps('W01S00',controls,e=>{
     if(e.type==='during'){clock+=100;controls.pause()}
     if(e.type==='paused')controls.resume()
   })
   assert.deepEqual(positions(),[1])
   assert.deepEqual(acked(),[0,1])
   for(const physical of [true,false]){
     const stop=new AbortController()
     await assert.rejects(stream('F35W10',ble,stop.signal,e=>{
       if(e.type==='paused')physical?buttons[2]():stop.abort()
     },0,{manual:true}),/aturada/)
     checkStop()
   }
   const abort=new AbortController()
   await assert.rejects(stream('F35W99',ble,abort.signal,e=>{if(e.type==='during')abort.abort()}),/aturada/)
   checkStop()
   await assert.rejects(stream('F35W99',ble,new AbortController().signal,e=>{if(e.type==='during')setTimeout(()=>buttons[2](),30)}),/aturada/)
   checkStop()
   await assert.rejects(stream('F35W99',ble,new AbortController().signal,e=>{
     if(e.type==='during')setTimeout(()=>{gatt.disconnect();device.dispatchEvent(new Event('gattserverdisconnected'))},30)
   }),/contacte/)
   checkStop()
   // Exercise the new controller against the unmodified MakeCode receiver.
   let selections=0
   const radio=new BoardLink(()=>({async requestDevice(){selections++;return device}}))
   await radio.connect()
   assert.equal(get('live'),false)
   await upload(before,radio)
   const auto=get('program')
   assert.equal(auto,before)
   for(const [op,left,right] of [['F',30,30],['B',-30,-30],['L',-30,30],['R',30,-30],['G',15,30],['H',30,15]]){
     const press=new AbortController()
     const log=[]
     await drive(radio,op,30,press.signal,event=>{
       log.push(event.type)
       if(event.type==='during'){
         assert.equal(event.duration,200)
         if(version===2)assert.deepEqual(commands.at(-1),[255,249,16,4,2,Math.abs(left),Math.abs(right),(left<0?1:0)+(right<0?2:0)])
         else assert.deepEqual(commands.slice(-2),[left,right].map((n,i)=>[153,1,i+1,n>0?1:0,Math.abs(n),0,136]))
         if(event.index===2)press.abort()
       }
     })
     assert.equal(log.at(-1),'released')
     checkStop()
     assert.ok(radio.connected)
   }
   echo=500
   const sonar=[]
   for(const op of ['on','off','horn','scan']){
     await drive(radio,op,30,new AbortController().signal,event=>{if(event.op==='D')sonar.push(event.value)})
     checkStop()
   }
   assert.deepEqual(sonar,[88])
   assert.equal(get('program'),auto)
   assert.equal(selections,1)
   await assert.rejects(drive(radio,'F',30,new AbortController().signal,event=>{
     if(event.type==='during')buttons[2]()
   }),/aturada/)
   checkStop()
   assert.ok(!radio.connected)
   await assert.rejects(drive(radio,'F',30,new AbortController().signal,()=>{}),/connectar/)
   assert.equal(selections,1)
   assert.equal(get('program'),auto)
   console.log('Comandament, sis direccions, aturades i programa A intacte OK',version)
 }finally{clearInterval(ticker)}
 console.log('Firmware autònom i en directe OK',version)
}
