// Local test server. No Bluetooth device or external service is needed.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {once} from 'node:events'

const root=resolve('dist')+sep
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.mp3':'audio/mpeg'}
const server=createServer(async (req,res)=>{
  try{
    const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
    const file=path===root.slice(0,-1)?root+'index.html':path
    if(!file.startsWith(root))throw Error()
    const bytes=await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(bytes)
  }catch{res.writeHead(404).end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
try{
  process.env.URL='http://127.0.0.1:'+server.address().port+'/'
  await import('./check.mjs')
  await import('./usb.check.mjs')
  await import('./cable.check.mjs')
  await import('./pairing.check.mjs')
  await import('./ipad.check.mjs')
  await import('./tablet.check.mjs')
  await import('./studio.check.mjs')
  await import('./examples.check.mjs')
  await import('./remote.check.mjs')
  await import('./live.check.mjs')
  await import('./learning.check.mjs')
  await import('./tutorials.check.mjs')
}finally{
  server.close()
}
