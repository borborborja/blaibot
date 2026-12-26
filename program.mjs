// Instructions occupy three ASCII bytes. Decimal operands keep short
// programs byte-for-byte compatible with receivers through v4.3.
export const maxOrders=500, maxTicks=1200
export const upgrade='Per a programes llargs o «per sempre», cal el receptor v4.4. A USB, tria «Grava per USB» o descarrega el .hex amb els blocs.'
export const tooMany='Hi caben '+maxOrders+' ordres comptant les repeticions. Redueix el nombre de voltes o fes servir «per sempre» al final.'
export const tooLong='Les esperes i les notes sumen més de '+maxTicks/10+' segons. Escurça-les o posa el patró que es repeteix dins de «per sempre».'
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const jumps='ITJU'
export function jump(n){
  if(n>maxOrders)throw Error(tooMany)
  if(n<100)return String(n).padStart(2,'0')
  // Only a jump can use two letters. AA = 100, AB = 101, …, PA = 490.
  return letters[Math.floor((n-100)/26)]+letters[(n-100)%26]
}
export function operand(code,i){
  const pair=code.slice(i+1,i+3)
  return jumps.includes(code[i])&&letters.includes(pair[0])
    ?100+letters.indexOf(pair[0])*26+letters.indexOf(pair[1]):Number(pair)
}
export function measure(code){
  const orders=code.length/3
  let ticks=0,loop=-1
  for(let i=0;i<code.length;i+=3){
    if(code[i]==='Z')loop=i/3
    if(code[i]==='N')ticks+=2
    if(code[i]==='W')ticks+=operand(code,i)
  }
  return {orders,ticks,loop,extended:orders>99||ticks>290||loop>=0}
}
// Follow both outcomes of each sensor, keeping the longest uninterrupted
// drive reaching each instruction. A turn or a speed change is not a stop.
// The receiver also has a wall-clock cutoff independent of this estimate.
function checkMotion(code,{orders,loop}){
  const elapsed=Array(orders+1).fill(-2)
  elapsed[0]=-1
  for(let i=0;i<orders;i++){
    const op=code[3*i],n=operand(code,3*i)
    let time=elapsed[i]
    if(time===-2)continue
    if(op==='S')time=-1
    if('FBLRGH'.includes(op))time=Math.max(time,0)
    if(time>=0){
      if(op==='W')time+=n
      if(op==='N')time+=2
      if(time>290)throw Error('Massa temps en moviment. Posa «atura els motors» abans de superar els 29 segons seguits.')
    }
    if(jumps.includes(op))elapsed[i+1+n]=Math.max(elapsed[i+1+n],time)
    if(op!=='J')elapsed[i+1]=Math.max(elapsed[i+1],time)
  }
  if(loop>=0&&elapsed[orders]>=0)throw Error('Afegeix «atura els motors» al final de «per sempre» perquè les rodes s’aturin a cada volta.')
}
// Validate the argument before embedding a program in a HEX. A correctly
// formed three-byte instruction can still be rejected by the receiver.
function validValue(op,n){
  if('FBLRGH'.includes(op))return n>=1&&n<=60
  if('SXZ'.includes(op))return n===0
  if('abcijklmnopVW'.includes(op))return n>=1
  if('de'.includes(op))return n>=1&&n<=90
  if('uvwx'.includes(op))return n<=90
  if('MY'.includes(op))return n<=27&&n%10<=7
  if('NQ'.includes(op))return n<=7
  if(op==='P')return n<=44&&n%10<=4
  if(op==='C')return n>=1&&n<=4
  if(op==='D')return n>=2
  if(op==='f')return n>=1&&n<=20
  if(op==='r')return n>=1&&n<=30
  return jumps.includes(op)||n<=({E:5,g:3,h:15,q:6})[op]
}
export function checkProgram(code){
  if(typeof code!=='string'||!code||code.length%3||code.length>3*maxOrders||
     !/^(?:[FBLRGHSWMENPVXQYDCa-ru-x]\d\d|Z00|[ITJU](?:\d\d|[A-Z]{2}))+$/.test(code))
    throw Error('Programa no vàlid. Revisa els blocs.')
  const stats=measure(code)
  if(stats.ticks>maxTicks)throw Error(tooLong)
  let pending=false
  for(let i=0;i<code.length;i+=3){
    const op=code[i]
    if(!validValue(op,operand(code,i)))throw Error('Valor no vàlid per a la micro:bit. Revisa els blocs.')
    if(op==='Z'&&(i!==stats.loop*3||i+3===code.length))throw Error('Posa un sol «per sempre» al final i omple’l de blocs.')
    if(pending!==('TU'.includes(op)))throw Error('Revisa el sensor del «si».')
    pending='DCabcdefghijklmnopqr'.includes(op)
    if(!jumps.includes(op))continue
    const end=i+3+3*operand(code,i)
    if(end<=i+3||end>code.length||'TU'.includes(code[end])||i<stats.loop*3&&end>stats.loop*3)
      throw Error('Revisa els blocs dins del «si».')
  }
  if(pending)throw Error('Revisa el sensor del «si».')
  checkMotion(code,stats)
  return stats
}
