// PXT appends compressed project metadata (type 0E) after the Intel HEX EOF.
// Deliver only the standard image for DAPLink and keep source in the project.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=readFileSync('built/binary.hex','ascii').split(/\r?\n/).filter(Boolean)
const end=rows.indexOf(':00000001FF')
assert.ok(end>0)
for(const [i,row] of rows.entries()){
  assert.match(row,/^:(?:[A-Fa-f0-9]{2})+$/)
  const data=Buffer.from(row.slice(1),'hex')
  assert.equal(data.length,data[0]+5)
  assert.equal(data.reduce((s,v)=>s+v,0)%256,0)
  assert.ok(i>end?data[3]===14:[0,1,3,4,5].includes(data[3]))
}
writeFileSync('../web/BlaiBot.hex',rows.slice(0,end+1).join('\r\n')+'\r\n')
console.log(end+1,'Intel HEX records verified')
