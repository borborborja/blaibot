// The workshop, lessons, voice catalogue and downloadable programs share these
// ordinary BB1 rows. There is no separate interpreter for the examples.
import {indicatorIdeas,rowsXml} from './transfer.mjs'
import {program} from './lessons.mjs'

export const topics={
  motor:'Moviment',lights:'Llums i so',track:'Línia negra',sound:'Palmades',
  sonar:'Sonar',wheels:'Rodes',board:'Micro:bit',mission:'Missions'
}
export const examples=[]
export const exampleById=new Map()
export const exampleXML=example=>program(rowsXml(example.rows))
export const lessonLink=example=>'#tutorial/exemple/'+example.id
export const exampleLink=example=>'#exemple/'+example.id
function level(tier){
  return (id,topic,title,goal,rows,quiz,reason,challenge,trials=[],options={})=>{
    if(exampleById.has(id)||!topics[topic])throw Error('Exemple duplicat o sense tema: '+id)
    const index=examples.length
    const [question,yes,no]=quiz.split('|')
    const correct=(index%4===0||index%4===3)?1:0
    const example={id,topic,title,goal,rows,question,correct,answers:correct?[no,yes]:[yes,no],
      steps:reason.split('|'),challenge,trials,tier,index,...options}
    examples.push(example)
    exampleById.set(id,example)
  }
}
const first=level(0),next=level(1),pro=level(2)
const wait=t=>['control_wait',t], stop=['S']
const drive=(op,power,time)=>[[op,power],wait(time),stop]
const forward=(t=.4,p=28)=>drive('F',p,t),back=(t=.3,p=22)=>drive('B',p,t)
const repeat=(n,...body)=>['control_repeat',n,body]
const forever=(...body)=>['control_forever',body]
const iff=(test,a,b)=>b?['control_if_else',test,a,b]:['control_if',test,a]
const not=test=>['negate',test]
const call=(name,...rows)=>['routine',name,rows]
const face=n=>['face',n],note=n=>['note',n],flash=n=>['flash',n]
const light=(rgb,side=0)=>['lights',side,rgb],under=(rgb,side=0)=>['under',side,rgb]
const sonar=n=>['sonar',n],line=n=>['line',n],pattern=n=>['pattern',n]
const sound=['hear',55],logo=['touch',1],dark=not(['bright',35])
const trial=(label,values,laps=1)=>({label,values,laps})
const echo=(label,cm,laps)=>trial(label,{D:cm},laps)
const road=(label,bits,laps)=>trial(label,{line:bits},laps)
const signal=(label,...beats)=>trial(label,{beats})
const dayNight=[trial('Fosc',{b:12}),trial('Llum',{b:75}),trial('Al límit',{b:35})]
const byHand=[trial('Amb el dit',{q:1}),trial('Sense tocar',{q:-1})]
const nearFar=[echo('A 12 cm',12),echo('A 45 cm',45),echo('Sense eco',100)]
const pulse=[signal('1 palmada',1),signal('2 palmades',1,5),trial('Soroll seguit',{a:80}),signal('Silenci'),
  signal('Massa juntes',1,2),signal('Sense pausa',1,2,3)]
const blink=(color,t=.3)=>[light(color),wait(t),light(0),wait(t)]

// 01–12. Start with a visible cause and effect, without nested control blocks.
first('walk','motor','Primer viatge','Avança durant un segon i frena.',
  [...forward(1,35)],
  'Què deixa temps a les rodes per girar?|L’espera|L’aturada',
  'Avança engega les dues rodes al 35 %.|Durant l’espera els motors continuen en marxa.|Atura talla el moviment al cap d’un segon.',
  'Prova mig segon amb la mateixa força. Com canvia el rastre?')

next('marxa-enrere','motor','Marxa enrere','Encén els fars vermells i recula un tros curt.',
  [flash(0),...back(.5),flash(7)],
  'Cap on es mou quan els fars són vermells?|Cap enrere|Cap endavant',
  'El vermell avisa abans de moure les rodes.|Retrocedeix fa girar els dos motors al revés.|Primer para i després apaga els fars.',
  'Canvia només el color de l’avís. Prepara espai lliure darrere del cotxe.')

first('semafor','lights','El semàfor','Espera el verd abans de sortir.',
  [flash(0),wait(.7),flash(3),wait(.5),flash(1),...forward(.7),flash(0)],
  'Quin color es veu mentre avança?|Verd|Groc',
  'Durant el vermell i el groc no hi ha cap ordre de moviment.|Després del verd s’engeguen les rodes.|En arribar, el programa para i recupera el vermell.',
  'Allarga l’espera del vermell. Canvia també la distància recorreguda?')

first('dues-velocitats','motor','Canvi de marxa','Recorre dos trams iguals de temps a velocitats diferents.',
  [flash(2),['F',22],wait(.6),flash(1),['F',42],wait(.6),stop],
  'En quin tram avança més al simulador?|En el verd|En el blau',
  'El blau acompanya una potència baixa.|El verd coincideix amb una ordre més potent.|Totes dues esperes duren el mateix. Així podem comparar les potències.',
  'Iguala les dues potències. Quina dada podries canviar per fer més llarg el tram blau?')

first('cantonada','motor','Gira a la cantonada','Prova un gir sobre l’eix entre dues rectes.',
  [...forward(.6),...drive('R',35,.5),...forward(.6)],
  'Què fan les rodes durant el gir sobre l’eix?|Giren en sentits oposats|Totes dues avancen',
  'La primera recta situa el cotxe a la cantonada.|Durant el gir, una roda avança i l’altra retrocedeix.|La segona recta segueix la nova orientació.',
  'Ajusta el temps del gir fins que les rectes semblin perpendiculars. Torna a ajustar-lo al terra real.')

first('ziga-zaga','motor','Ziga-zaga','Enllaça un gir a cada costat.',
  [...drive('L',25,.3),...forward(.5),...drive('R',25,.3),...forward(.5)],
  'Si els dos girs es compensen, com acaba orientat?|Com al principi|En sentit contrari',
  'El gir esquerre canvia la direcció.|El primer avanç separa els dos girs.|El gir dret desfà el canvi d’orientació però no el camí ja fet.',
  'Duplica només el temps del segon gir. Dibuixa abans on creus que acabarà.')

next('aparca','motor','Aparca al garatge','Entra de cul després d’un gir curt.',
  [flash(1),...forward(.5),...drive('L',30,.5),flash(0),...back(.5),face(2)],
  'Quan apareix el somriure?|Després de parar|Al principi del gir',
  'El verd marca l’aproximació.|El gir decideix per on entrarà la part del darrere.|La marxa enrere acaba abans del somriure.',
  'Dibuixa una plaça amb cinta. Ajusta un sol temps cada vegada, amb espai darrere.')

first('fre','lights','Llum de fre','Diferencia frenar de canviar el color dels fars.',
  [flash(1),['F',26],wait(.4),flash(0),wait(.4),stop,wait(.5),flash(7)],
  'El cotxe frena just quan els fars passen a vermell?|No, encara avança una mica|Sí, al mateix instant',
  'El primer avanç es manté mentre canvia el color.|La segona espera passa amb els fars vermells i els motors encesos.|Només el bloc d’aturada frena.',
  'Mou l’aturada just abans del vermell. En quin moment s’acaba ara el rastre?')

next('anada-tornada','motor','Anada i tornada','Torna al punt de sortida sense girar el cotxe.',
  [...forward(.7,27),wait(.4),...back(.7,27),face(1)],
  'Quin bloc permet tornar sense girar el morro?|Retrocedeix|Gira a la dreta',
  'El primer tram va endavant i s’atura.|L’espera entre els dos moviments és una pausa amb les rodes quietes.|La tornada inverteix el sentit amb el mateix temps i potència.',
  'Canvia la durada de la tornada. Sobre el terra, comprova si rellisquen les rodes.')

first('lights','lights','Llums i so','Relaciona dos canvis de color amb dos sons curts.',
  [flash(2),face(1),note(0),wait(.2),flash(4),note(4)],
  'Què canvia en sonar el segon avís?|El color dels fars|La imatge del cor',
  'Els fars es posen blaus i la pantalla mostra un cor.|El primer avís i l’espera separen els dos colors.|Els fars canvien a lila i el cor es manté.',
  'Canvia el cor per una cara i afegeix un bloc que buidi la pantalla al final.')

first('balisa','lights','Balisa d’emergència','Fes dos flaixos amb una pausa fosca.',
  [flash(3),wait(.2),flash(7),wait(.3),flash(3),wait(.2),flash(7)],
  'Què permet distingir els dos flaixos?|La pausa amb els fars apagats|Repetir dues vegades el mateix color sense esperar',
  'Cada encesa necessita temps per ser visible.|L’apagada del mig separa els flaixos.|L’última apagada deixa el cotxe a les fosques.',
  'Afegeix un tercer flaix més llarg. Pots fer que només el segon sigui blau?')

first('repartidor','mission','Un paquet a cada casa','Fes dues parades i avisa amb un dibuix diferent.',
  [...forward(.5),face(1),wait(.6),face(0),...forward(.5),face(2),wait(.6)],
  'Quina imatge veu la segona casa?|Un somriure|Un cor',
  'Primer avança i entrega un cor amb el cotxe quiet.|Buida la pantalla abans de sortir cap a la segona casa.|El segon tram acaba amb un somriure.',
  'Afegeix una tercera casa amb una fletxa. Atura les rodes abans de mostrar-la.')


// 13–36. Repetition and decisions. Every loop with motion stops in its body.
const [right,left]=indicatorIdeas.map(i=>call(i.name,...i.rows))
const simpleTrack=iff(line(2),[iff(line(3),[['F',28]],[['G',26]])],
  [iff(line(3),[['H',26]],[stop])])
const paths=[road('Al centre',6),road('A l’esquerra',2),road('A la dreta',4),road('Fora de pista',0)]
const simpleSonar=iff(sonar(20),[light(1),stop],[light(2),['F',24]])
const leftFlash=light(3,1),rightFlash=light(3,2)
const stopRed=[stop,light(1)]
const white=light(7)

next('indicators','lights','Intermitents','Alterna els dos fars amb blocs propis.',
  [repeat(3,right,left)],
  'Quants flaixos veuràs en tres voltes?|Sis|Tres',
  'Cada bloc rosa encén un sol far, espera, l’apaga i torna a esperar.|En una volta hi ha un flaix dret i un d’esquerre.|Tres voltes amb dos flaixos cadascuna fan sis flaixos.',
  'Al taller, toca Intermitent dret. Allarga només la primera espera i compara els dos fars.')

next('forever','lights','Cor sense fi','Fes bategar el cor fins que decideixis parar.',
  [forever(face(1),wait(.5),face(0),wait(.5))],
  'Què fa que el cor torni a aparèixer?|Per sempre torna al principi de la volta|El bloc de pantalla buida',
  'Mig segon encès i mig segon apagat fan un segon.|Per sempre torna a la primera peça de dins.|La simulació del taller continua fins que l’atures. A la placa pots prémer B.',
  'Canvia les dues esperes mantenint un segon en total. Pots tenir el cor més estona encès que apagat?',[],{laps:2})

next('minute','lights','Un minut','Construeix un rellotge amb dues imatges.',
  [repeat(30,face(1),wait(1),face(2),wait(1))],
  'Quantes esperes d’un segon hi ha en trenta voltes?|Seixanta|Trenta',
  'En cada volta hi ha dues esperes d’un segon.|Trenta vegades dos fan seixanta segons programats.|La guia mostra les dues primeres voltes. El taller les executa totes.',
  'Fes que duri deu segons canviant només el nombre de voltes.',[],{previewTicks:40})

next('quadrat','motor','El repte del quadrat','Repeteix quatre rectes i quatre girs.',
  [repeat(4,...forward(.7,30),...drive('R',25,1.5))],
  'Quants girs fa incloent el de l’última cantonada?|Quatre|Tres',
  'Un costat és un avanç seguit d’una aturada.|Un gir prepara el costat següent.|Quatre girs iguals només tanquen el quadrat si cadascun és d’un quart de volta.',
  'Ajusta el temps de gir de dècima en dècima. El terra i la bateria fan variar el resultat.')

next('corbes','motor','Corba o gir?','Compara dues maneres de canviar de direcció.',
  [light(4),...drive('G',32,1.2),light(3),...drive('L',32,.4)],
  'En quin tram avança mentre gira?|A la corba blava|Al gir groc sobre l’eix',
  'Durant la corba blava totes dues rodes avancen, però l’esquerra va més lenta.|Durant el gir groc les rodes van en sentits oposats.|Canvia l’orientació sense dibuixar un altre arc.',
  'Canvia els dos blocs de l’esquerra pels de la dreta i compara els rastres.')

next('essa','motor','L’essa de dos colors','Combina dues corbes de sentit contrari.',
  [light(4),repeat(3,...drive('G',38,.5)),light(2),repeat(3,...drive('H',38,.5)),light(0)],
  'Com pots invertir la corba?|Canviant quina roda va més lenta|Canviant el color',
  'En els tres primers trams blaus la roda esquerra va més lenta.|En els tres trams verds la roda dreta va més lenta.|El cotxe acaba apuntant cap on mirava al principi, però s’ha desplaçat cap a un costat.',
  'Inverteix l’ordre de les corbes. Cap a quin costat es desplaça ara?')

next('gir-avisat','motor','Avisa abans de girar','Coordina l’intermitent i el gir.',
  [...forward(.4),left,['L',28],left,stop,light(0)],
  'Quan gira el cotxe?|Durant el segon flaix|Durant el primer flaix',
  'En el primer flaix el cotxe és quiet.|El gir comença just abans de tornar a cridar l’intermitent.|Les esperes de dins del segon flaix també donen temps a les rodes per girar.',
  'Allarga la pausa fosca del segon bloc rosa. A més del ritme, què canvia?')

next('radar','sonar','Radar de tres colors','Mostra la distància sense encendre els motors.',
  [forever(iff(sonar(12),[light(1)],[iff(sonar(30),[light(3)],[light(2)])]),wait(.2))],
  'Amb un objecte a dotze centímetres, quin color surt?|Groc|Vermell',
  'La primera pregunta és si la distància és menor que dotze.|Si és exactament dotze, passa a la segona comparació, amb trenta.|Sense eco cap comparació es compleix. El verd sol no demostra que el camí sigui lliure.',
  'Prova onze, dotze i tretze centímetres. Quan canvia el color?',
  [echo('A 11 cm',11),echo('A 12 cm',12),echo('A 13 cm',13),echo('A 30 cm',30),echo('Sense eco',100)])

next('frena','sonar','Frena davant la capsa','Comprova la distància abans de cada avanç curt.',
  [repeat(8,simpleSonar,wait(.2),stop)],
  'Si la capsa s’acosta, quan se n’adona?|A la pròxima lectura del sonar|A mig bloc d’espera',
  'Una lectura per sota de vint atura el cotxe i posa els fars vermells.|Altrament fa un tram curt en verd.|Entre lectures passen dues dècimes. El sonar pot perdre objectes, així que deixa marge.',
  'Prova amb dinou i vint centímetres. Augmenta després el llindar i compara.',
  [echo('Capsa en moviment',[50,32,28,20,19,15,12,10]),echo('A 19 cm',19),echo('A 20 cm',20),...nearFar])

next('esquiva','sonar','Esquiva la paret','Decideix entre avançar i girar sobre l’eix.',
  [repeat(6,iff(sonar(22),[light(3),...drive('R',25,.3)],[light(2),...forward(.3,24)]))],
  'Si veu la paret en dues lectures seguides, què fa?|Dos girs|Un gir i un avanç obligatori',
  'El sonar mira davant, sense comparar els costats.|Quan la paret és a prop, gira sempre cap a la dreta.|En acabar cada gir torna a mirar abans de moure’s.',
  'Canvia el sentit del gir i prova els dos costats en un espai sense obstacles laterals.',nearFar)

next('distancia','sonar','Mantén la distància','Busca una franja intermèdia amb tres decisions.',
  [repeat(5,iff(sonar(12),[light(1),...back(.2)],
    [iff(sonar(26),[light(2),stop,wait(.2)],[light(4),...forward(.2,22)])]))],
  'Què fa si detecta un objecte a divuit centímetres?|Es queda quiet|Retrocedeix',
  'Si és molt a prop, recula un pas curt.|Entre dotze i vint-i-cinc es queda quiet.|A partir de vint-i-sis o sense eco, avança. El sonar no mira enrere.',
  'Eixampla la zona quieta canviant un límit. Deixa espai davant i darrere.',
  [echo('A 8 cm',8),echo('A 18 cm',18),echo('A 32 cm',32)])

next('line','track','Pista de línia','Entén per què una sola lectura fa girar el cotxe.',
  [repeat(8,iff(line(2),[['G',35]],[['H',35]]),wait(.2))],
  'Quin sensor decideix aquesta corba?|Només el dos|La suma dels quatre',
  'A cada volta consulta el canal dos.|Si està actiu, fa corba a l’esquerra. Si no, a la dreta.|Amb un sol canal no sap si ha perdut la pista. És una prova de correcció.',
  'Marca el dos i després afegeix el tres. Canvia la decisió?',paths)

pro('ulls','track','Quatre ulls, quatre punts','Comprova els sensors de línia amb les rodes quietes.',
  [forever(face(0),...[1,2,3,4].map(ch=>iff(line(ch),[['pixel',ch-1,2]])),wait(.2))],
  'Si només el segon i el tercer veuen la cinta, quants punts s’encenen?|Dos|Quatre',
  'Primer esborra els punts de la lectura anterior.|Cada sensor actiu dibuixa un punt a la seva columna, del primer al quart.|Mou una cinta negra sota el frontal. Comprova l’ordre i el contrast abans de fer rodar el cotxe.',
  'Compara el fons clar i la cinta. Si no canvien els punts, calibra els sensors de línia del Cutebot Pro.',
  [road('Centre',6),road('Primer',1),road('Quart',8),road('Tots',15),road('Cap',0),road('Segon',2),road('Tercer',4)])

next('dos-ulls','track','Entre dos sensors','Segueix la cinta amb els dos sensors del mig.',
  [forever(simpleTrack,wait(.1),stop)],
  'Què fa si cap dels dos sensors centrals està actiu?|Para|Tria una direcció a l’atzar',
  'Amb el dos i el tres actius va recte.|Amb només el dos, fa corba a l’esquerra. Amb només el tres, a la dreta.|Si perd tots dos, para. Torna a mirar al cap d’una dècima.',
  'Desplaça la cinta cap als extrems. Quina informació li falta per recuperar-la?',paths)

next('pas-zebra','track','El pas de zebra','Detecta una franja ampla amb els dos extrems.',
  [forever(iff(line(1),[iff(line(4),[light(1),face(4)],[light(3),face(0)])],[light(2),face(0)]),wait(.2))],
  'Amb el primer i el quart actius, què apareix?|Una creu|Un somriure',
  'La primera pregunta mira l’extrem esquerre.|Només si és actiu consulta l’altre extrem.|Si tots dos ho són, dibuixa la creu. Els sensors del mig encara no hi intervenen.',
  'Compara dos punts als extrems amb una línia ampla. Els pot distingir així?',
  [road('Dos extrems',9),road('Franja ampla',15),road('Només el primer',1),road('Centre',6)])

next('clap','sound','Palmada','Compara el nivell de so amb un llindar.',
  [repeat(10,iff(['hear',45],[face(1),light(2)],[face(0),light(0)]),wait(.2))],
  'Amb un so del quaranta-cinc per cent s’encén el cor?|Sí, també si és igual|No, cal superar el límit',
  'Cada dues dècimes compara la intensitat del so amb el límit.|Si hi arriba, encén un cor i dos fars verds.|Un soroll fort també pot activar el programa. El sensor mesura intensitat.',
  'Baixa el so simulat un punt per sota del límit. Quina peça deixa d’executar?',
  [trial('So al 45 %',{a:45}),trial('So al 44 %',{a:44}),signal('Un cop',2)])

const clearSound=iff(sound,[face(0)])
const quietGap=[wait(.1),iff(sound,[light(3)]),wait(.1)]
const listenAgain=[wait(.4),clearSound,face(0),light(0)]
const oneStep=[light(2),...forward(.4,25)]
next('palmada-avanca','sound','Una palmada i endavant','En sentir un cop fort, avança un pas i para.',
  [forever(wait(.1),iff(sound,[light(3),...quietGap,
    iff(sound,stopRed,oneStep),...listenAgain],[stop]))],
  'Per què busca silenci abans d’avançar?|Per descartar un soroll continu|Per saber la distància',
  'Un pic de so encén el groc. El segon groc deixa passar la cua de la palmada.|Dues dècimes després demana silenci. Si el so ha baixat, fa un pas curt i para. Si continua fort, marca vermell.|Deixa passar el soroll dels motors i torna a escoltar.',
  'Prova una palmada i després un soroll continu. Ajusta el llindar en un lloc tranquil.',
  [pulse[0],pulse[2],pulse[3]])

// On the receiver every sound query reads and clears the peak since the
// previous query. Sample the tail, require a quiet gap, then collect a new
// peak in a fresh 0.5 s window. Discard motor noise before the next lap.
const discriminate=(one,two,invalid=stopRed)=>[
  wait(.1),iff(sound,[
    light(3),...quietGap,
    iff(sound,invalid,[light(4),wait(.5),iff(sound,two,one)]),
    ...listenAgain
  ],[stop])]
const clapGo=call('Un cop · endavant',...oneStep)
const clapBack=call('Dos cops · enrere',light(5),...back(.3,23))
const rhythm='El primer cop encén el groc. Dos cops massa junts poden semblar un de sol. Cal un instant de silenci.|Amb el blau espera mig segon per si arriba un segon cop. El soroll seguit dona vermell.'
next('compta-palmades','sound','Quants cops has fet?','Descobreix el ritme amb els fars abans de moure el cotxe.',
  [forever(...discriminate([light(2),face(1)],[light(5),face(2)]))],
  'Quan cal fer el segon cop?|Quan veus el blau|Mentre encara sents el primer cop',
  rhythm+'|Un sol cop acaba en verd i un cor. Dos cops acaben en lila i un somriure. Les rodes estan quietes.',
  'Fes el segon cop més aviat i després més tard. Busca el ritme que el separa bé del primer.',pulse)

next('palmades','sound','Una o dues palmades','Un cop per avançar, dos per retrocedir.',
  [forever(...discriminate([clapGo],[clapBack]))],
  'Per què no avança en sentir el primer cop?|Encara pot arribar un segon cop|Està mesurant la distància',
  rhythm+'|Un cop activa el bloc verd que avança. Dos activen el lila que recula. Tots dos frenen abans de tornar a escoltar.',
  'Primer prova els dos ritmes a la pantalla. A terra, deixa espai darrere i fes el segon cop quan vegis el blau.',pulse,
  {featured:true,tip:'Fes el segon cop amb el blau. Deixa espai darrere.'})

pro('nit','board','Fars automàtics','Encén els fars quan baixa la llum.',
  [forever(iff(dark,[white],[light(0)]),wait(.3))],
  'Què fa el bloc «no» davant la pregunta de llum?|Inverteix la resposta|Apaga la placa',
  'La placa comprova si arriba prou llum.|El bloc no gira el sí i el no. Amb poca llum s’encenen els fars blancs.|Cada volta revisa si ja han de tornar a apagar-se.',
  'Prova just el valor del llindar i un punt per sota. Què passa si tapes la pantalla de la placa?',dayNight)

next('logo','board','El logo és la clau','Fes que un toc curt autoritzi un pas.',
  [forever(iff(logo,[light(2),...forward(.3,24)],[stop,light(1)]),wait(.3))],
  'Si deixes el dit sobre el logo, quants passos pot fer?|Un a cada volta|Un de sol en total',
  'El programa llegeix el logo al principi de cada volta.|Si el troba tocat, avança tres dècimes i frena.|Després de la pausa torna a preguntar. Si encara el toques, farà un altre pas.',
  'Canvia el moviment per un flaix i compara un toc curt amb un de llarg. Prova el toc real amb les rodes aixecades.',byHand)

next('inclinacio','board','Intermitents amb gestos','Inclina la placa i encén un far del costat corresponent.',
  [forever(light(0),iff(['touch',3],[leftFlash],[iff(['touch',4],[rightFlash])]),wait(.2))],
  'Per què apaga els fars al començament de cada volta?|Per esborrar el senyal anterior|Per moure les dues rodes',
  'Una inclinació cap a l’esquerra tria el far esquerre.|Si no, comprova el costat dret.|Amb la placa plana no s’encén cap far. L’apagada inicial elimina l’avís anterior.',
  'Canvia només el color de la dreta i comprova els tres casos amb el cotxe quiet.',
  [trial('Esquerra',{q:3}),trial('Dreta',{q:4}),trial('Pla',{q:-1})])

next('sacsejada','board','Alarma de moviment','Mostra un avís si el cotxe quiet rep una sacsejada.',
  [forever(iff(['touch',2],[face(4),...blink(1,.2)],[face(2),light(2),wait(.2)]))],
  'Quina dada dispara l’alarma?|Una sacsejada recent|Un soroll fort',
  'La placa informa si ha notat una sacsejada recent.|Si és així, dibuixa una creu i fa un flaix vermell.|Quan no en detecta, recupera el verd i el somriure.',
  'Substitueix el flaix per dos flaixos curts. Compara la durada de les dues branques.',
  [trial('Sacsejada',{q:2}),trial('En repòs',{q:-1})])

next('obstacle','sonar','Obstacle','Combina el sonar i un sensor de línia.',
  [iff(sonar(25),[light(1),stop],[light(2),iff(line(1),[['G',35]],[['H',35]]),wait(1),stop])],
  'Si hi ha un obstacle a deu centímetres, arriba a preguntar per la línia?|No, para abans|Sí, sempre mira la línia',
  'El sonar decideix primer si ha de frenar.|Només amb el camí aparentment lliure consulta el primer sensor de línia.|El sensor tria el costat de la corba. Passat un segon, para.',
  'Canvia la línia mantenint la capsa a prop. Ara allunya la capsa i repeteix.',
  [echo('Capsa a prop',10),trial('Lliure i línia',{D:40,line:1}),trial('Lliure i fons',{D:40,line:0})])


// 37–48. Closed-loop tests, including a stationary diagnostic before each family.
const zero=['zero'],angle=(wheel,n)=>['angle'+wheel,n],speed=(wheel,n)=>['speed'+wheel,n]
const turns=[trial('Arriba a una volta',{k:[0,120,240,360]},4),trial('A mig camí',{k:180}),trial('Sense gir',{k:0})]
pro('wheel','wheels','Una volta','Consulta el gir de la roda esquerra durant un trajecte curt.',
  [zero,['F',35],repeat(9,iff(angle(0,36),[stop],[wait(.1)]))],
  'Per què el llindar és trenta-sis?|Cada unitat són deu graus|Una volta són trenta-sis graus',
  'Primer posa el comptador a zero i engega les rodes.|Nou comprovacions com a màxim donen temps a la roda per fer una volta.|Quan arriba als tres-cents seixanta graus, para. Si no hi arriba, el final del programa talla el moviment.',
  'Prova el comptador a mitja volta i a una volta. Com canviaries el llindar per frenar abans?',
  [trial('Una volta',{k:[0,100,200,300,360]}),turns[1],turns[2]])

pro('comptador','wheels','Mou una roda a mà','Utilitza els fars per comprovar el codificador sense moure els motors.',
  [zero,forever(iff(angle(0,36),[light(2)],[iff(angle(0,18),[light(3)],[light(4)])]),wait(.2))],
  'Quin color indica mitja volta sense arribar a una volta?|Groc|Verd',
  'Comença amb els graus a zero i els fars blaus.|El programa pregunta primer pel llindar més alt. Si no hi arriba, comprova la mitja volta.|El groc ocupa la franja entre mitja volta i una volta.',
  'Prova els dos llindars. Canvia les dues preguntes perquè llegeixin la roda dreta.',
  [turns[0],turns[1],turns[2],trial('Volta feta',{k:360})])

pro('dues-rodes','wheels','Les dues rodes arriben?','Demana una mitja volta a cadascuna.',
  [zero,repeat(8,iff(angle(0,18),[iff(angle(1,18),[stop,light(2)],[stop,rightFlash])],
    [iff(angle(1,18),[stop,leftFlash],[light(4),...forward(.1,22)])]),wait(.1)),stop],
  'Amb només una roda al límit, de quin costat s’encén el groc?|Del costat que encara no hi arriba|Sempre del dret',
  'Llegeix el gir de les dues rodes per separat.|Si cap hi arriba, avança un pas. Amb només una al límit, frena i indica quina es queda curta.|El verd necessita que totes dues hagin arribat al límit.',
  'Prova les dues combinacions asimètriques. Per què és útil poder veure cada roda per separat?',
  [trial('Esquerra tard',{k:120,l:180}),trial('Dreta tard',{k:180,l:120}),trial('Totes dues',{k:200,l:200}),trial('Cap encara',{k:0,l:0})])

pro('velocimetre','wheels','Velocímetre de colors','Comprova la velocitat esquerra en tres trams.',
  [repeat(3,['F',28],wait(.3),iff(speed(0,20),[light(2)],[iff(speed(0,8),[light(3)],[light(1)])]),wait(.3),stop)],
  'Un motor al vint-i-vuit per cent garanteix una velocitat concreta?|No, cal mesurar-la|Sí, sempre és la mateixa',
  'L’ordre envia potència i l’espera permet arrencar.|El sensor mesura la velocitat en centímetres per segon.|Els dos llindars separen vermell, groc i verd. La càrrega pot canviar la velocitat real.',
  'Mantén la potència i canvia només la lectura de la roda. Pots obtenir els tres colors?',
  [trial('Lenta',{i:5}),trial('Mitjana',{i:14}),trial('Ràpida',{i:24})])

pro('roda-aturada','wheels','Alerta de roda lenta','Acaba el trajecte si una roda no agafa velocitat.',
  [['F',26],wait(.4),iff(speed(0,6),[iff(speed(1,6),[light(2),wait(.4)],[stop,rightFlash])],[stop,leftFlash]),stop],
  'Què permet seguir avançant després de la primera espera?|Que les dues rodes arribin al mínim|Que n’hi arribi una de sola',
  'La primera espera dona temps perquè el cotxe arrenqui.|Un sensor lent fa que pari i assenyali aquell costat.|Si tots dos indiquen prou velocitat, continua quatre dècimes més. Un valor baix tot sol no explica la causa.',
  'Simula una roda lenta amb les barres. No cal bloquejar cap roda amb la mà.',
  [trial('Esquerra lenta',{i:2,j:16}),trial('Dreta lenta',{i:16,j:2}),trial('Totes dues bé',{i:16,j:16})])

pro('gris','track','Laboratori de grisos','Compara dues superfícies amb els sensors centrals.',
  [forever(light(0),iff(['gray1',50],[light(7,1)]),iff(['gray2',50],[light(7,2)]),wait(.2))],
  'Si només el gris del canal dos supera el llindar, quants fars veus?|Un|Dos',
  'Apaga els dos fars per començar una lectura nova.|El gris del segon canal controla l’esquerre. El tercer controla el dret.|El valor és una mesura. Compara blanc i negre abans de decidir quin llindar et va millor.',
  'Prova un paper clar i una cinta fosca amb el cotxe quiet. Quin dels dos dona més lectura?',
  [trial('Més al dos',{n:80,o:20}),trial('Més al tres',{n:20,o:80}),trial('Al límit',{n:50,o:50})])

const centre=call('Recte',light(2),['F',27])
const curveL=call('Corba esquerra',light(0),leftFlash,['G',26])
const curveR=call('Corba dreta',light(0),rightFlash,['H',26])
const pivotL=call('Busca a l’esquerra',light(0),light(4,1),['L',22])
const pivotR=call('Busca a la dreta',light(0),light(4,2),['R',22])
const lost=call('Pista perduda',...stopRed)
const middle=iff(line(2),[iff(line(3),[centre],[curveL])],[iff(line(3),[curveR],[lost])])
// One decision per 0.1 s pulse. If both outer sensors fire, stop at the stripe.
const track=iff(line(1),[iff(line(4),[lost],[pivotL])],[iff(line(4),[pivotR],[middle])])
const route=road('Circuit',[6,2,1,6,4,8,0],7)
const corners=[route,...paths,road('Extrem 1',1),road('Extrem 4',8),road('Franja',15),road('Dos extrems',9)]
const course=call('Llegeix la pista',track)
const trackTip='Primer prova «Quatre ulls, quatre punts». Cinta negra sobre fons clar.'
pro('mapa-linia','track','On és la línia?','Tradueix els quatre punts a un senyal de color.',
  [forever(iff(pattern(6),[light(2)],[iff(pattern(0),[light(1)],[iff(pattern(15),[light(5)],[light(3)])])]),wait(.2))],
  'Quan veu els quatre punts actius, coincideix amb el patró dels dos centrals?|No, han de coincidir tots quatre|Sí, perquè també hi ha els del mig',
  'El patró compara les quatre posicions alhora.|Només els dos centrals donen verd. Cap punt dona vermell i la franja ampla dona lila.|El groc agrupa la resta de dibuixos.',
  'Compara el centre amb la franja ampla. Quin únic punt podries canviar per obtenir groc?',
  [paths[0],road('Franja',15),road('Un punt',2),paths[3]])

pro('linia-negra','track','Segueix la línia negra','Corregeix la trajectòria amb els quatre sensors i frena si perd la cinta.',
  [forever(track,wait(.1),stop)],
  'Si només el canal dos detecta negre, cap on corregeix?|Cap a l’esquerra|Cap a la dreta',
  'Sobre fons clar, els dos sensors centrals damunt la cinta indiquen recte. Amb només un, fa corba cap a aquell costat.|Si la cinta arriba a un extrem, gira més tancat. Sense cinta o amb tots dos extrems actius, para.|Cada dècima frena i torna a llegir. Una lectura nova pot canviar el camí.',
  'Prova centre, esquerra, dreta i pista perduda. Al taller, toca un bloc rosa per ajustar la potència.',corners,
  {featured:true,tip:trackTip})

pro('ratlla-final','track','La línia de meta','Diferencia una franja plena d’un tram estret.',
  [forever(iff(pattern(15),[stop,face(1),light(5)],[face(0),middle]),wait(.1),stop)],
  'Per què posa la pregunta de la meta abans d’avançar?|Perquè a la meta també s’activen els sensors centrals|Per comptar voltes',
  'Una ratlla ampla activa els quatre canals. El cor marca la meta.|Si no és la meta, el cotxe es guia pels dos canals centrals.|Continua mirant quan està parat. Si retires la franja, pot tornar a moure’s.',
  'Compara la mateixa cinta amb una tira perpendicular ampla. A la meta, prem B per acabar.',
  [road('Arribada',[6,2,6,15],4),road('Franja',15),...paths])

pro('linia-sonar','mission','Línia amb barrera','Dona prioritat a la capsa encara que la cinta indiqui recte.',
  [forever(iff(sonar(20),[stop,light(1),face(4)],[face(0),course]),wait(.1),stop)],
  'Què passa amb la línia centrada i una capsa a deu centímetres?|Para davant la capsa|Segueix la línia',
  'El sonar es consulta abans de la línia. Si veu un obstacle a prop, frena i mostra una creu.|Quan la barrera s’allunya, el bloc rosa torna a decidir el camí.|Una lectura sense eco també arriba a la línia. No és una garantia de pas lliure.',
  'Compara una línia perduda i una barrera. Les dues aturen el cotxe. En quin cas surt una creu?',
  [trial('Apareix una capsa',{D:[48,35,10,10],line:6},4),trial('Barrera',{D:10,line:6}),trial('Lliure',{D:50,line:6}),
    trial('Sense cinta',{D:50,line:0}),trial('Sense eco',{D:100,line:6})],{tip:trackTip})

pro('desviacio','track','La desviació no té costat','Combina la magnitud de l’error amb la posició de la cinta.',
  [forever(iff(['offset',5],[iff(line(2),[curveL],[iff(line(3),[curveR],[lost])])],
    [iff(pattern(6),[centre],[lost])]),wait(.1),stop)],
  'Si la desviació és gran, ja sabem cap on girar?|No, cal conèixer el costat|Sí, sempre cap a la dreta',
  'La desviació absoluta diu com de lluny queda la línia del centre.|Un canal actiu ajuda a decidir el costat de la correcció.|Si l’error és petit només avança quan el patró és el del centre.',
  'Deixa la mateixa desviació i canvia el canal actiu. Quina dada fa canviar la corba?',
  [trial('Esquerra',{r:9,line:2}),trial('Dreta',{r:9,line:4}),trial('Centrat',{r:1,line:6}),trial('Perdut',{r:9,line:0})])

pro('blanc-negre','track','Pista amb colors invertits','Busca una franja clara sobre fons negre amb patrons exactes.',
  [forever(iff(pattern(9),[centre],[iff(pattern(13),[curveL],[iff(pattern(11),[curveR],[lost])])]),wait(.1),stop)],
  'Si el negre activa el sensor, què veuen els dos del mig quan trepitgen la franja blanca?|Queden inactius|S’activen tots dos',
  'Suposem que els punts plens indiquen negre. Ara el camí és la part clara.|Amb els dos del mig buits i els extrems plens, va recte.|Un sol punt central buit diu on cal corregir. Amb altres patrons, frena.',
  'Compara el dibuix del centre amb el de la pista negra. Canvia tots els punts, un per un.',
  [road('Clar al mig',9),road('Clar al dos',13),road('Clar al tres',11),road('Tot negre',15)])


// Short chains and variations that build towards the combined missions.
first('llarg-curt','lights','Missatge amb els fars','Dibuixa un ritme amb un pols llarg i dos de curts.',
  [flash(6),wait(.8),flash(7),wait(.3),flash(6),wait(.2),flash(7),wait(.3),flash(6),wait(.2),flash(7)],
  'Què marca la durada de cada flaix?|L’espera amb els fars encesos|Quantes vegades surt el color blanc',
  'El primer blanc dura vuit dècimes de segon.|Els dos blancs següents només duren dues dècimes cadascun.|Les pauses amb els fars apagats separen els tres senyals.',
  'Canvia l’ordre i fes dos curts i un de llarg. Algú et sap repetir el ritme picant de mans?')

first('boxes','motor','Parada a boxes','Separa dos moviments amb una pausa de veritat.',
  [...forward(.5,26),flash(3),wait(1),flash(1),...forward(.5,26),flash(7)],
  'On cal posar Atura si vols esperar sense moure’t?|Abans de l’espera|Després de l’espera',
  'Avança i espera fan que les rodes girin mig segon.|Atura talla el moviment. El groc dura un segon amb el cotxe quiet.|El verd anuncia una altra sortida. El segon tram acaba amb una altra aturada.',
  'Allarga la pausa groga sense tocar les altres esperes. Canvia la distància total?')

first('compte-enrere','mission','Graella de sortida','Coordina la pantalla, els fars i una sortida curta.',
  [face(4),flash(0),wait(.6),flash(3),wait(.6),face(3),flash(1),...forward(.5,30),face(2),flash(7)],
  'Quines dues pistes anuncien la sortida?|La fletxa i el verd|La creu i el groc',
  'La creu avisa que cal esperar durant el vermell i el groc.|La pantalla i els fars tenen ordres diferents. Una fletxa pot coincidir amb el verd.|Les rodes comencen després dels dos senyals i el somriure arriba en frenar.',
  'Introdueix mig segon entre la fletxa i el verd. Quin senyal apareix primer?')

next('sota','lights','Dues capes de llum','Conserva el color de sota mentre canvien els fars.',
  [under(4),repeat(3,leftFlash,wait(.3),light(0),rightFlash,wait(.3),light(0)),under(0)],
  'Quan s’apaga el blau de sota?|Al final de les tres voltes|Amb el primer far que s’apaga',
  'La llum de sota es posa blava abans de la repetició.|Dins del bucle s’alternen els fars grocs. Les peces dels fars només canvien la llum del davant.|L’última peça apaga el blau un cop acabades les tres voltes.',
  'Mou la darrera peça a dins de la repetició. A la segona volta encara veus blau?')

next('garatge','sonar','Entra al garatge','Redueix el pas quan t’acostes al fons del garatge.',
  [forever(iff(sonar(15),stopRed,[iff(sonar(32),
    [light(3),...forward(.1,22)],[light(2),...forward(.2,32)])]),wait(.1))],
  'A vint centímetres de la paret, quina marxa toca?|Pas curt en groc|Pas llarg en verd',
  'Primer descarta que ja sigui massa a prop. A menys de quinze centímetres atura les rodes.|Entre quinze i trenta-dos fa un pas curt. Més lluny fa un pas més ràpid i més llarg.|En cada volta torna a mesurar. Un objecte que no retorna l’eco pot passar desapercebut.',
  'Prova el trajecte simulat i després canvia el límit de frenada. Quin color surt a vint centímetres?',
  [echo('Aproximació',[60,38,28,20,12],5),echo('A 20 cm',20),...nearFar])

pro('rampa','board','Hi ha pendent?','Distingeix si s’aixeca el morro o un costat.',
  [forever(iff(['pitch',20],[light(4),face(3)],[iff(['roll',20],[light(3),face(4)],[light(2),face(2)])]),wait(.3))],
  'Si superem els dos límits, quin color guanya?|Blau, pel capcineig|Groc, pel costat',
  'La primera pregunta mira la inclinació entre el davant i el darrere.|Només si és petita, la segona compara l’esquerra i la dreta.|El verd indica que cap dels dos eixos arriba al límit. Les rodes estan quietes.',
  'Prova els dos eixos inclinats i intercanvia les preguntes. Canvia quin color té prioritat?',
  [trial('Pla',{d:0,e:0}),trial('Morro amunt',{d:30,e:0}),trial('De costat',{d:0,e:28}),trial('Tots dos',{d:30,e:28})])

pro('sotracs','board','Detector de sotracs','Fes visible un pic d’acceleració que duraria poc.',
  [forever(iff(['strength',1.5],[under(1),face(4),wait(.7)],[under(2),face(2)]),wait(.1))],
  'Per què el vermell té una espera extra?|Per tenir temps de veure l’avís|Per fer més fort el sotrac',
  'Fins i tot en repòs l’acceleròmetre detecta la gravetat.|Només si la lectura arriba a una vegada i mitja aquesta força canvia a vermell.|L’espera conserva l’avís. Durant aquesta pausa es pot perdre el sotrac següent.',
  'Prova el mateix recorregut amb una espera més curta. Quan tornes a veure el verd?',
  [trial('Un sotrac',{f:[1,1.8,1]},3),trial('Quiet',{f:1}),trial('Pic',{f:1.8})])

pro('termometre','board','Temperatura a bord','Llegeix la temperatura de la placa amb tres colors.',
  [forever(iff(['heat',30],[light(1)],[iff(['heat',20],[light(3)],[light(4)])]),wait(.5))],
  'A trenta graus, quin color surt?|Vermell|Groc',
  'La placa estima la seva temperatura. Pot ser diferent de la de l’aire.|El primer si inclou trenta. Si es compleix, ja no cal respondre la pregunta dels vint.|Les lectures entre vint i vint-i-nou encenen el groc. Les inferiors encenen el blau.',
  'Mou el primer llindar fins a trenta-cinc. Què passa ara amb la prova dels trenta graus?',
  [trial('Puja la lectura',{c:[17,25,30]},3),trial('17 graus',{c:17}),trial('25 graus',{c:25}),trial('30 graus',{c:30})])


// Combined missions. Each danger or limit has an explicit stopped branch.
pro('tunel','mission','El túnel','Segueix la pista i il·lumina el terra quan es fa fosc.',
  [forever(iff(dark,[under(7)],[under(0)]),course,wait(.1),stop)],
  'Si es fa fosc amb la cinta a la dreta, quina decisió es perd?|Cap, fa les dues coses|La de girar',
  'La llum de la placa decideix si s’encén el blanc de sota.|El bloc rosa ve després del si, fora dels dos camins. Per això sempre consulta la pista.|Els fars del davant mostren la correcció de direcció. Són independents del blanc de sota.',
  'Canvia només la llum de sota per lila. Comprova que els girs continuen sent els mateixos.',
  [trial('Entrem al túnel',{b:[75,12,12,70],line:[6,6,4,0]},4),trial('Corba a les fosques',{b:12,line:4}),trial('Corba de dia',{b:75,line:4})],{tip:trackTip})

const guard=call('Mira abans de sortir',iff(sonar(24),[stop,light(1),face(4)],[...oneStep]))
pro('sortida','mission','Sortida amb permís','Combina una palmada, el silenci i el sonar.',
  [forever(wait(.1),iff(sound,[light(3),...quietGap,iff(sound,stopRed,[guard]),...listenAgain],[stop]))],
  'Una palmada amb una capsa al davant és suficient per avançar?|No, el sonar encara pot frenar|Sí, la palmada sempre mana',
  'El primer pic de so demana la sortida. El programa espera que torni el silenci.|Aleshores el bloc rosa comprova el sonar just abans d’avançar. Una capsa propera dona vermell i una creu.|Si no detecta l’obstacle, fa un sol pas i frena. Després descarta el so dels motors.',
  'Canvia la distància mínima. Quin límit impedeix el pas quan la capsa és a trenta centímetres?',
  [trial('Cop i capsa',{beats:[1],D:10}),trial('Cop i espai',{beats:[1],D:50}),trial('A 30 cm',{beats:[1],D:30}),pulse[2],pulse[3]])

pro('lliurament','mission','Repartiment amb límit','Atura’t per dos motius diferents en un sol viatge.',
  [zero,repeat(6,iff(angle(0,36),[stop,light(5)],[iff(sonar(18),stopRed,[light(2),...forward(.2,26)])]),wait(.1)),stop],
  'Si la capsa marxa abans d’haver fet una volta, pot tornar a avançar?|Sí, si queden intents|No, ja s’ha acabat el programa',
  'Comença amb el comptador de la roda a zero. Disposa de sis intents.|Si la roda ja ha fet una volta completa, frena en lila. En cas contrari consulta el sonar i pot frenar en vermell.|Una capsa pot desaparèixer al següent intent. El gir acumulat continua comptant des del principi.',
  'Fes la prova amb una barrera temporal. Redueix de sis a tres els intents. Encara arriba al lila?',
  [trial('Barrera temporal',{k:[0,80,80,190,280,380],D:[50,10,50,50,50,50]}),trial('Sempre bloquejat',{k:0,D:10}),trial('Sense barrera',{k:[0,100,200,300,400,400],D:60})])

const station=call('Parada a l’estació',stop,under(5),light(5),face(1),wait(.5))
const blocked=call('Pas tancat',...stopRed,under(1),face(4))
pro('expres','mission','L’exprés del Blai','Decideix entre barrera, estació, corba i pista perduda.',
  [forever(iff(sonar(20),[blocked],[iff(pattern(15),[station],[face(0),under(0),track])]),wait(.1),stop)],
  'Davant d’una capsa damunt la franja de l’estació, qui té prioritat?|La barrera vermella|L’estació lila',
  'Primer mira el sonar. Si hi ha barrera, s’atura amb una creu encara que hi hagi estació.|Sense barrera, quatre punts negres indiquen l’estació. Surt un cor i espera. Cal treure el cotxe de la franja per continuar.|Si tampoc hi ha estació, corregeix la direcció amb els quatre sensors. Quan perd la cinta, frena sense creu.',
  'Prova la ruta sencera i explica cada parada amb els llums. Afegeix un so curt només al bloc de l’estació.',
  [trial('Ruta completa',{D:[48,48,10,42,45,45],line:[6,2,15,4,6,15]},6),trial('Dues ordres',{D:10,line:15}),trial('Estació',{D:45,line:15}),trial('Fora de pista',{D:45,line:0})],{tip:trackTip})

examples.sort((a,b)=>a.tier-b.tier)
examples.forEach((item,index)=>item.index=index)

// A stationary experiment before switching on the motors.
export const practice={
  track:{id:'ulls',title:'Comprova la cinta',text:'Fes servir cinta negra sobre fons clar. Amb el cotxe quiet, mou la cinta sota els quatre sensors. Si els punts no canvien, calibra el sensor de línia. Centra la cinta i comença a poca potència.'},
  sound:{id:'compta-palmades',title:'Troba el ritme',text:'Prova primer amb les rodes quietes. El micròfon mesura la intensitat del so. Altres sorolls també poden activar-lo. A «Quants cops has fet?», pica un cop, espera el blau i torna a picar. Abans de recular, deixa espai darrere del cotxe.'},
  sonar:{id:'radar',title:'Comprova la distància',text:'Prova primer amb les rodes quietes. Acosta una capsa al sonar i mira quan canvia el color. Un objecte tou o inclinat pot passar desapercebut. Deixa espai al voltant del cotxe.'}
}
export function practiceFor(item){
  if(item.topic==='track'||['linia-sonar','tunel','expres','obstacle'].includes(item.id))return 'track'
  if(['compta-palmades','palmada-avanca','palmades','sortida'].includes(item.id))return 'sound'
  if(item.topic==='sonar'||item.id==='lliurament')return 'sonar'
}
