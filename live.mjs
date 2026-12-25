import {service,isSensor,specs} from './core.mjs'
const sensors=new Set(['D','C','I'])
const decoders={D:v=>v<0?'Sense eco':v/10+' cm',I:v=>decoders.D(v),C:bits,h:bits,
  a:v=>v/10+' %',b:v=>v/10+' %',c:v=>v+' °C',d:v=>v+'°',e:v=>v+'°',f:v=>v+' mg',g:v=>v+'°',
  i:v=>v+' cm/s',j:v=>v+' cm/s',k:v=>v+'°',l:v=>v+'°',
  q:v=>v?'Actiu':'Inactiu',r:v=>String(v)}
function bits(value){return [1,2,4,8].map(n=>value&n?'●':'○').join(' ')}
export function readingText(op,n,value){
  const label={D:'Sonar',I:'Sonar',C:'Línia',a:'So',b:'Llum',c:'Placa',d:'Capcineig',e:'Inclinació',f:'Acceleració',g:'Rumb',h:'Línia',i:'Roda esquerra',j:'Roda dreta',k:'Gir esquerre',l:'Gir dret',m:'Gris 1',n:'Gris 2',o:'Gris 3',p:'Gris 4',q:specs.touch[3][n],r:'Desviació'}[op]
  return label+' · '+(decoders[op]||decoders.a)(value)
}
export const motion={F:'Endavant',B:'Enrere',L:'Esquerra',R:'Dreta',G:'Corba esquerra',H:'Corba dreta',S:'Aturat'}
const errors={
  BUSY:'El robot està ocupat. Prem B i comprova les altres connexions.',
  I2C:'La placa indica un error de connexió amb el robot. Apaga’l i revisa el muntatge.',
  TIMEOUT:'La placa ha tallat l’execució per temps o pèrdua de comunicació.',
  COMPASS:'Cal calibrar la brúixola abans. Envia primer el programa en mode autònom i prem A per calibrar-la.',
  ERR:'La placa ha rebutjat una ordre.',
  STOPPED:'La placa ha confirmat l’aturada.'
}
const old='El mode en directe necessita el receptor v4. Instal·la’l a «El meu robot» amb el cable USB.'
const lost='S’ha perdut el contacte amb la placa. Prem B i comprova els motors.'
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

// One in-flight command per session. Board acknowledgements drive the program
// counter. The 250 ms heartbeat shares a serialized writer with STOP and steps.
export async function stream(code,bluetooth,signal,notify,pace=0){
  if(!code||code.length>297||code.length%3)throw Error('Programa no vàlid.')
  const device=await bluetooth.requestDevice({filters:[{namePrefix:'BBC micro:bit'},{services:[service]}],optionalServices:[service]})
  const gatt=device.gatt
  let tx,rx,buffer='',pending,heartbeat,ready=false,finished=false,fault,closing=false
  let lastReply=0,tail=Promise.resolve()
  const send=line=>{
    const task=tail.then(()=>{
      if((closing||signal.aborted||fault)&&line!=='STOP4')throw Error('Aturada sol·licitada.')
      const bytes=new TextEncoder().encode(line+'\n')
      if(!gatt.connected)throw Error(lost)
      return rx.properties.write?rx.writeValueWithResponse(bytes):rx.writeValueWithoutResponse(bytes)
    })
    tail=task.catch(()=>{})
    return task
  }
  function fail(error){
    if(finished||fault)return
    fault=error
    pending?.reject(error)
  }
  const abort=()=>fail(Error('Has demanat l’aturada. Comprova el robot.'))
  const disconnect=()=>fail(Error(lost))
  function receive(event){
    buffer+=new TextDecoder().decode(event.target.value)
    while(buffer.includes('\n')){
      const cut=buffer.indexOf('\n')
      const line=buffer.slice(0,cut)
      buffer=buffer.slice(cut+1)
      if(line==='STOPPED'){
        finished=true
        pending?.reject(Error(errors.STOPPED))
        fault=Error(errors.STOPPED)
        return
      }
      if(fault||finished)continue
      const beat=/^~(\d{1,5}):(-?\d{1,3})$/.exec(line)
      if(beat&&ready){
        lastReply=Date.now()
        notify({type:'pulse',ms:Number(beat[1]),temperature:Number(beat[2])})
        continue
      }
      if(Object.hasOwn(errors,line)){fail(Error(line==='ERR'&&!ready?old:errors[line]));return}
      if(!pending||!pending.match(line)){fail(Error(ready?'Resposta inesperada de la placa.':old));return}
      lastReply=Date.now()
    }
    if(buffer.length>32)fail(Error('Resposta massa llarga de la placa.'))
  }
  async function exchange(line,match,timeout=1700){
    if(fault)throw fault
    if(signal.aborted)throw Error('Aturada sol·licitada.')
    let timer
    try{
      return await new Promise((resolve,reject)=>{
        timer=setTimeout(()=>reject(Error(ready?lost:old)),timeout)
        pending={match:s=>match(s,resolve),reject}
        send(line).catch(reject)
      })
    }finally{clearTimeout(timer);pending=null}
  }
  const expect=reply=>(s,resolve)=>{if(s!==reply)return false;resolve();return true}
  try{
    if(signal.aborted)throw Error('Connexió cancel·lada.')
    signal.addEventListener('abort',abort)
    device.addEventListener('gattserverdisconnected',disconnect)
    const server=await gatt.connect()
    const uart=await server.getPrimaryService(service)
    const chars=await uart.getCharacteristics()
    rx=chars.find(c=>c.properties.write||c.properties.writeWithoutResponse)
    tx=chars.find(c=>c.properties.indicate||c.properties.notify)
    if(!rx||!tx)throw Error(old)
    tx.addEventListener('characteristicvaluechanged',receive)
    await tx.startNotifications()
    await exchange(code.includes('g')?'LIVE4C':'LIVE4',expect('READY4'),4500)
    ready=true
    send('!').catch(fail)
    heartbeat=setInterval(()=>{
      if(fault||finished||closing)return
      if(Date.now()-lastReply>950){fail(Error(lost));return}
      send('!').catch(fail)
    },250)
    notify({type:'ready'})
    let condition=false
    for(let i=0;i<code.length/3;i++){
      const cmd=code.slice(3*i,3*i+3)
      const op=cmd[0],n=Number(cmd.slice(1))
      if(op==='J'||op==='U'||op==='T'){
        if(op==='J'||condition===(op==='U'))i+=n
        continue
      }
      const id=String(i).padStart(2,'0')
      const sensor=sensors.has(op)||isSensor(op)
      const timed=op==='N'||op==='W'
      let began=false
      const event={index:i,op,n}
      const ack=await exchange(':'+id+(op==='I'?'D20':cmd),(s,resolve)=>{
        if(timed&&s==='@'+id&&!began){
          began=true
          notify({type:'during',...event})
          return true
        }
        if(sensor){
          const fields=/^=(\d\d):([01]):(-?\d{1,10})$/.exec(s)
          if(!fields||fields[1]!==id)return false
          resolve({value:Number(fields[3]),result:fields[2]==='1'})
        }else{
          if(s!=='='+id||timed&&!began)return false
          resolve({})
        }
        return true
      },1700+(op==='W'?n*100:0))
      if(fault)throw fault
      notify({type:'ack',...event,...ack})
      if(sensor)condition=ack.result
      if(op==='I'&&!condition)i+=n
      // Only pause when the firmware has confirmed the instruction is over.
      // Abort immediately even when the child is reading the previous block.
      if(pace && i+1<code.length/3 && !timed)await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{pending=null;resolve()},pace)
        pending={match:()=>false,reject:e=>{clearTimeout(timer);pending=null;reject(e)}}
      })
    }
    clearInterval(heartbeat)
    await exchange('DONE4',expect('DONE'))
    finished=true
    notify({type:'done'})
  }finally{
    closing=true
    clearInterval(heartbeat)
    if(ready&&!finished&&gatt.connected){
      try{await Promise.race([send('STOP4'),sleep(550)])}catch{}
    }
    signal.removeEventListener('abort',abort)
    tx?.removeEventListener('characteristicvaluechanged',receive)
    device.removeEventListener('gattserverdisconnected',disconnect)
    if(gatt.connected)gatt.disconnect()
  }
}
