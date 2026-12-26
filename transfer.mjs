// A portable program contains known instructions and the names and bodies of
// any custom blocks used. A name is a label, never a lookup or executable code.
// Never put raw workspace XML, comments, block IDs or browser data into a link.
import {compile,validNumber,specs,isSensor} from './core.mjs'
import {attr,block,program,val} from './lessons.mjs'
import {maxOrders} from './program.mjs'

const fail=()=>{throw Error('La còpia dels blocs és incompleta o no és de BlaiBot. Torna a copiar-la sencera.')}
export function cleanName(raw,max=40){
  if(typeof raw!=='string')throw Error('Escriu un nom.')
  const name=raw.normalize('NFC').trim().replace(/\s+/gu,' ')
  if(!name||name.length>max||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(name))
    throw Error('Escriu un nom d’entre 1 i '+max+' caràcters.')
  return name
}
const between=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const option=(name,max,min=0)=>({name,min,max})
const lamp=[option('SIDE',2),option('RGB',7)]
const shape={
  F:['POWER'],B:['POWER'],R:['POWER'],L:['POWER'],G:['POWER'],H:['POWER'],S:[],
  control_wait:['DURATION'],control_repeat:['TIMES','SUBSTACK'],control_forever:['SUBSTACK'],
  control_if:['CONDITION','SUBSTACK'],control_if_else:['CONDITION','SUBSTACK','SUBSTACK2'],
  sonar:['CM'],near:[],line:[option('CHANNEL',4,1)],negate:['BOOL'],
  lights:lamp,under:lamp,effect:[option('STYLE',2)],signal:[option('STYLE',1)]
}
for(const [id,[,op,,arg]] of Object.entries(specs)){
  shape[id]=op==='P'?['X','Y']:Array.isArray(arg)?[option('OPTION',arg.length-1)]:arg?[arg]:[]
}
const condition=name=>name==='CONDITION'||name==='BOOL'
const stack=name=>name==='SUBSTACK'||name==='SUBSTACK2'
const sensor=id=>['near','line','sonar','negate'].includes(id)||isSensor(specs[id]?.[1]||'')
const prefix='BB1-'
export const routePrefix='#blocs/'

export function entries(b){
  const result=[]
  for(;b;b=b.getNextBlock())result.push(entry(b))
  return result
}
export function entry(b){
  if(b?.type==='routine'&&b.recipe)return ['routine',b.recipe.name,b.recipe.rows]
  if(!b||!Object.hasOwn(shape,b.type))fail()
  return [b.type,...shape[b.type].map(key=>{
    if(typeof key==='object')return Number(b.getFieldValue(key.name))
    const part=b.getInputTargetBlock(key)
    if(condition(key))return entry(part)
    if(stack(key))return entries(part)
    return validNumber(key,part?.getFieldValue('NUM'))
  })]
}
function pack(level,rows){
  // Keep old BB1 links byte-compatible. Escape non-ASCII in names so
  // accents, apostrophes and emoji round-trip through the same encoding.
  const ascii=JSON.stringify([level,rows]).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
  const token=prefix+btoa(ascii).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  if(token.length>32768)throw Error('El programa és massa llarg per copiar-lo.')
  return token
}
export const heartTest=pack(0,[['face',1]])
export const indicatorIdeas=[['dret',2],['esquerre',1]].map(([side,n])=>({
  name:'Intermitent '+side,
  rows:[['lights',n,3],['control_wait',.3],['lights',n,0],['control_wait',.3]]
}))
export const indicatorTest=pack(1,[
  ['control_repeat',3,indicatorIdeas.map(({name,rows})=>['routine',name,rows])]
])
export const pulseTest=pack(1,[['control_forever',[
  ['face',1],['control_wait',.5],['face',0],['control_wait',.5]
]]])
export const pulseCode='Z00E01W05E00W05'
export const logoTest=pack(1,[['control_repeat',6,[
  ['control_if_else',['touch',1],[['face',1]],[['face',2]]],
  ['control_wait',1]
]]])
// The downloadable image is checked against the blocks compiled by the editor.
export const logoCode='q01T02E01J01E02W10'.repeat(6)
// A statement block carries its own immutable copy of its instructions.
// Saving or deleting a different recipe never changes existing programs.
function named(row,next=''){
  return block('routine','<mutation recipe="'+pack(0,[row])+'"></mutation>',next)
}
export function routineXml(name,rows){
  const row=['routine',cleanName(name,32),rows]
  validateRows([row])
  return named(row)
}
export function readRoutine(token){
  const {rows}=decodeBlocks(token)
  if(rows.length!==1||rows[0][0]!=='routine')fail()
  return {name:cleanName(rows[0][1],32),rows:rows[0][2]}
}
export function rowsXml(rows){
  return validateRows(rows).body
}
export function encodeBlocks(workspace,level){
  // Invalid and disconnected stacks should be fixed in the original editor.
  compile(workspace)
  const rows=entries(workspace.getTopBlocks(false)[0].getNextBlock())
  const token=pack(level,rows)
  decodeBlocks(token)
  return token
}
export function decodeBlocks(raw){
  if(typeof raw!=='string'||raw.length>33792)fail()
  let source=raw.trim()
  if(/^https:\/\//i.test(source)){
    try{source=new URL(source).hash}catch{fail()}
    if(!['#cor','#placa','#batec','#intermitents'].includes(source)&&!source.startsWith(routePrefix))fail()
  }
  if(source==='#cor')source=heartTest
  if(source==='#batec')source=pulseTest
  if(source==='#placa')source=logoTest
  if(source==='#intermitents')source=indicatorTest
  const token=source.startsWith(routePrefix)?source.slice(routePrefix.length):source
  if(!/^BB1-[A-Za-z0-9_-]+$/.test(token)||token.length>32768)fail()
  let data
  try{data=JSON.parse(atob(token.slice(prefix.length).replaceAll('-','+').replaceAll('_','/')))}
  catch{fail()}
  if(!Array.isArray(data)||data.length!==2||!between(data[0],0,2))fail()
  const rows=data[1]
  const {body,count}=validateRows(rows)
  return {xml:program(body),level:data[0],count,token,rows}
}
function validateRows(rows){
  let count=0
  function sequence(rows,depth){
    if(depth>8||!Array.isArray(rows)||!between(rows.length,1,maxOrders))fail()
    return rows.reduceRight((after,row)=>make(row,depth,after),'')
  }
  function make(row,depth,next='',slot=''){
    if(++count>maxOrders*3||!Array.isArray(row)||typeof row[0]!=='string')fail()
    const id=row[0]
    if(id==='routine'){
      if(slot||row.length!==3||cleanName(row[1],32)!==row[1])fail()
      sequence(row[2],depth+1)
      return named(row,next)
    }
    if(!Object.hasOwn(shape,id))fail()
    if(id==='control_forever'&&(depth||next))fail()
    if(row.length!==shape[id].length+1||sensor(id)!==!!slot||id==='negate'&&slot!=='CONDITION')fail()
    const inner=shape[id].map((key,i)=>{
      const value=row[i+1]
      if(typeof key==='object'){
        if(!between(value,key.min,key.max))fail()
        return attr(key.name,value)
      }
      if(condition(key))return '<value name="'+key+'">'+make(value,depth,'',key)+'</value>'
      if(stack(key))return '<statement name="'+key+'">'+sequence(value,depth+1)+'</statement>'
      if(typeof value!=='number'||validNumber(key,value)===null)fail()
      return val(key,value)
    }).join('')
    return block(id,inner,next)
  }
  return {body:sequence(rows,0),count}
}
