// Spoken material is generated at authoring time. No speech or microphone API is needed.
import {examples,practice} from './examples.mjs'
import {projects} from './lessons.mjs'
import {tutorials,outcomes} from './tutorials.mjs'

export const welcome='Hola! Soc en BlaiBot. Tria un tutorial. Mira els blocs, digues què creus que passarà i fes la prova. Pots escoltar cada pas tantes vegades com vulguis.'
export const workshop='Prem «Blocs» per veure la paleta. Encaixa els blocs sota el groc. Toca els nombres per canviar-los. Per esborrar un bloc, torna’l a la paleta. Fes servir una espera perquè el moviment duri. Mentre el robot espera, les rodes continuen girant.'
export const family=[
  ['Fem una predicció','Abans de tocar res, pregunteu «Què creus que farà el robot?». Accepteu qualsevol idea. Feu la prova i compareu-la amb la predicció.'],
  ['Programem en parella','Una persona tria els blocs i l’altra segueix les ordres amb el dit i les explica. Després de cada prova, canvieu de paper.'],
  ['Fem de detectius','Si el resultat us sorprèn, avanceu bloc a bloc al tutorial. On passa la primera cosa inesperada? Canvieu només un detall i torneu a provar.'],
  ['Expliquem i inventem','Que l’infant acabi la frase «Ha passat això perquè…». Proposeu un altre repte, proveu-lo al taller i deixeu que us ensenyi com funciona.']
]
export const modes=[
  ['Prova a la pantalla','Prem «Prova» per veure què fan els blocs al simulador. Dins d’un tutorial també pots prémer «Bloc següent» per avançar a poc a poc. Pots fer-ho sense tenir cap robot.'],
  ['En directe','Amb una persona adulta, obre «En directe» dins d’un projecte o del taller. Tria «Bloc a bloc». Amb el robot connectat pots fer un pas, mirar què ha passat i continuar. El navegador ha de quedar obert.'],
  ['Envia al robot','Tria USB si fas servir el cable o Bluetooth si vols enviar sense fils. Pots canviar de connexió amb la fletxa del botó «Envia». Quan vegis «Enviat», prem A a la placa per començar. El botó B atura els motors.']
]
export const tour=[
  ['freeTools','Per on començo?','Tria el nivell Principiant per veure pocs blocs. Obre «Exemples» per provar una idea en una còpia. Toca «Com funciona?» per veure com pren decisions el robot.'],
  ['paletteToggle','On són els blocs?','Prem «Blocs» per obrir o amagar la paleta. A «Motor» trobaràs les ordres per moure el robot. A partir del nivell mitjà, a «Control» pots repetir un grup de blocs tantes vegades com vulguis.'],
  ['board','Com els enganxo?','Arrossega un bloc fins que encaixi sota l’inici groc. El robot els llegeix de dalt a baix. Per fer-lo avançar, posa una espera sota el bloc de moviment.'],
  ['board','Puc canviar una ordre?','Toca un nombre del bloc, escriu el valor nou i prem «Fet». Prova de canviar el temps abans de tocar la velocitat. Què creus que passarà?'],
  ['undo','I si m’equivoco?','Amb «Desfés» pots tornar enrere un canvi. Per treure un bloc, arrossega’l de tornada a la paleta.'],
  ['test','Com ho comprovo?','Prem «Prova» i segueix el bloc que s’il·lumina. El quadrat vermell atura la simulació. Aquí pots provar tantes idees com vulguis sense connectar cap robot.'],
  ['simulate','Com provem un sensor?','Fes servir les barres per imaginar què detecta el robot. A «Sensors» pots canviar la llum o el so. Prova el mateix programa amb dos valors i compara què fa.'],
  ['liveStart','I amb el robot real?','Tria «En directe» per seguir cada bloc a la pantalla. Prem «Envia» per triar entre USB i Bluetooth. Quan la placa tingui el programa, prem A per començar i B per aturar.'],
  ['viewTools','Necessites més espai?','Toca «Simulador» per amagar la pista. Toca’l de nou per recuperar-la. Amb «Amplia» també pots amagar la part de dalt. Per tornar-la a veure, prem «Menú».'],
  ['capacity','Hi cabrà a la placa?','Toca el comptador per veure quantes ordres i quants segons portes. Si vols que una acció es repeteixi fins que tu l’aturis, prova l’exemple «Cor sense fi».'],
  ['saveProgram','Com el deso?','Prem «Desa» i posa un nom al programa. Per recuperar-lo un altre dia, obre «Programes» en aquest navegador. També pots descarregar-ne una còpia per obrir-la en un altre aparell.'],
  ['myBlocks','Puc inventar un bloc?','A «Els meus blocs», tria «Crea un bloc». Encaixa les peces sota l’inici rosa i prova-les. Si ja les tens al programa, tria «Agrupa peces». Toca un bloc rosa per tornar-lo a editar.']
]
const options=answers=>answers.map(s=>s.replace(/[.?!]$/,'')+'.').join(' ')
export const blocks={
  go:['Quan premi A','Aquest és l’inici. A la pista prem «Prova» per començar aquí. Quan el programa ja és a la placa, el botó A el posa en marxa.'],
  B:['Enrere','Les dues rodes giren al revés. El sonar mira endavant. Comprova que tinguis espai darrere abans de fer recular el cotxe.'],
  control_forever:['Per sempre','Posa aquest bloc al final del programa. Quan arriba a baix, el robot torna al primer bloc de dins. Per acabar, prem Atura a la pantalla, o el botó B de la placa.'],
  control_if:['Si','Si la resposta és sí, fa el que hi ha a dins. Si és no, passa directament al primer bloc de fora.'],
  routine:['Bloc propi','Aquest bloc rosa reuneix diverses peces amb un nom. Al taller, toca’l per veure-les, provar-les i canviar-les.'],
  lights:['Far','Tria un sol far o tots dos. Si canvies el de la dreta, el de l’esquerra encara conserva el color anterior.'],
  under:['Llum de sota','Aquestes llums il·luminen el terra. Van per separat dels fars del davant.'],
  touch:['Toc o gest','La placa comprova un botó, el logo o un gest. Fixa’t en la pregunta. Una sacsejada és diferent de mantenir la placa inclinada.'],
  heat:['Temperatura','Compara la temperatura de la placa amb els graus indicats. La placa es pot escalfar quan funciona.'],
  pitch:['Capcineig','Mesura si s’aixeca el davant o el darrere. La pregunta dona sí quan la inclinació arriba al límit en qualsevol dels dos sentits.'],
  roll:['Inclinació lateral','Pensa en una roda més amunt que l’altra. La peça mira quant s’inclina la placa cap a qualsevol costat.'],
  strength:['Acceleració','Un sotrac pot fer pujar la lectura un instant. Amb la placa quieta també hi ha la força de la gravetat.'],
  pattern:['Patró de línia','Llegeix els punts d’esquerra a dreta. Un punt ple vol dir sensor actiu. Han de coincidir tots quatre, també els buits.'],
  offset:['Desviació','Com més gran sigui el valor, més lluny del centre es troba la línia. Per saber a quin costat és, consulta també els sensors de línia.'],
  zero:['Girs a zero','Pren la posició actual de les rodes com a punt de partida. Les rodes es queden on són i els comptadors tornen a zero.'],
  angle0:['Gir de la roda esquerra','Cada unitat són deu graus. Trenta-sis unitats fan una volta completa de la roda, que és diferent d’una volta del cotxe.'],
  angle1:['Gir de la roda dreta','Mesura el gir de la roda dreta des de l’última posada a zero. Divuit unitats fan mitja volta.'],
  speed0:['Velocitat esquerra','Comprova la velocitat que mesura la roda esquerra en centímetres per segon. Pot variar encara que la potència del motor sigui la mateixa.'],
  speed1:['Velocitat dreta','Comprova la velocitat que mesura la roda dreta en centímetres per segon. Compara-la amb l’esquerra.'],
  gray1:['Gris del sensor dos','Mira la lectura de la superfície sota el segon sensor. Prova la cinta i el fons abans de decidir el llindar.'],
  gray2:['Gris del sensor tres','Mira la lectura de la superfície sota el tercer sensor. Prova el mateix límit que al segon i compara les dues respostes.'],
  F:['Avança','Les dues rodes giren cap endavant. El nombre diu amb quina força. Afegeix una espera per donar-li temps de moure’s.'],
  S:['Atura els motors','Les dues rodes es paren. Els blocs que venen després encara es faran. Per exemple, podries dibuixar un cor amb el robot quiet.'],
  L:['Gir a l’esquerra','Les rodes giren en sentits oposats i el robot gira sobre si mateix cap a l’esquerra. Com més llarga és l’espera, més gira.'],
  R:['Gir a la dreta','El robot gira sobre si mateix cap a la dreta. Imagina que ets al seient del robot per trobar la seva dreta.'],
  G:['Corba a l’esquerra','La roda de l’esquerra gira més a poc a poc. Això fa que el robot avanci i giri cap a l’esquerra alhora.'],
  H:['Corba a la dreta','La roda de la dreta gira més a poc a poc. Això fa que el robot avanci tot fent una corba a la dreta.'],
  control_wait:['Espera','El programa espera abans de llegir el bloc següent. El robot continua fent el que li havies demanat. Si avançava, encara avança.'],
  control_repeat:['Repeteix','Mira el nombre de dalt. El robot fa tots els blocs de dins tantes vegades com diu aquest nombre. Després surt de la repetició.'],
  control_if_else:['Si i si no','Hi ha dos camins. Si la resposta del sensor és sí, segueix els blocs de dalt. Si és no, segueix els de baix. Només en tria un.'],
  negate:['No','Aquesta peça canvia la resposta d’una pregunta. Si la resposta era sí, ara és no. I si era no, ara és sí.'],
  flash:['Fars','Aquests són els dos llums del davant. El color queda encès fins que arriba una altra ordre per als fars.'],
  face:['Pantalla','Els puntets de la pantalla s’encenen per fer un dibuix. Si tries una altra imatge, la nova substitueix l’anterior.'],
  note:['Toca una nota','El robot fa un so curt. A la pista també pots llegir el nom de la nota. Mira quin bloc hi ha just abans del so.'],
  pixel:['Punt','La x diu quants passos fas cap a la dreta, i la y, quants cap avall. Comença a dalt a l’esquerra. Aquest bloc deixa encesos els altres punts.'],
  sonar:['Sonar','El sonar calcula la distància fins a un obstacle. El signe del bloc pregunta si és més petita que el nombre escrit. Si són iguals, la resposta és no.'],
  hear:['So','Compara la intensitat del so amb un límit. Si hi arriba o el supera, la resposta és sí. Aquí el so és simulat.'],
  line:['Línia','Els sensors de sota el robot busquen la línia. El número del bloc indica a quin dels quatre sensors li fem la pregunta.'],
  bright:['Llum','Compara la llum que rep la placa amb el límit que has triat. La pregunta és si la llum hi arriba o el supera.']
}
export const blockKey=type=>'bloc-'+type.toLowerCase().replaceAll('_','-')
export const connectionHelp='Pots continuar fent proves a la pantalla. Per connectar la placa, demana ajuda a una persona adulta. Copieu els blocs i obriu-los en un navegador que pugui fer servir el Bluetooth.'
export const heartHelp='On sortirà el cor? Prem «Prova» i mira la pista. Amb un adult, aixequeu les rodes i trieu «En directe», «Bloc a bloc». Quan la placa estigui connectada, prem «Bloc següent». On surt ara el cor?'
export const pulseHelp='Prem A al simulador. Quant triga el cor a tornar-se a encendre? Prem B per aturar-lo. Canvia una espera i torna a provar.'
export const indicatorHelp='Prem Prova. Quin far s’encén primer? Toca un bloc rosa, canvia una espera i prova el bloc tot sol. Prem Aplica i torna a provar el programa.'
export const padHelp='Mantén premuda una fletxa per conduir. Quan la deixes anar, el robot s’atura. Amb la corba, una roda va més de pressa que l’altra. Prova de girar i de fer una corba. Quina diferència hi veus?'
export const logoHelp='Què passarà si toques el logo daurat? Prem «Prova» i fes servir «Simula el toc». Cada segon, durant sis voltes, la placa tria entre un cor i un somriure. A la micro:bit, envia els blocs, prem A i toca el logo. També pots seguir les decisions bloc a bloc amb «En directe».'
export const scripts={welcome,workshop,connexio:connectionHelp,cor:heartHelp,placa:logoHelp,batec:pulseHelp,intermitents:indicatorHelp,comandament:padHelp}
scripts.exemples='Tria un exemple. Pots buscar per tema o per nivell. Amb l’estrella el guardes als preferits. Prova el programa al taller o descobreix com funciona, bloc a bloc.'
for(const [key,guide] of Object.entries(practice))scripts['practica-'+key]=guide.title+'. '+guide.text
for(const item of examples){
  const key='ex-'+item.id+'-'
  scripts[key+'q']=item.goal+' '+item.question+' '+options(item.answers)
  scripts[key+'why']=item.steps.join(' ')
  scripts[key+'try']=item.challenge
}
scripts['tria-connexio']='Si tens el cable, tria USB. Si vols enviar el programa sense cable, tria Bluetooth. Marca «Recorda la tria» per repetir la mateixa connexió la propera vegada. Per canviar-la, toca la fletxa del botó «Envia».'
scripts.programes='Cada programa té un nom. Toca’l per tornar-lo a obrir al taller. Pots desar una còpia i provar una idea nova sense canviar l’original. Si canvies d’aparell, descarrega el fitxer i obre’l al nou taller.'
scripts['els-meus-blocs']='Toca Intermitent dret per obrir-lo al taller. Quines peces encenen i apaguen el far? Canvia una espera i prem Prova. Si ja tens un grup de peces al teu programa, pots convertir-les en un sol bloc amb Agrupa peces.'
scripts['crea-bloc']='Encaixa peces sota l’inici rosa, com fas al programa. Amb Prova veuràs què fa només aquest bloc. Toca un nombre per canviar-lo. Posa un nom al bloc per trobar-lo a la paleta i fer-lo servir quan vulguis.'
scripts['agrupa-peces']='Toca la primera peça i després l’última. Es marcaran totes les peces que hi ha entremig. Per triar una sola peça, toca-la i prem Crea el bloc. Pots canviar les peces abans de desar-lo.'
scripts.vincula='Amb el robot aturat, mantén premuts els dos botons del davant. Prem i deixa anar el botó del darrere. Quan vegis el símbol de Bluetooth, deixa anar els botons del davant. Apareixeran unes barres. Prem «Vincula la placa». Si cal, tria la teva micro:bit i accepta la vinculació. BlaiBot esperarà que la placa es reiniciï i comprovarà la connexió.'
scripts.usb='Vols endur-te el programa? Amb un adult, connecta la micro:bit amb el cable de dades. Grava el programa o copia el fitxer a la unitat de la micro:bit. Quan el llum deixi de parpellejar, prem el botó A per començar. El botó B atura el programa. Si deixes el cable connectat i vols fer canvis, tria Connecta per USB i després Envia per USB.'
scripts.connecta='Si veus un tic, espera que desaparegui. Si ja havies vinculat la placa, potser no veuràs cap tic. Quan ja no hi hagi barres, comprova la connexió. Si no marxen, prem «Encara veig les barres». Pots acabar de vincular la placa als ajustos de Bluetooth o provar el cable. La comprovació no mou el robot.'
tour.forEach(([,title,text],i)=>scripts['tour'+i]=title+' '+text)
for(const [type,[name,text]] of Object.entries(blocks))scripts[blockKey(type)]=name+'. '+text
for(const [id,items] of [['family',family],['mode',modes]]){
  items.forEach(([title,body],i)=>scripts[id+i]=title+'. '+body)
}
for(const p of projects){
  const key='p-'+p.id+'-'
  p.steps.forEach((step,i)=>{
    const prefix=key+i+'-'
    scripts[prefix+'task']=step.name+'. '+step.text
    scripts[prefix+'hint']='Una pista. '+step.hint
    scripts[prefix+'why']='Pas superat! '+step.why
  })
  scripts[key+'quiz']=p.quiz.question+' '+options(p.quiz.answers)
  scripts[key+'clue']=p.quiz.clue
  scripts[key+'end']='Ho has aconseguit! '+p.quiz.reason+' Ara, inventa. '+p.remix
}
for(const t of tutorials){
  const k='t-'+t.id+'-'
  scripts[k+'predict']=t.intro+' '+t.predict+' '+options(t.answers)
  scripts[k+'run']=t.run+' Prem «Prova», o bé «Bloc següent» per anar a poc a poc.'
  scripts[k+'see']=t.see
  scripts[k+'why']=t.why+' '+options(t.reasons)
  scripts[k+'hint']=t.hint
  scripts[k+'explain']=t.explain
  scripts[k+'change']=t.change+' '+options(t.alternatives)+' Tria un canvi i fes la prova.'
  t.results.forEach((result,i)=>scripts[k+'result'+i]=result)
  scripts[k+'make']=t.make+' '+options(t.creations)+' Tria una opció i fes la prova.'
  t.compare?.forEach((text,i)=>scripts[k+'compare'+i]=text)
  outcomes[t.id][1].forEach((text,i)=>scripts[k+'end'+i]='Tutorial complet! '+text+' '+t.share)
}
