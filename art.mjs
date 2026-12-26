// Original inline illustrations so the workshop also works without a network.
const paths={
  down:'M6 9l6 6 6-6',
  folder:'M3 19V5a1 1 0 0 1 1-1h6l3 3h7a1 1 0 0 1 1 1v3M3 19l3-8h16l-3 9H4a1 1 0 0 1-1-1Z',
  disk:'M4 3h13l4 4v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 3v6h8V3M7 21v-8h10v8',
  piece:'M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 1 0-6Z',
  pencil:'m15 6 3 3M5 16 17 4a2 2 0 0 1 3 3L8 19l-5 2Z',
  more:'M5 12h.2M12 12h.2M19 12h.2',
  trash:'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
  copy:'M8 8h13v13H8zM15 5V3H3v12h2',
  grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  blocks:'M3 13h8v8H3z M13 13h8v8h-8z M8 3h8v8H8z',
  usb:'M12 19V3m-3 3 3-4 3 4m-3 8 6-4V8m-6 9-6-4v-3 M16 6h4v3h-4z M8 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M14 20a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  chip:'M5 5h14v14H5z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 10v1m6-1v1m-6 3q3 3 6 0',
  star:'m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
  play:'M6 4v16l14-8z', stop:'M5 5h14v14H5z', close:'m6 6 12 12M6 18 18 6',
  pause:'M7 5h2v14H7zM15 5h2v14h-2z', step:'M4 5v14l11-7zM19 5v14',
  plus:'M5 12h14M12 5v14',undo:'M4 4v7h7M4 11c5-10 17-6 17 2 0 5-4 8-9 8',
  reset:'M4 3v6h6M4 9a9 9 0 1 1 0 7',
  check:'m4 12 5 5L20 6',
  hint:'M9 18h6M10 21h4 M9 15c0-3-4-3-4-7a7 7 0 1 1 14 0c0 4-4 4-4 7',
  bluetooth:'m5 5 13 12-6 5V2l6 5L5 19',
  upload:'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',
  remote:'M8 5h8c3 0 4 3 5 7l1 5a2 2 0 0 1-3.5 2l-3-3h-7l-3 3A2 2 0 0 1 2 17l1-5c1-4 2-7 5-7ZM6 10h4M8 8v4m7-1h.1m2-2h.1',
  signal:'M12 5a7 7 0 0 1 7 7m-14 0a7 7 0 0 1 7-7m0 4a3 3 0 0 1 3 3m-6 0a3 3 0 0 1 3-3m0 4v7m-2 0h4',
  up:'M12 21V4m-8 8 8-8 8 8',
  curve:'M18 21v-6a9 9 0 0 0-9-9H4m5 5L4 6l5-5',
  sonar:'M12 12h.01M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
  sound:'M3 10v4h4l5 4V6l-5 4zM16 9q3 3 0 6m3-9q6 6 0 12',
  sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  center:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  pane:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M14 4v16m3.5-12v8',
  wider:'M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7',
  smaller:'M20 4l-6 6m6 0h-6V4M4 20l6-6m-6 0h6v6',
  meter:'M4 18a10 10 0 1 1 16 0M12 14l5-6M13.5 14a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'
}
export function icon(name){
  const fill=name==='star'?'#ffcd45':['play','stop'].includes(name)?'currentColor':'none'
  return '<svg class="icon" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
}
const ink='#142f4d'
const spark=(x,y,n=1,fill='#ffcb32')=>'<path transform="translate('+x+' '+y+') scale('+n+')" fill="'+fill+'" d="M0-15Q2-2 13 0 2 2 0 15-2 2-13 0-2-2 0-15Z"/>'
const flag='<path stroke="#193650" stroke-width="6" stroke-linecap="round" d="M1 1v121"/><path fill="#fff" d="M4 2h60v45H4z"/><path fill="#23374f" d="M4 2h15v15H4zm30 0h15v15H34zM19 17h15v15H19zm30 0h15v15H49zM4 32h15v15H4zm30 0h15v15H34z"/>'
const botFace=`<g stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
 <path d="M70 31V11"/><circle cx="70" cy="10" r="7" fill="#ffb926"/>
 <rect x="3" y="46" width="134" height="33" rx="10" fill="#e99721"/>
 <rect x="13" y="24" width="114" height="74" rx="24" fill="#ffc941"/>
 <path d="M23 47q0-13 16-14h28" fill="none" stroke="#fff3ac"/>
 <rect x="25" y="40" width="90" height="46" rx="18" fill="${ink}"/>
 <g stroke="#86f7ed" stroke-width="8"><path d="M49 55v11M91 55v11"/></g>
 <path d="M62 69q8 9 16 0" stroke="#fff" fill="none" stroke-width="4"/>
</g>`
export const brand='<svg viewBox="0 0 140 104" aria-hidden="true">'+botFace+'</svg>'
const robot=`<g stroke="${ink}" stroke-width="5" stroke-linejoin="round">
 <rect x="0" y="105" width="38" height="56" rx="13" fill="#294968"/>
 <rect x="106" y="105" width="38" height="56" rx="13" fill="#294968"/>
 <path fill="#e6901f" d="M22 97h97l9 23v15q0 12-12 12H29q-12 0-12-12v-15z"/>
 <rect x="16" y="99" width="112" height="37" rx="15" fill="#ffcc41"/>
 <g fill="#fafdea" stroke-width="4"><circle cx="37" cy="118" r="10"/><circle cx="107" cy="118" r="10"/></g>
 <path d="M60 116h23" stroke-linecap="round"/>
 <path d="M4 125h9m-9 13h9m117-13h10m-10 13h10" stroke="#54718c" stroke-width="3"/>
 </g>${botFace}`
const cloud='<path fill="white" opacity=".92" d="M0 26q0-15 17-15Q31-12 53 7q16-3 21 11 11 0 11 8Z"/>'
export const landscape=`<svg viewBox="0 0 540 252" aria-hidden="true" class="landscape">
 <circle cx="328" cy="117" r="96" fill="#ffdf81"/>
 <g transform="translate(57 45) scale(.8)">${cloud}</g><g transform="translate(383 28)">${cloud}</g>
 <path fill="#9adfcb" d="M0 198Q52 178 112 139T249 149Q339 183 412 121T600 145V260H0Z"/>
 <path fill="#55c8a9" d="M0 220Q107 126 237 176T440 176Q517 147 612 187V260H0Z"/>
 <path fill="#a2e3a9" d="M0 216Q125 185 252 200T590 186V260H0Z"/>
 <path fill="#57979a" d="M-50 260Q100 154 580 202V236Q296 195 92 268Z"/>
 <path d="M0 253Q140 177 580 219" fill="none" stroke="#fef9dc" stroke-width="4" stroke-dasharray="23 18"/>
 <g transform="translate(423 77) scale(.98)">${flag}</g>
 <ellipse cx="273" cy="223" rx="109" ry="12" fill="#143d54" opacity=".2"/>
 <g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M125 124h55m-85 20h60m-19 20h44"/></g>
 <g transform="translate(183 39) rotate(-7 70 100) scale(1.14)">${robot}</g>
 ${spark(138,89)}${spark(373,112,1.1,'white')}${spark(162,62,.7,'white')}${spark(395,138,.6,'#ffe577')}
 <g stroke="#1b9970" stroke-width="4" stroke-linecap="round" fill="none"><path d="m457 243-6-10m11 10 4-13m6 14 6-8M83 214l-7-8m12 7 3-10"/></g>
</svg>`
const colours=['#d8f3ed','#ffe0e8','#fff0bc','#e8e2ff','#d7ecff','#ffdfcb','#cdf2e2','#f8defb','#dbe3ff','#ffe8cb']
const led=(diagonal)=>Array.from({length:25},(_,i)=>{
 const on=diagonal?i%6===0:'0101011111111110111000100'[i]==='1'
 return '<rect width="11" height="11" rx="3" x="'+(i%5*15-35.5)+'" y="'+(Math.floor(i/5)*15-35.5)+'" fill="'+(on?(diagonal?'#77f9d3':'#ff5876'):'#395672')+'"/>'
}).join('')
const note='<path d="M0 0v-39l32-9v38" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke="#633cc8" fill="none"/><g fill="#633cc8"><ellipse rx="11" ry="8" cx="-7"/><ellipse rx="11" ry="8" cx="25" cy="-10"/></g>'
const wave='<path fill="none" stroke="#1e6fa5" stroke-width="6" stroke-linecap="round" d="M0 0q11 11 0 22m12-32q21 21 0 42m12-52q31 31 0 62"/>'
function motif(scene){
  switch(scene){
  case 'flag':return '<g transform="translate(-8 -45) scale(.8)">'+flag+'</g><g transform="translate(-81 -39) scale(.56)">'+robot+'</g>'
  case 'heart':case 'pixels':return '<g transform="rotate(-8)"><rect x="-45" y="-45" height="90" width="90" rx="16" fill="'+ink+'"/>'+led(scene==='pixels')+'</g>'
  case 'traffic':return '<g transform="translate(-22 0) rotate(7)"><rect x="-25" y="-49" width="50" height="98" rx="14" fill="'+ink+'"/><circle cy="-29" r="11" fill="#ff6574"/><circle r="11" fill="#ffc234"/><circle cy="29" r="12" fill="#3fd795"/></g><g transform="translate(28 19) scale(.77)">'+note+'</g>'
  case 'dance':return '<g transform="translate(-48 -48) rotate(-12 36 40) scale(.6)">'+robot+'</g><g transform="translate(55 -3) scale(.7)">'+note+'</g>'
  case 'radar':return '<g transform="translate(-74 -34) scale(.6)">'+botFace+'</g><g transform="translate(21 -13)">'+wave+'</g><rect x="67" y="-30" width="19" height="60" rx="5" fill="#ff8369" stroke="'+ink+'" stroke-width="4"/>'
  case 'sound':return '<g transform="translate(-28 -13) scale(-1 1)">'+wave+'</g><g transform="translate(28 -13)">'+wave+'</g><g stroke="#142f4d" stroke-width="5" fill="#ff745e"><rect x="-14" y="-34" width="28" height="48" rx="14"/><path fill="none" stroke-linecap="round" d="M-23 2a23 23 0 0 0 46 0M0 26v14m-12 0h24"/></g>'
  case 'road':return '<path d="M-70 65Q30 8-25-3T32-62" stroke-width="35" stroke="#32536c" fill="none"/><path d="M-70 65Q30 8-25-3T32-62" stroke-width="3" stroke="white" stroke-dasharray="9 7" fill="none"/><g transform="translate(3 -17) scale(.38)">'+flag+'</g>'
  case 'moon':return '<path d="M10-44a44 44 0 1 0 34 62A45 45 0 0 1 10-44Z" fill="#ffca43" stroke="'+ink+'" stroke-width="4"/>'+spark(34,-19,1.3,'#5964b5')
  case 'rescue':return '<g transform="translate(-60 -46) scale(.58)">'+robot+'</g><g transform="translate(46 10) rotate(8)"><rect x="-28" y="-26" height="52" width="56" rx="10" fill="#f06457" stroke="'+ink+'" stroke-width="4"/><path stroke="white" stroke-width="9" d="M0-15v30M-15 0h30"/></g>'
  }
}
export function tile(project,i){
  return `<div class="tile" style="background:${colours[i]}">
  <svg viewBox="-170 -62 340 124" aria-hidden="true">
   <path d="M-185 75Q-75-50 20 31T208 2" stroke="white" stroke-width="2" stroke-dasharray="7 7" fill="none"/>
   <circle r="74" fill="white" opacity=".27"/>${spark(-101,1,.86,'white')}${spark(98,-17,.94,'white')}${spark(82,22,.55)}
   ${motif(project.scene)}
  </svg></div>`
}
