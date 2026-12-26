import {isSensor,specs,needsRobot,missingRobot} from './core.mjs'
import {linkFor} from './ble.mjs'
import {operand,checkProgram,upgrade} from './program.mjs'
const sensors=new Set(['D','C','I'])
const decoders={D:v=>v<0?'Sense eco':v/10+' cm',I:v=>decoders.D(v),C:bits,h:bits,
  a:v=>v/10+' %',b:v=>v/10+' %',c:v=>v+' °C',d:v=>v+'°',e:v=>v+'°',f:v=>v+' mg',g:v=>v+'°',
  i:v=>v+' cm/s',j:v=>v+' cm/s',k:v=>v+'°',l:v=>v+'°',
  q:v=>v?'Actiu':'Inactiu',r:v=>String(v)}
function bits(value){return [1,2,4,8].map(n=>value&n?'●':'○').join(' ')}
export function readingText(op,n,value){
  const label={D:'Sonar',I:'Sonar',C:'Línia',a:'So',b:'Llum',c:'Placa',d:'Capcineig',e:'Inclinació',f:'Acceleració',g:'Rumb',h:'Línia',i:'Roda esquerra',j:'Roda dreta',k:'Gir esquerre',l:'Gir dret',m:'Gris 1',n:'Gris 2',o:'Gris 3',p:'Gris 4',q:specs.touch[3][n],r:'Desviació'}[op]
  return label+' · '+(decoders[op]||decoders.a)(value).replace('.',',')
}
export const motion={F:'Endavant',B:'Enrere',L:'Esquerra',R:'Dreta',G:'Corba esquerra',H:'Corba dreta',S:'Aturat'}
const errors={
  ROBOT:missingRobot,
  BUSY:'El robot està ocupat. Prem B i comprova les altres connexions.',
  I2C:'La placa indica un error de connexió amb el robot. Apaga’l i revisa el muntatge.',
  TIMEOUT:'La placa ha tallat l’execució per temps o pèrdua de comunicació.',
  COMPASS:'Cal calibrar la brúixola abans. Envia primer el programa en mode autònom i prem A per calibrar-la.',
  ERR:'La placa ha rebutjat una ordre.',
  STOPPED:'La placa ha confirmat l’aturada.'
}
const old='Instal·la el receptor v4.4 des d’«El meu robot» amb el cable USB per seguir els blocs en directe.'
const lost='S’ha perdut el contacte amb la placa. Prem B i comprova els motors.'
const unexpected='Resposta inesperada de la placa.'
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

// Commands and heartbeats share a serialized writer. Only a board confirmation
// can advance the program or enable the child's controls after a pause.
export async function stream(code,bluetooth,signal,notify,pace=0,controls,remote=false){
  const {loop,extended,orders}=checkProgram(code)
  const mode=loop>=0?'5R':extended?'5':'4'
  const idWidth=extended?3:2
  const session=linkFor(bluetooth)
  // A direction key must never open the chooser, reconnect or auto-retry.
  if(remote&&!session.connected)throw Error('Torna a connectar el comandament.')
  const link=await session.connect({signal})
  if(link.halting||link.cancelUpload)throw Error('Espera que acabi l’operació en curs.')
  let unlisten
  let buffer='',waiter,heartbeat,ready=false,finished=false,fault,closing=false
  let lastReply=0,tail=Promise.resolve(),replies=0
  let interactive=!!controls,manual=!!controls?.manual,held=false,pausing=false,playing=false
  let choice,wakeDelay,pauseTimer
  let ending=false,confirmStop,refused=false
  const released=Error('Has demanat l’aturada. Comprova el robot.')
  const cancelled=()=>signal.aborted&&(!remote||ready&&!ending)
  const inbox=[]
  const send=(line,count=1)=>{
    const task=tail.then(()=>{
      if((closing||cancelled()||fault)&&line!=='STOP4')throw released
      if(!link.connected||session.link!==link)throw Error(lost)
      if(line!=='!')replies+=count
      return link.write(line)
    })
    tail=task.catch(()=>{})
    return task
  }
  function fail(error){
    if(finished||fault)return
    fault=error
    waiter?.reject(error)
    choice?.reject(error)
    wakeDelay?.()
  }
  const abort=()=>{if(cancelled())fail(released)}
  const disconnect=()=>fail(Error(lost))
  function receive(fragment){
    buffer+=fragment
    while(buffer.includes('\n')){
      const cut=buffer.indexOf('\n')
      const line=buffer.slice(0,cut)
      buffer=buffer.slice(cut+1)
      if(confirmStop&&line==='STOPPED'){confirmStop();continue}
      if(fault||finished)continue
      if(line==='STOPPED'){
        fail(Error(errors.STOPPED))
        finished=true
        return
      }
      const beat=/^~(\d{1,6}):(-?\d{1,3})(?::(\d{2,3}):(\d{1,4}))?$/.exec(line)
      if(beat&&ready&&(!beat[3]||beat[3].length===idWidth)){
        lastReply=Date.now()
        const pulse={type:'pulse',ms:Number(beat[1]),temperature:Number(beat[2])}
        if(beat[3]){pulse.index=Number(beat[3]);pulse.remaining=Number(beat[4])}
        notify(pulse)
        continue
      }
      if(!ready&&link.kind==='usb'&&line==='BUSY'){
        // A running autonomous program declined our session. The user can
        // still stop that program over the same cable without reconnecting.
        refused=true
        fail(Error('El robot està en marxa. Prem Atura o B abans de començar en directe.'))
        return
      }
      if(Object.hasOwn(errors,line)&&(line!=='ERR'||ready)){fail(Error(errors[line]));return}
      // A single notification may contain both the end of a block and HELD.
      // No reply is accepted before its request, or while waiting for a click.
      if(!replies||choice||line.length>32){fail(Error(ready?unexpected:old));return}
      replies--
      lastReply=Date.now()
      if(waiter)waiter.resolve(line)
      else inbox.push(line)
    }
    if(buffer.length>32)fail(Error('Resposta massa llarga de la placa.'))
  }
  async function read(timeout=1700){
    if(fault)throw fault
    if(inbox.length)return inbox.shift()
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>fail(Error(ready?lost:old)),timeout)
      function end(fn,value){clearTimeout(timer);waiter=null;fn(value)}
      waiter={resolve:s=>end(resolve,s),reject:e=>end(reject,e)}
    })
  }
  function issue(line,count=1){
    if(fault)throw fault
    if(cancelled())throw released
    send(line,count).catch(fail)
  }
  async function expect(expected){
    if(await read()!==expected)throw Error(unexpected)
  }
  function pause(){
    if(!interactive||!playing||pausing||fault||closing)return
    pausing=true
    issue('PAUSE4')
    // A reply to a heartbeat is not a confirmation that the wheels stopped.
    // If the pause itself is lost, abort even during a long wait.
    pauseTimer=setTimeout(()=>fail(Error('La placa no ha confirmat la pausa. Prem B o apaga el robot.')),900)
    notify({type:'pausing'})
    wakeDelay?.()
  }
  function choose(single){
    if(!choice||fault)return
    const action=choice
    choice=null
    manual=single
    action.resolve()
    notify({type:'resuming',manual})
  }
  async function waitForChild(event,remaining=0){
    clearTimeout(pauseTimer)
    held=true
    playing=pausing=false
    if(fault)throw fault
    await new Promise((resolve,reject)=>{
      choice={resolve,reject}
      notify({type:'paused',...event,remaining})
    })
  }
  async function resume(){
    issue('RESUME4')
    await expect('PLAY')
    held=false
    playing=true
  }
  try{
    if(signal.aborted&&remote){finished=true;return}
    if(signal.aborted)throw Error('Connexió cancel·lada.')
    if(link.info?.robot===0&&needsRobot(code)){
      refused=true
      throw Error(missingRobot)
    }
    if(extended&&link.info?.version&&link.info.version!=='v4.4'){
      refused=true
      throw Error(upgrade)
    }
    signal.addEventListener('abort',abort)
    unlisten=link.listen(receive,disconnect)
    const compass=code.includes('g')?'C':''
    issue('LIVE'+mode+(interactive?'P':'')+compass)
    let reply=await read(4500)
    // Only an explicitly continuous run may fall back to a v4.0 receiver.
    if(reply==='ERR'&&interactive&&!manual&&!extended){
      interactive=false
      issue('LIVE4'+compass)
      reply=await read(4500)
    }
    const expected='READY'+mode+(interactive?'P':'')
    if(reply!==expected&&reply!==expected+'M')throw Error(extended?upgrade:old)
    held=interactive
    ready=true
    if(reply===expected+'M'){
      link.info={version:extended?'v4.4':link.info?.version,robot:0}
      if(needsRobot(code))throw Error(missingRobot)
    }
    // A very short tap may have ended while LIVE4 was being acknowledged.
    // Stop that session without ever issuing a motor command.
    if(cancelled())throw released
    if(interactive){
      controls.pause=pause
      controls.step=()=>choose(true)
      controls.resume=()=>choose(false)
    }
    issue('!')
    heartbeat=setInterval(()=>{
      if(fault||finished||closing)return
      if(Date.now()-lastReply>950){fail(Error(lost));return}
      send('!').catch(fail)
    },250)
    notify({type:'ready',interactive})
    let condition=false,round=0
    for(let i=0;i<orders||loop>=0;i++){
      if(i===orders){
        // Acknowledge the lap separately. Never let an unconfirmed pause
        // cross the reset of command ids, even after a skipped branch.
        await sleep(20)
        if(pausing){
          await expect('HELD')
          clearTimeout(pauseTimer)
          held=true
          playing=pausing=false
        }
        issue('AGAIN5')
        await expect('NEXT5')
        i=loop
      }
      if(i===loop){round++;continue}
      const cmd=code.slice(3*i,3*i+3)
      const op=cmd[0],n=operand(code,3*i)
      if(op==='J'||op==='U'||op==='T'){
        if(op==='J'||condition===(op==='U'))i+=n
        continue
      }
      const id=String(i).padStart(idWidth,'0')
      const sensor=sensors.has(op)||isSensor(op)
      const timed=op==='N'||op==='W'
      const event={index:i,op,n}
      if(round)event.round=round
      const part=controls?.parts?.[i]
      // Effects consist of multiple commands. Stop once per visible block,
      // including each visit to a repeated block, after resolving any jumps.
      if(manual&&!held&&!part?.offset)pause()
      if(pausing){
        await expect('HELD')
        await waitForChild(event)
      }else if(held&&(manual||round>1))await waitForChild(event)
      const starting=held
      if(held)await resume()
      issue(':'+id+(op==='I'?'D20':cmd),timed?2:1)
      if(starting)notify({type:'playing',manual})
      let line=await read()
      if(timed){
        if(line!=='@'+id)throw Error(unexpected)
        let duration=op==='W'?n*100:200
        for(;;){
          notify({type:'during',...event,duration})
          line=await read(duration+1700)
          if(line==='='+id)break
          const match=/^HELD:(\d{2,3}):(\d{1,4})$/.exec(line)
          if(!pausing||!match||match[1]!==id||+match[2]<1||+match[2]>duration)throw Error(unexpected)
          duration=Number(match[2])
          // The original =nn remains outstanding. Do not send the block again.
          await waitForChild(event,duration)
          await resume()
          notify({type:'playing',manual})
        }
      }
      if(fault)throw fault
      if(sensor){
        const fields=/^=(\d{2,3}):([01]):(-?\d{1,10})$/.exec(line)
        if(!fields||fields[1]!==id)throw Error(unexpected)
        event.value=Number(fields[3])
        event.result=condition=fields[2]==='1'
      }else if(line!=='='+id)throw Error(unexpected)
      notify({type:'ack',...event})
      if(op==='I'&&!condition)i+=n
      if(pace&&!manual&&!pausing&&!fault&&i+1<code.length/3&&!timed)await new Promise(resolve=>{
        const timer=setTimeout(()=>wakeDelay(),pace)
        wakeDelay=()=>{clearTimeout(timer);wakeDelay=null;resolve()}
      })
    }
    playing=false
    if(pausing)await expect('HELD')
    clearTimeout(pauseTimer)
    clearInterval(heartbeat)
    ending=true
    issue('DONE4')
    await expect('DONE')
    if(fault)throw fault
    finished=true
    notify({type:'done'})
  }catch(error){
    if((!remote&&link.kind!=='usb')||error!==released||!ready||!link.connected||finished)throw error
    // An intentional release can reuse this connection only after the
    // receiver has explicitly acknowledged the stop. Never replay a command.
    closing=true
    clearInterval(heartbeat)
    let timer
    try{
      const stopped=new Promise(resolve=>{confirmStop=resolve})
      const deadline=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Aturada sense confirmar. Prem B o apaga el robot.')),700)
      })
      await Promise.race([Promise.all([stopped,send('STOP4')]),deadline])
      finished=true
      fault=null
      notify({type:'released'})
    }finally{clearTimeout(timer)}
  }finally{
    closing=true
    clearTimeout(pauseTimer)
    clearInterval(heartbeat)
    if(controls)controls.step=controls.resume=controls.pause=undefined
    if(ready&&!finished&&!confirmStop&&link.connected){
      try{await Promise.race([send('STOP4'),sleep(550)])}catch{}
    }
    signal.removeEventListener('abort',abort)
    unlisten?.()
    if(session.link===link&&((!refused&&(!finished||fault))||session!==bluetooth))session.disconnect()
  }
}
