// Bundle the browser build, firmware, fonts, Blockly images and notices into one offline file.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'
import {createHash} from 'node:crypto'
import {scripts} from './narration.mjs'
import {programHex} from './receiver.mjs'
import {logoCode,pulseCode} from './transfer.mjs'
import assert from 'node:assert/strict'
const text=name=>readFileSync('dist/'+name,'utf8')
function data(file){
  const type={'.svg':'image/svg+xml','.png':'image/png','.cur':'image/x-icon','.woff2':'font/woff2'}[extname(file)]
  assert.ok(type,file)
  return 'data:'+type+';base64,'+readFileSync('dist/'+file).toString('base64')
}
const css=text('style.css').replace('url(nunito.woff2)','url('+data('nunito.woff2')+')')
// The pinned Blockly version constructs URLs dynamically from pathToMedia.
// Rewrite only resource expressions and fail if a dependency update changes their shape.
let js=text('app.js')
const media=name=>data('media/'+name)
const replace=(pattern,replacement)=>{
  const updated=js.replace(pattern,replacement)
  assert.notEqual(updated.length,js.length,'Missing Blockly asset '+pattern)
  js=updated
}
replace(/<<<PATH>>>\/([\w.-]+\.(?:png|cur|svg))/g,(_,name)=>media(name))
replace(/this\.workspace\.options\.pathToMedia\+\w{1,32}\.url/g,JSON.stringify(media('sprites.png')))
replace(/\w{1,32}\.options\.pathToMedia\+"(repeat|green-flag|rotate-left|rotate-right)\.svg"/g,(_,name)=>JSON.stringify(media(name+'.svg')))
replace(/\x60\$\{\w{1,32}\}(zoom-(?:in|out|reset)\.svg)\x60/g,(_,name)=>JSON.stringify(media(name)))
js=js.replace(/<\/script/gi,'<\\/script')
const notices=readdirSync('dist').filter(name=>name.endsWith('.txt')).sort().map(name=>name+'\n'+text(name)).join('\n\n')
// The web version loads just the requested clip. The single file carries its own
// copies, plus a build-time check that narration and visible lessons still agree.
const catalogue=JSON.parse(text('voice/index.json'))
const names=Object.keys(scripts).sort()
assert.deepEqual(Object.keys(catalogue).sort(),names,'Revisa el catàleg de veus amb tools/voice.py')
assert.deepEqual(readdirSync('web/voice').sort(),['index.json',...names.map(n=>n+'.mp3')].sort())
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const recordings=names.map(key=>{
  assert.match(key,/^[a-z0-9-]+$/)
  const clip=readFileSync('dist/voice/'+key+'.mp3')
  assert.equal(hash(scripts[key]),catalogue[key].text,'Actualitza el guió de veu '+key)
  assert.ok(clip.length>4000&&clip.toString('ascii',0,3)==='ID3','MP3 incorrecte '+key)
  assert.equal(hash(clip),catalogue[key].mp3,'Àudio incorrecte '+key)
  return '<script type="audio/mpeg" id="voice-'+key+'">data:audio/mpeg;base64,'+clip.toString('base64')+'</script>'
}).join('')
console.log(names.length,'àudios verificats')
const html=text('index.html')
  .replace(/<link rel="stylesheet" href="style\.css(?:\?v=[0-9.]+)?">/,()=>'<style>'+css+'</style>')
  .replace(/<script src="app\.js(?:\?v=[0-9.]+)?"><\/script>/,()=>recordings+'<script>'+js+'</script>')
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices+'</script></body>')
assert.ok(html.includes('id="voice-welcome"')&&html.includes('<style>'+css.slice(0,40)))
writeFileSync('dist/BlaiBot.html',html)
writeFileSync('dist/BlaiBot-cor.hex',await programHex(readFileSync('dist/BlaiBot.hex'),'E01'))
writeFileSync('dist/BlaiBot-placa.hex',await programHex(readFileSync('dist/BlaiBot.hex'),logoCode))
writeFileSync('dist/BlaiBot-batec.hex',await programHex(readFileSync('dist/BlaiBot.hex'),pulseCode))
console.log('BlaiBot.html',Buffer.byteLength(html),'bytes')
