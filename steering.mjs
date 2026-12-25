import {stream} from './live.mjs'

// A real movement is a series of 200 ms intervals. The receiver stops its
// wheels at each local deadline. A new interval needs the previous reply.
// An uninterrupted hold is limited to 8 s, then needs a new gesture.
export const holdLimit=8000
export const direction=op=>typeof op==='string'&&/^[FBLRGH]$/.test(op)
export function command(op,power){
  if(direction(op)&&Number.isInteger(power)&&power>=10&&power<=60)return op+power+'W02'.repeat(holdLimit/200)
  if(op==='on')return 'Q07'
  if(op==='off')return 'Q00'
  if(op==='horn')return 'N04'
  if(op==='scan')return 'D20T01S00'
  throw Error('Ordre del comandament no vàlida.')
}
export function control(board,op,power,signal,notify){
  return stream(command(op,power),board,signal,notify,0,undefined,true)
}

// Differential drive on the drawing. No position estimate is used in real mode.
export const centre=()=>({x:250,y:160,a:0})
export function advance(p,op,power,dt){
  if(!direction(op))return
  const half=Math.floor(power/2)
  const [left,right]=({F:[power,power],B:[-power,-power],L:[-power,power],R:[power,-power],G:[half,power],H:[power,half]})[op]
  const turn=(left-right)*dt*.035
  const dist=(left+right)*1.5*dt
  const angle=p.a+turn/2
  p.a+=turn
  p.x=Math.min(460,Math.max(40,p.x+dist*Math.cos(angle)))
  p.y=Math.min(280,Math.max(40,p.y+dist*Math.sin(angle)))
}
export function scan({x,y,a}){
  const u=Math.cos(a),v=Math.sin(a)
  const wall=(pos,max,delta)=>Math.abs(delta)<1e-8?Infinity:((delta>0?max:0)-pos)/delta
  const distance=Math.min(wall(x,500,u),wall(y,320,v))
  return {x:x+distance*u,y:y+distance*v,cm:Math.max(1,Math.round((distance-37)/3))}
}
