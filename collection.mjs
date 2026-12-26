import {cleanName,routineXml} from './transfer.mjs'

// One key per item avoids rewriting the whole collection or losing an
// unrelated program when two tabs are open. Never store chooser permissions.
const root='blaiShelf1.'
export const sameName=(a,b)=>a.toLocaleLowerCase('ca')===b.toLocaleLowerCase('ca')
const newId=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')
const unavailable='El navegador no permet desar. Descarrega una còpia del programa per conservar-lo.'
const changed='Aquesta còpia ha canviat en una altra pestanya. Torna a obrir la llista o desa amb un altre nom.'
function check(kind,item){
  if(!item||!/^([a-f0-9]{32})$/.test(item.id)||!Number.isSafeInteger(item.time)||
     typeof item.rev!=='string'||cleanName(item.name,kind==='block'?32:40)!==item.name)throw Error()
  if(kind==='block')routineXml(item.name,item.rows)
  else if(typeof item.xml!=='string'||!item.xml.startsWith('<xml')||![0,1,2].includes(item.level))throw Error()
  return item
}
export function collection(kind){
  const prefix=root+kind+'.'
  function get(id){
    if(!id)return null
    const raw=localStorage.getItem(prefix+id)
    if(!raw)return null
    const item=check(kind,JSON.parse(raw))
    if(item.id!==id)throw Error()
    return item
  }
  function all(){
    const items=[]
    let problem=''
    try{
      for(const key of Object.keys(localStorage))if(key.startsWith(prefix)){
        try{
          const item=get(key.slice(prefix.length))
          if(item)items.push(item)
        }catch{problem='Hi ha una còpia que no s’ha pogut llegir. Les altres continuen disponibles.'}
      }
    }catch{problem=unavailable}
    return {items:items.sort((a,b)=>b.time-a.time),problem}
  }
  function current(old){
    if(old&&get(old.id)?.rev!==old.rev)throw Error(changed)
  }
  function put(value,old){
    const name=cleanName(value.name,kind==='block'?32:40)
    if(all().items.some(x=>x.id!==old?.id&&sameName(x.name,name)))throw Error('Aquest nom ja està ocupat. Prova’n un altre.')
    const item={...value,name,id:old?.id||newId(),time:Date.now(),rev:newId()}
    check(kind,item)
    try{
      current(old)
      const data=JSON.stringify(item)
      localStorage.setItem(prefix+item.id,data)
      if(localStorage.getItem(prefix+item.id)!==data)throw Error(changed)
    }catch(error){
      if(error.message===changed)throw error
      if(error.name==='QuotaExceededError')throw Error('No hi ha prou espai. Descarrega el programa i allibera espai abans de tornar-ho a provar.')
      throw Error(unavailable)
    }
    return item
  }
  function remove(old){
    try{
      current(old)
      localStorage.removeItem(prefix+old.id)
    }catch(error){throw error.message===changed?error:Error(unavailable)}
  }
  function suggest(base){
    const items=all().items
    const max=kind==='block'?32:40
    const stem=base.replace(/ (?:[1-9]\d*)$/,'')
    let name=base.slice(0,max)
    for(let i=2;items.some(item=>sameName(item.name,name));i++)
      name=stem.slice(0,max-1-String(i).length).trim()+' '+i
    return name
  }
  return {all,put,remove,suggest,prefix}
}
export const programs=collection('program')
export const customs=collection('block')
