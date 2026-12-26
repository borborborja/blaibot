import {linkFor} from './ble.mjs'
import {maxOrders,checkProgram,jump,tooMany,upgrade} from './program.mjs'
export {service} from './ble.mjs'

// Each row describes a block, its palette tier and the opcode understood by the receiver.
export const specs={
  flash:[0,'Q','fars %1',['vermell','verd','blau','groc','lila','cian','blanc','apagat']],
  face:[0,'E','pantalla %1',['buida','cor','somriu','fletxa','creu','plena']],
  note:[0,'N','toca %1',['do','re','mi','fa','sol','la','si','do agut']],
  volume:[1,'V','volum %1 %%','PCT',35],
  hear:[1,'a','so ≥ %1 %%?','PCT',50],
  bright:[1,'b','llum ≥ %1 %%?','PCT',40],
  touch:[1,'q','%1?',['A premut','logo tocat','sacsejada','a l’esquerra','a la dreta','cara amunt','cara avall']],
  heat:[2,'c','placa ≥ %1 °C?','TEMP',25],
  pitch:[2,'d','capcineig ≥ %1 °?','TILT',25],
  roll:[2,'e','inclinació lateral ≥ %1 °?','TILT',25],
  strength:[2,'f','acceleració ≥ %1 g?','FORCE',1.5],
  heading:[2,'g','rumb %1?',['nord','est','sud','oest']],
  pattern:[2,'h','línia 1234 %1?',Array.from({length:16},(_,i)=>[1,2,4,8].map(m=>i&m?'●':'○').join(''))],
  offset:[2,'r','desviació ≥ %1 × 100?','OFFSET',5],
  zero:[2,'X','posa els girs a zero'],
  pixel:[2,'P','punt x %1 y %2','X',2],
  ...Object.fromEntries(['esq.','dreta'].flatMap((label,i)=>[
    ['speed'+i,[2,'ij'[i],'roda '+label+' ≥ %1 cm/s?','SPEED',15]],
    ['angle'+i,[2,'kl'[i],'gir '+label+' ≥ %1 × 10°?','TURN',36]]
  ])),
  ...Object.fromEntries([0,1,2,3].flatMap(i=>[
    ['gray'+i,[2,'mnop'[i],'gris '+(i+1)+' ≥ %1 %%?','PCT',50]],
    ['servo'+i,[2,'uvwx'[i],'servo S'+(i+1)+' a %1 × 2°','SERVO',45]]
  ]))
}
export const isSensor=op=>/^[a-r]$/.test(op)
export const icons=['0000000000000000000000000','0101011111111110111000100','0000001010000001000101110','0010000110111110011000100','1000101010001000101010001','1111111111111111111111111']
export const limits={
  OFFSET:[1,30,1,'Desviació absoluta × 100'],PCT:[1,99,1,'Percentatge'],TEMP:[1,99,1,'Graus de placa'],TILT:[1,90,1,'Inclinació absoluta'],
  FORCE:[0.1,2,10,'Acceleració (g)'],SPEED:[1,99,1,'Velocitat (cm/s)'],TURN:[1,99,1,'Desenes de graus'],
  SERVO:[0,90,1,'Parells de graus (× 2)'],X:[0,4,1,'Columna'],Y:[0,4,1,'Fila'],
  POWER:[1,60,1,'Velocitat (%)'],
  DURATION:[0.1,9.9,10,'Espera (segons)'],
  TIMES:[1,99,1,'Repeticions'],
  CM:[2,99,1,'Distància (cm)']
}
export function validNumber(name,raw) {
  const [min,max,scale]=limits[name]
  const value=String(raw).trim().replace(',','.')
  if(!/^\d+(?:\.\d+)?$/.test(value))return null
  const n=Number(value)
  return n>=min&&n<=max&&Number.isInteger(n*scale)?n:null
}
export function hint(name){
  const [min,max,scale,title]=limits[name]
  return title+' · '+min+' – '+max+(scale===1?' · nombres enters':' · passos de 0,1')
}
// Optionally keep the source block for each 3-byte instruction, including
// expanded loops, both conditional branches and multi-command effects.
// parts distinguishes repeated visits to the same block from internal orders
// in a single light or sound effect. Jumps never need a separate user action.
export function compile(ws,source=[],parts=[]) {
  function fail(msg) { throw Error(msg) }
  const roots = ws.getTopBlocks(false)
  if(ws.isDefinition){
    if(roots.length!==1||roots[0].type!=='routine_start')fail('Encaixa totes les peces sota l’inici rosa.')
    if(!roots[0].getNextBlock())fail('Arrossega una peça sota l’inici rosa.')
  }else if(roots.length!==1||roots[0].type!=='go')fail('Uneix tots els blocs sota un únic inici amb A.')
  function seq(block, depth=0, map=source, detail=parts) {
    if (!block) fail('Afegeix blocs dins de cada inici, repetició o «si».')
    if (depth>8) fail('Hi ha massa blocs encaixats.')
    let code = ''
    for(let b=block; b; b=b.getNextBlock()) {
      const field = name=>b.getInputTargetBlock(name)
      function num(name,owner=b) {
        const v=owner.getInputTargetBlock(name)
        const n=validNumber(name,v?.getFieldValue('NUM'))
        if(v?.type!=='num_'+name||n===null)fail(hint(name))
        return n*limits[name][2]
      }
      function choice(owner,key,max){
        const raw=owner.getFieldValue(key)
        if(!/^[0-9]$/.test(raw)||Number(raw)>max)fail('Tria una opció de la llista.')
        return Number(raw)
      }
      const arg=n=>String(n).padStart(2,'0')
      function instruction(owner,spec){
        const [,op,,key]=spec
        if(!key)return op+'00'
        if(op==='P')return op+num('X',owner)+num('Y',owner)
        if(Array.isArray(key)){
          const raw=owner.getFieldValue('OPTION')
          if(!/^(0|[1-9][0-9]?)$/.test(raw)||Number(raw)>=key.length)fail('Tria una opció vàlida.')
          return op+arg(op==='Q'?[1,2,4,3,5,6,7,0][raw]:Number(raw))
        }
        return op+arg(num(key,owner))
      }
      const start=code.length,previous=map.length
      switch(b.type){
        case 'routine': {
          // Expand through the same compiler as ordinary stacks. Only the
          // display mapping changes: highlight the call, explain each step.
          if(!b.recipe||!b.withBody)fail('Revisa el bloc personalitzat.')
          const nested=[],inner=[]
          code+=b.withBody(first=>{
            const fragment=seq(first,depth+1,nested,inner)
            for(let i=0;i<nested.length;i++){
              const step=inner[i]
              map.push(b)
              detail.push(step&&{...step,inside:b.recipe.name+' › '+(step.inside||nested[i].toString(56)),
                innerType:step.innerType||nested[i].type})
            }
            return fragment
          })
          break
        }
        case 'F': case 'B': case 'L': case 'R': case 'G': case 'H': code+=b.type+arg(num('POWER')); break
        case 'effect': code+=['M11M24W02M14M21W02Q00','Q01W02Q02W02Q04W02Q00','Q07W01Q00W01Q07W01Q00'][choice(b,'STYLE',2)];break
        case 'signal': code+=['N00N04N02N07','N05W01N02N03N00'][choice(b,'STYLE',1)];break
        case 'S': code+='S00'; break
        case 'control_wait': code+='W'+arg(num('DURATION')); break
        case 'control_forever': {
          if(depth||b.getNextBlock())fail('Posa «per sempre» al final, fora dels altres blocs de control.')
          map.push(b)
          detail.push(null)
          code+='Z00'+seq(field('SUBSTACK'),depth+1,map,detail)
          break
        }
        case 'control_repeat': {
          const nested=[],inner=[]
          const count=num('TIMES')
          const body=seq(field('SUBSTACK'),depth+1,nested,inner)
          if(code.length+body.length*count>maxOrders*3)fail(tooMany)
          code+=body.repeat(count)
          for(let i=0;i<count;i++){
            map.push(...nested)
            for(const item of inner)detail.push(item&&{...item,loops:[{cycle:i+1,total:count},...item.loops]})
          }
          break
        }
        case 'under': code+='Y'+choice(b,'SIDE',2)+choice(b,'RGB',7);break
        case 'lights': code+='M'+choice(b,'SIDE',2)+choice(b,'RGB',7); break
        case 'control_if_else':
        case 'control_if': {
          let sensor=field('CONDITION')
          const invert=sensor?.type==='negate'
          if(invert)sensor=sensor.getInputTargetBlock('BOOL')
          let prefix
          if(sensor?.type==='near')prefix=invert?'D20T':'I'
          else if(Object.hasOwn(specs,sensor?.type)&&isSensor(specs[sensor.type][1]))prefix=instruction(sensor,specs[sensor.type])+'T'
          else if(sensor?.type==='sonar')prefix='D'+arg(num('CM',sensor))+'T'
          else if(sensor?.type==='line'){
            const ch=choice(sensor,'CHANNEL',4)
            if(!ch)fail('Tria un canal de l’1 al 4.')
            prefix='C'+arg(ch)+'T'
          } else fail('Encaixa el sensor al forat del si.')
          if(invert)prefix=prefix.slice(0,-1)+'U'
          map.push(sensor)
          detail.push({offset:0,size:1,loops:[],invert,hasElse:b.type==='control_if_else'})
          if(prefix.length>1){map.push(b);detail.push(null)}
          const body=seq(field('SUBSTACK'),depth+1,map,detail)
          if(b.type==='control_if_else'){map.push(b);detail.push(null)}
          const other=b.type==='control_if_else'?seq(field('SUBSTACK2'),depth+1,map,detail):''
          code+=prefix+jump(body.length/3+(other?1:0))+body+(other?'J'+jump(other.length/3)+other:'')
          break
        }
        default:
          if(!Object.hasOwn(specs,b.type)||isSensor(specs[b.type][1]))fail('Aquest bloc no es pot enviar.')
          code+=instruction(b,specs[b.type])
      }
      if(map.length===previous){
        const size=(code.length-start)/3
        for(let offset=0;offset<size;offset++){
          map.push(b)
          detail.push({offset,size,loops:[]})
        }
      }
      if(code.length>maxOrders*3)fail(tooMany)
    }
    return code
  }
  // A definition runs as the body of a call, even when tested on its own.
  const code=seq(roots[0].getNextBlock(),ws.isDefinition?1:0)
  checkProgram(code)
  return code
}

// Mirror firmware/main.ts onBoard(). Check every branch, even one that
// the current sensor value would skip. The board independently enforces it.
export const needsRobot=code=>{
  for(let i=0;i<code.length;i+=3)if(!'EPVNWabcdefgqTUJZ'.includes(code[i]))return true
  return false
}
export const missingRobot='Aquest programa necessita el Cutebot. Apaga el robot, revisa el muntatge i torna a connectar. Per provar la micro:bit sola, fes servir la pantalla, els sensors de la placa o el so.'

export async function upload(code,bluetooth,progress=()=>{}) {
  const {extended}=checkProgram(code)
  const begin=extended?'BEGIN4':'BEGIN3'
  const session=linkFor(bluetooth)
  const link=await session.connect({onChoose:()=>progress('connecting')})
  if(link.halting||link.cancelUpload)throw Error('Espera que acabi l’operació en curs.')
  let complete=false,refused=false,interrupted=false,cancel
  const stopped=Error('Enviament interromput. Torna a enviar els blocs abans de prémer A.')
  // An explicit cable halt has priority over every pending fragment. Keep
  // this connection open for its own, separately identified confirmation.
  link.cancelUpload=()=>{
    interrupted=refused=true
    cancel?.()
  }
  try {
    if(link.info?.robot===0&&needsRobot(code)){
      refused=true
      throw Error(missingRobot)
    }
    if(extended&&link.info?.version&&link.info.version!=='v4.4'){
      refused=true
      throw Error(upgrade)
    }
    const lines=[begin,...code.match(/.{1,15}/g).map(s=>'+'+s),'END'+code.length]
    let sentLines=0
    progress('uploading',0,lines.length)
    for(const line of lines) {
      if(interrupted)throw stopped
      if(!session.connected||session.link!==link)throw Error('S’ha desconnectat la placa. Torna a enviar el programa.')
      let timer,unlisten
      try {
        await new Promise((resolve,reject)=>{
          cancel=()=>reject(stopped)
          let data='',sent=false,confirmed=false
          const lost=()=>reject(Error('S’ha desconnectat la placa. Torna a enviar el programa.'))
          timer=setTimeout(()=>reject(Error('Sense confirmació. Torna a enviar el programa.')),5000)
          unlisten=link.listen(fragment=>{
            data+=fragment
            if(data.length>32){reject(Error('Resposta massa llarga de la placa.'));return}
            if(!data.includes('\n'))return
            if(data!==line+'\n'){
              if(line.startsWith('END')&&data==='ROBOT\n'){
                refused=true
                reject(Error(missingRobot))
                return
              }
              // No transfer was opened. Keep the cable available to stop A.
              if(line===begin&&link.kind==='usb'&&data==='BUSY\n'){
                refused=true
                reject(Error('El robot està en marxa. Prem Atura o B abans de tornar a enviar.'))
                return
              }
              const reason=data==='BUSY\n'?'El robot està en marxa. Prem B i torna-ho a provar.':line==='BEGIN4'?upgrade:line==='BEGIN3'?'Receptor antic o incompatible. Instal·la el receptor v4.4 per USB.':'El robot no ha confirmat el programa. Torna-ho a provar.'
              reject(Error(reason))
              return
            }
            confirmed=true
            if(sent)resolve()
          },lost)
          link.write(line).then(()=>{sent=true;if(confirmed)resolve()},reject)
        })
        if(interrupted)throw stopped
        progress('uploading',++sentLines,lines.length)
      } finally {
        cancel=null
        clearTimeout(timer)
        unlisten?.()
      }
    }
    complete=true
  } finally {
    delete link.cancelUpload
    if(session.link===link&&((!complete&&!refused)||session!==bluetooth))session.disconnect()
  }
}
