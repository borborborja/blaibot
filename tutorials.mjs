// Mini-experiments share the same blocks, compiler and simulator as the ten projects.
// -1 means the original version. Children choose one change, then a second, independent choice.
import {attr,block,conditional,opt,pause,program,repeat,val} from './lessons.mjs'

export const phases=['Prediu','Prova','Investiga','Canvia','Crea']
const sample=(body,value)=>({xml:program(body),value})
const drive=(id,after)=>block(id,val('POWER',35),after)
const light=(n,after)=>opt('flash',n,after)
const face=(n,after)=>opt('face',n,after)
const point=(x,y,after)=>block('pixel',val('X',x)+val('Y',y),after)
const sonar=n=>block('sonar',val('CM',n))
const end=c=>c<0?'':face(c+1)

export const tutorials=[
  {
    id:'viatge',title:'Per què avança quan espera?',topic:'Ordre i temps',
    intro:'Cada bloc dona una ordre. Comença pel groc i llegeix de dalt a baix. El blau engega les rodes.',
    predict:'Què farà en BlaiBot durant l’espera?',answers:['Es quedarà quiet','Continuarà avançant'],right:1,
    run:'Segueix el bloc que s’il·lumina. Mira les rodes mentre comptes fins a u.',
    see:'Ha avançat fins a mig camí. El bloc «espera» deixa passar el temps amb les rodes en marxa.',
    why:'Què ha fet que s’aturi al final?',reasons:['El bloc «atura els motors»','El color de la pista'],cause:0,
    hint:'Busca el segon bloc blau. Quina ordre dona a les rodes?',
    explain:'El primer bloc blau engega les rodes i l’últim les atura. Entremig, l’espera decideix quant dura el viatge.',
    change:'Canvia només el temps. Fins on arribarà ara?',alternatives:['2 segons','Mig segon'],
    results:['Amb el doble de temps ha arribat a la bandera. La velocitat és la mateixa.','Amb la meitat de temps ha fet la meitat del primer recorregut.'],
    make:'Inventa un senyal d’arribada. Què vols que aparegui quan pari?',creations:['Un cor','Un somriure','Una fletxa'],
    share:'Explica el viatge amb tres paraules. Engega, espera, atura. Ara ensenya com fas durar més el viatge.',
    sample:(v,c)=>sample(drive('F',pause([1,2,.5][v+1],block('S','',end(c)))))
  },
  {
    id:'cara',title:'Quin dibuix es queda?',topic:'Seqüències',
    intro:'La pantalla té 25 puntets. Cada bloc de pantalla els encén d’una altra manera.',
    predict:'Quan acabi el programa, què hi veuràs?',answers:['Un somriure','Un cor'],right:0,
    run:'Fixa’t en la pantalla de puntets. Quin dibuix surt primer? I després?',
    see:'El cor s’ha vist un segon. Després, el somriure ha ocupat la pantalla.',
    why:'Per què ja no veiem el cor?',reasons:['El temps l’ha esborrat','El segon dibuix l’ha substituït'],cause:1,
    hint:'Mentre el bloc taronja espera, el cor encara hi és. Quin bloc ve a continuació?',
    explain:'Cada ordre de pantalla dibuixa de nou tots els punts. L’última decideix què hi queda.',
    change:'Canvia la història dels dos dibuixos. Quin hi quedarà?',alternatives:['Primer somriure, després cor','Primer cor, després fletxa'],
    results:['Ara el cor va al final. Els mateixos dibuixos en un altre ordre expliquen una altra història.','La fletxa ha ocupat el lloc del somriure. Has canviat el resultat tocant només l’últim dibuix.'],
    make:'Afegeix una tercera imatge. Inventa què diu el robot en cada dibuix.',creations:['Una creu','Un somriure','Tot encès'],
    share:'Explica la teva història a algú. Deixa que intenti endevinar l’últim dibuix abans de prémer «Prova».',
    sample:(v,c)=>sample(face(v===0?2:1,pause(1,face([2,1,3][v+1],c<0?'':pause(1,face([4,2,5][c]))))))
  },
  {
    id:'semafor',title:'El xiulet despistat',topic:'Detectius d’errors',
    intro:'Volem que el xiulet soni quan el semàfor es posi verd. Algú ha mogut el bloc de so!',
    predict:'Amb quin color sonarà ara?',answers:['Verd','Vermell'],right:1,
    run:'Mira els dos fars i la nota de la pista. També pots seguir els blocs sense so.',
    see:'Ha sonat amb el vermell. Encara faltava l’espera per arribar al verd.',
    why:'On posaries el bloc de so per donar pas?',reasons:['Després del verd','Abans del vermell'],cause:0,
    hint:'En el moment de tocar la nota, quin ha de ser l’últim color que hem encès?',
    explain:'Si primer encenem el verd i tot seguit toquem la nota, els dos senyals ens donen pas.',
    change:'Prova dues posicions per al xiulet. Quina resol el misteri?',alternatives:['Després del verd','Abans del vermell'],
    results:['Ho has arreglat! El verd ja és encès quan sona la nota.','La nota sona amb els fars apagats. Per donar pas, prova la posició de després del verd.'],
    requiredChange:0,
    make:'Ara que el xiulet sona amb el verd, tria una nota nova. Els fars canviaran en el mateix ordre?',creations:['Nota re','Nota sol','Nota la'],
    share:'Fes de detectiu amb algú. Que mogui un bloc al taller i tu troba el primer moment en què passa una cosa inesperada.',
    sample(v,c){
      const beep=next=>opt('note',[0,1,4,5][c+1],next)
      const wait=pause(1,light(1,v===0?beep():''))
      return sample(v===1?beep(light(0,wait)):light(0,v===0?wait:beep(wait)))
    }
  },
  {
    id:'ball',title:'Quants girs farà?',topic:'Repeticions',
    intro:'«Repeteix» és com una capsa. El nombre diu quants cops es fan tots els blocs de dins.',
    predict:'Hi ha dos girs dins la capsa. Si la fem dos cops, quants girs veurem?',answers:['Dos girs','Quatre girs'],right:1,
    run:'Aixeca un dit cada cop que en BlaiBot canviï de sentit. Compta també el primer gir.',
    see:'Ha girat a l’esquerra i a la dreta, i després hi ha tornat. Dos girs més dos girs fan quatre.',
    why:'Per què acaba mirant cap al mateix lloc?',reasons:['Perquè només gira a la dreta','Perquè els dos girs es compensen'],cause:1,
    hint:'Compara el temps i la velocitat de cada costat.',
    explain:'Cada gir té un company que el desfà. Tots dos duren igual i van a la mateixa velocitat.',
    change:'Canvia només el nombre de repeticions. Compta els girs.',alternatives:['Una vegada','Tres vegades'],
    results:['Un sol cop dins la capsa. Ha fet dos girs.','Tres vegades dos fan sis girs. Només has canviat un nombre.'],
    make:'Inventa un ball canviant la durada del gir a la dreta. Quin costat guanyarà?',creations:['Més curt','Més llarg'],
    share:'Fes el ball amb els braços. Demana a algú que compti quantes vegades repeteixes la parella de girs.',
    sample:(v,c)=>sample(repeat([2,1,3][v+1],drive('L',pause(.5,drive('R',pause([.5,.2,.8][c+1]))))))
  },
  {
    id:'radar',title:'A prop o lluny?',topic:'Condicions',
    intro:'El sonar mesura distàncies. El bloc «si» pregunta si l’obstacle és a menys de 25 cm. Ara és a 10 cm.',
    predict:'Quin color triarà?',answers:['Vermell','Verd'],right:0,
    run:'Segueix la pregunta del bloc blau clar. Mira quin dels dos blocs liles s’encén.',
    see:'10 és més petit que 25. Ha entrat al «si» i ha encès els fars vermells. Ha saltat el verd.',
    why:'Què fa que el robot triï un camí o l’altre?',reasons:['La pregunta sobre la distància','El primer color de la llista'],cause:0,
    hint:'Quin bloc conté el nombre que es compara amb la lectura del sonar?',
    explain:'Quan la resposta és sí, fa el primer camí. Quan és no, fa el camí de sota, el «si no».',
    change:'Mou només l’obstacle. I si queda just al límit?',alternatives:['A 25 cm','A 40 cm'],
    results:['25 és igual a 25. El bloc demana que sigui més petit. Per això ha triat el verd.','40 és més gran que 25. Ha seguit el «si no» i ha triat el verd.'],
    make:'Inventa una alarma. Tria a quina distància es comença a encendre el vermell.',creations:['Menys de 20 cm','Menys de 35 cm','Menys de 50 cm'],
    share:'Explica quina diferència hi ha entre moure l’obstacle i canviar el límit del bloc. Prova les dues distàncies.',
    sample:(v,c)=>sample(conditional(sonar([25,20,35,50][c+1]),light(0),light(1)),[10,25,40][v+1])
  },
  {
    id:'palmada',title:'Em sents?',topic:'So i límits',
    intro:'La pista simula una palmada al 50 %. El navegador no escolta el micròfon. El cor surt si el so arriba al 50 % o més.',
    predict:'Què veurem amb el so just al 50 %?',answers:['Una creu','Un cor'],right:1,
    run:'Mira el percentatge de so i el nombre del bloc. Són iguals. Quina branca seguirà?',
    see:'Hi ha un cor. El so arriba just al límit i això ja és suficient.',
    why:'Què vol dir el signe ≥ del bloc?',reasons:['Més gran o igual','Només més gran'],cause:0,
    hint:'Hem posat dos nombres iguals i el robot ha dit que sí. Quina resposta inclou aquest cas?',
    explain:'La ratlleta de sota inclou la igualtat. Si el límit és 50, tant 50 com 51 el compleixen.',
    change:'Canvia el so simulat un sol punt. Creus que es veurà el cor?',alternatives:['49 %','51 %'],
    results:['Per un sol punt no hi arriba. Surt la creu del «si no».','Ha superat el límit per un punt. Torna a sortir el cor.'],
    make:'Fes un detector per a una biblioteca o una festa. Quin límit hi posaries?',creations:['So fluix, 20 %','So fort, 80 %'],
    share:'Explica per què la mateixa palmada pot mostrar una creu o un cor segons el límit que has triat.',
    sample:(v,c)=>sample(conditional(block('hear',val('PCT',[50,20,80][c+1])),face(1),face(4)),[50,49,51][v+1])
  },
  {
    id:'linia',title:'Quin ull mira la pista?',topic:'Sensors de línia',
    intro:'Sota el robot hi ha quatre sensors. Ara només el segon veu una línia. El programa pregunta pel primer.',
    predict:'El primer sensor veu la línia?',answers:['Sí, girarà a l’esquerra','No, girarà a la dreta'],right:1,
    run:'Compara el número del bloc amb el sensor marcat. Mira cap on apunta la fletxa del robot.',
    see:'Només veu la línia el sensor 2. El programa ha mirat l’1 i ha fet una corba a la dreta.',
    why:'Què cal canviar per detectar la línia sense moure-la?',reasons:['La velocitat','El número del sensor'],cause:1,
    hint:'Quin sensor està marcat a la pista? Compara’l amb el que diu el bloc.',
    explain:'Cada sensor mira un tros diferent del terra. El bloc només pregunta a un d’ells.',
    change:'Deixa la línia al sensor 2. Tria quin sensor ha de consultar.',alternatives:['Sensor 2','Sensor 4'],
    results:['El 2 veu la línia. Ha seguit el primer camí i ha fet una corba a l’esquerra.','El 4 no la veu. Ha triat la dreta igual que amb el sensor 1.'],
    make:'Dissenya una pista nova. Tria on hi ha línia i comprova si el teu sensor la veu.',creations:['Al 2 i al 4','Només a l’1','Només al 4'],
    share:'Juga en parella. Una persona col·loca la línia i l’altra explica quin sensor triaria per trobar-la. Canvieu de paper.',
    sample:(v,c)=>sample(conditional(block('line',attr('CHANNEL',[1,2,4][v+1])),drive('G'),drive('H'),pause(1)),[2,10,1,8][c+1])
  },
  {
    id:'punts',title:'El mapa dels puntets',topic:'Coordenades',
    intro:'Comença a dalt a l’esquerra. Comptem des de zero. La x marca la columna i la y marca la fila.',
    predict:'On s’encendrà el punt x 2, y 0?',answers:['A dalt, al mig','Al centre de la pantalla'],right:0,
    run:'Busca el punt a la pantalla de 5 files i 5 columnes. Compta zero, u, dos, d’esquerra a dreta.',
    see:'El punt és al mig de la fila de dalt. La columna 2 és la tercera, perquè comencem a zero.',
    why:'Quin nombre cal canviar per baixar el punt?',reasons:['La x, la columna','La y, la fila'],cause:1,
    hint:'Imagina les files com els esglaons d’una escala. Quin nombre diu a quina fila ets?',
    explain:'Si només canvia la y, el punt puja o baixa dins la mateixa columna.',
    change:'Deixa la x al 2. Canvia la fila del punt.',alternatives:['Fila 2','Fila 4'],
    results:['Ara és al centre. Hi ha dues files per sobre i dues per sota.','Ha baixat fins a l’última fila. La fila 4 és la cinquena.'],
    make:'Dibuixa un segon punt a la mateixa fila. De quin costat el vols?',creations:['Esquerra, x 0','Dreta, x 4'],
    share:'Dibuixa una quadrícula de cinc per cinc en un paper. Digues les coordenades i comprova si algú hi posa els punts on volies.',
    sample(v,c){
      const y=[0,2,4][v+1]
      return sample(point(2,y,c<0?'':point(c*4,y)))
    }
  },
  {
    id:'nit',title:'El món al revés',topic:'Negació',
    intro:'El sensor pregunta si la llum arriba al 40 %. Ara hi ha un 20 % de llum. Mira el bloc «no» que envolta la pregunta.',
    predict:'S’encendran els fars grocs?',answers:['Sí','No'],right:0,
    run:'Respon primer la pregunta de dins. Després gira la resposta amb el «no».',
    see:'20 no arriba a 40. El sensor diu que no. El bloc «no» ho converteix en un sí i s’encenen els fars.',
    why:'Què ha fet el bloc «no»?',reasons:['Ha canviat la quantitat de llum','Ha invertit la resposta'],cause:1,
    hint:'El sensor encara marca un 20 %. Què ha canviat entre la pregunta i la decisió?',
    explain:'El «no» canvia un sí per un no i un no per un sí. El sensor continua mesurant la mateixa llum.',
    change:'Fes sortir el sol. Creus que els fars ja s’apaguen just al límit?',alternatives:['40 % de llum','70 % de llum'],
    results:['40 ja arriba al límit. El «no» gira la resposta i els fars queden apagats.','70 supera el límit. El «no» transforma el sí en un no i els fars queden apagats.'],
    make:'Dissenya un far que s’encengui abans o després de fer-se fosc. Tria’n el límit.',creations:['30 %','60 %','80 %'],
    share:'Feu de sensor i de bloc «no». Una persona diu sí o no i l’altra ha de dir el contrari. Intercanvieu els papers.',
    sample:(v,c)=>sample(conditional(block('negate','<value name="BOOL">'+block('bright',val('PCT',[40,30,60,80][c+1]))+'</value>'),light(3),light(7)),[20,40,70][v+1])
  },
  {
    id:'rescat',title:'L’obstacle sorpresa',topic:'Comprovar dos camins',
    intro:'En BlaiBot mira el camí una vegada. Si hi ha res a menys de 25 cm, encén el vermell i para. Ara el camí és lliure fins als 50 cm.',
    predict:'Què farà amb l’obstacle a 50 cm?',answers:['Es quedarà quiet','Avançarà amb el verd'],right:1,
    run:'Compta amb el dit les vegades que s’il·lumina el bloc del sonar. Observa quin camí tria.',
    see:'Ha llegit el sonar una vegada. Ha triat el verd, ha avançat durant un segon i s’ha aturat.',
    why:'Si alguna cosa apareix durant l’espera, ho sabrà?',reasons:['Sí, mira tota l’estona','Cal que torni a llegir el sonar'],cause:1,
    hint:'Has vist que tornés al bloc del sonar mentre avançava?',
    explain:'Només comprova la distància quan arriba al bloc del sonar. Per vigilar el camí caldria tornar-hi sovint.',
    change:'Prova el mateix programa als dos costats del límit. Què passa si falta un centímetre?',alternatives:['A 24 cm','A 26 cm'],
    results:['24 és menys que 25. Ara ha triat el vermell i s’ha quedat quiet.','26 és més que 25. Ha avançat amb el verd. Prova també què passa a 24 cm.'],
    compare:['Has vist el vermell i el teu dibuix. Ara prova el mateix programa a 26 cm. Avançarà?','Amb el verd ha avançat. Ara prova el mateix programa a 24 cm. Sortirà el teu dibuix?'],
    make:'Afegeix un senyal a la pantalla quan cal parar. Comprova els dos camins al simulador.',creations:['Una creu','Una fletxa','Un cor'],
    share:'Explica com has comprovat cada camí. Aquest exemple només mira una vegada. No el facis servir per evitar xocs amb un robot real.',
    sample:(v,c)=>sample(conditional(sonar(25),light(0,block('S','',c<0?'':face([4,3,1][c]))),light(1,drive('F',pause(1,block('S'))))),[50,24,26][v+1])
  }
]

// Feedback follows the actions actually observed, including the branch taken.
// The keys are the last executed values of the matching simulator instructions.
export const outcomes={
  viatge:[({W})=>W===20?0:1,[
    'Ha arribat a la bandera. El senyal ha aparegut després de parar.',
    'Ha fet un viatge curt. El senyal també ha esperat que paressin les rodes.']],
  cara:[({E})=>({4:0,2:1,5:2})[E],[
    'La creu ha substituït el segon dibuix.',
    'El somriure és l’última imatge de la teva història.',
    'Al final s’han encès tots els punts.']],
  semafor:[()=>0,['Ha canviat la nota. El verd i el so encara coincideixen.']],
  ball:[({W})=>W===2?0:1,[
    'Ha girat més estona cap a l’esquerra. Per això ara mira cap a l’esquerra.',
    'El gir més llarg és el de la dreta. A cada volta es nota més.']],
  radar:[({Q})=>Q===1?0:1,[
    'El sonar marca menys que el límit que has triat. Ho indiquen els fars vermells.',
    'La distància no és més petita que el límit que has triat. Per això veus el verd.']],
  palmada:[({E})=>E===1?0:1,[
    'El so arriba al teu límit. El detector ha mostrat un cor.',
    'El so no arriba al teu límit. El detector ha mostrat una creu.']],
  linia:[({G})=>G?0:1,[
    'El sensor que has triat veu la línia. El robot ha fet la corba a l’esquerra.',
    'El sensor que has triat no veu la línia. El robot ha fet la corba a la dreta.']],
  punts:[({P})=>P<10?0:1,[
    'Els punts comparteixen fila. La x més petita ha posat el segon punt a l’esquerra.',
    'Els punts comparteixen fila. La x més gran ha posat el segon punt a la dreta.']],
  nit:[({Q})=>Q===3?0:1,[
    'La llum no arriba al límit que has triat. Per això s’han encès els fars grocs.',
    'La llum arriba al teu límit. El «no» gira la resposta i els fars queden apagats.']],
  rescat:[()=>0,['A 24 cm s’ha aturat i ha mostrat el teu dibuix. A 26 cm ha avançat.']]
}
