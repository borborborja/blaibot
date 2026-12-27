// A scenario supplies readings only to the browser's normal simulator. The
// compiled program, receiver and manual slider values never contain a scenario.
// Audio peaks use tenths of simulated time, independent of reading or pausing.
export function trialPlayer(trial,onRead){
  if(!trial)return
  let soundFrom=-1
  const {values}=trial
  return {
    laps:trial.laps,
    read(cmd,n,ticks,round,part){
      const index=Math.max(0,(round||part?.loops[0]?.cycle||1)-1)
      const key=cmd==='h'||cmd==='C'?'line':cmd==='I'?'D':cmd
      let value=values[key]
      if(Array.isArray(value))value=value[Math.min(index,value.length-1)]
      if(key==='a'&&values.beats){
        value=values.beats.some(t=>t>soundFrom&&t<=ticks)?86:8
        soundFrom=ticks
      }
      // A child can add a new sensor in the workshop. Leave an unknown
      // reading to the normal controls, just as when using a blank program.
      if(value===undefined)return
      onRead?.(key,value,index)
      return key==='f'?Math.round(value*10):value
    }
  }
}

export function readingLabel(key,value){
  if(key==='line')return [1,2,4,8].map(bit=>value&bit?'●':'○').join(' ')
  if(key==='D')return value===100?'Sense eco':value+' cm'
  if(key==='q')return ['Botó A','Logo','Sacsejada','Esquerra','Dreta','Cara amunt','Cara avall'][value]||'En repòs'
  const unit={a:'So · %',b:'Llum · %',c:'· °C',d:'Front ·°',e:'Costat ·°',f:'· g',
    i:'Esq. · cm/s',j:'Dret · cm/s',k:'Esq. ·°',l:'Dret ·°',n:'Gris 2 · %',o:'Gris 3 · %',r:'Desviació ·'}
  return (unit[key]||'·').replace('·',value.toLocaleString('ca'))
}
