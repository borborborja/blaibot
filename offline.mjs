// Bundle the browser build, firmware, fonts, Blockly images and notices into one offline file.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'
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
const html=text('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="app.js"></script>',()=>'<script>'+js+'</script>')
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices+'</script></body>')
writeFileSync('dist/BlaiBot.html',html)
console.log('BlaiBot.html',Buffer.byteLength(html),'bytes')
