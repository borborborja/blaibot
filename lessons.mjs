// The same blocks, compiler and simulator power the guided projects and the free workshop.
// Only constants declared here are used to generate starter XML.
export const val=(name,n)=>'<value name="'+name+'"><shadow type="num_'+name+'"><field name="NUM">'+n+'</field></shadow></value>'
export const block=(type,content='',next='')=>'<block type="'+type+'">'+content+(next?'<next>'+next+'</next>':'')+'</block>'
export const attr=(name,v)=>'<field name="'+name+'">'+v+'</field>'
export const program=(body='')=>'<xml>'+block('go','',body)+'</xml>'
export const pause=(t,after='')=>block('control_wait',val('DURATION',t),after)
export const opt=(id,n,next='')=>block(id,attr('OPTION',n),next)
export const conditional=(sensor,yes,no,next='')=>block('control_if_else',
  '<value name="CONDITION">'+sensor+'</value><statement name="SUBSTACK">'+yes+'</statement><statement name="SUBSTACK2">'+no+'</statement>',next)
export const repeat=(n,body)=>block('control_repeat',val('TIMES',n)+'<statement name="SUBSTACK">'+body+'</statement>')
export const forever=body=>block('control_forever','<statement name="SUBSTACK">'+body+'</statement>')
const drive=(id,after='')=>block(id,val('POWER',35),after)
const point=(x,y,next='')=>block('pixel',val('X',x)+val('Y',y),next)
const sonar=block('sonar',val('CM',25))
const colour=(n,next='')=>opt('flash',n,next)
const face=(n,next='')=>opt('face',n,next)
export const pieces={
  wait:['Espera 1 s','time',pause(1)],
  brief:['Espera 0,3 s','time',pause(.3)],
  stop:['Atura els motors','motor',block('S')],
  right:['Dreta al 35 %','motor',drive('R')],
  go:['Avança al 35 %','motor',drive('F')],
  red:['Fars vermells','light',colour(0)],
  green:['Fars verds','light',colour(1)],
  heart:['Pantalla cor','light',face(1)],
  smile:['Pantalla somriu','light',face(2)],
  note:['Toca do','sound',opt('note',0)],
  dot:['Punt x 2 y 2','light',point(2,2)]
}
const step=(name,text,hint,why,expected,extra={})=>({
  name,text,hint,why,...extra,
  check:typeof expected==='string'?({code})=>code===expected:expected
})
const quiz=(question,answers,right,reason,clue)=>({question,answers,right,reason,clue})
const testIf=(test,yes,no)=>test+'T02'+yes+'J01'+no
const sensorStep=(code,key,match)=>state=>state.code===code&&match(state.inputs[key])
const radar=cm=>testIf('D'+cm,'Q01','Q02')
const clap=n=>testIf('a'+n,'E01','E04')
const line=channel=>testIf('C0'+channel,'G35','H35')+'W04'
const night=level=>'b'+level+'U02Q03J01Q00'
const rescue=(cm)=>'D'+cm+'T03Q01S00J04Q02F35W10S00'
export const projects=[
  {
    id:'viatge', title:'El primer viatge', tier:0, mins:4, concept:'Ordre i temps',
    goal:'Fes arribar en BlaiBot a la bandera.', scene:'flag',
    start:program(drive('F')),
    steps:[
      step('Fem-lo avançar','Afegeix «Espera 1 s» i prem «Prova». Fins on arriba?',
        'Prem el botó taronja sota els blocs. Mentre el robot espera, les rodes continuen girant.',
        'Ha avançat un segon. Quan s’acaba el programa, els motors es paren.','F35W10',{add:['wait','stop']}),
      step('Decideix quan para','Afegeix «Atura els motors» al final i torna a provar.',
        'Tria el botó blau. El bloc ha d’anar just després de l’espera.',
        'Ara li dius tu quan ha de parar. Així et pots quedar quiet encara que després hi posis més blocs.','F35W10S00',{add:['stop','go']}),
      step('Arriba a la bandera','Toca l’1 del bloc taronja, canvia’l per un 2 i prem «Prova».',
        'Canvia els segons, deixa la velocitat al 35 % i prem «Fet».',
        'Has arribat a la bandera! A la mateixa velocitat, el doble de temps et porta el doble de lluny a la pista.','F35W20S00',{edit:['DURATION',0]})
    ],
    quiz:quiz('Què passaria si tornessis a posar 1 segon?',['Arribaria més lluny','Es quedaria a mig camí','Giraria a la dreta'],1,
      'La durada de l’espera decideix quanta estona avança.','Recorda on s’ha aturat en la primera prova. Has canviat el temps, però la velocitat és la mateixa.'),
    remix:'Prova 3 segons al 20 %. Passaràs la bandera?'
  },
  {
    id:'cara',title:'Un somriure',tier:0,mins:4,concept:'Pantalla i seqüències',
    goal:'Dibuixa un cor i transforma’l en un somriure.',scene:'heart',
    start:program(),
    steps:[
      step('Encén la pantalla','Afegeix «Pantalla cor» i prem «Prova». Mira els punts vermells.',
        'Tria el bloc que diu «cor». Els 25 puntets de la pantalla poden dibuixar moltes formes.',
        'Cada punt és un llum petit. Encenent-ne uns quants ja tens el cor.','E01',{add:['heart','smile']}),
      step('Guarda el cor un instant','Afegeix una espera d’1 segon i prem «Prova».',
        'Toca «Espera 1 s» sota els blocs. Aquest cop el dibuix es quedarà igual.',
        'L’espera ens donarà temps per veure el primer dibuix abans del següent.','E01W10',{add:['wait','smile']}),
      step('Dibuixa un somriure','Afegeix «Pantalla somriu» al final. Prem «Prova» i compta fins a u.',
        'El somriure va després del bloc taronja. Si t’equivoques, prem «Desfés».',
        'Primer has vist el cor i després el somriure. Cada dibuix substitueix l’anterior.','E01W10E02',{add:['heart','smile']})
    ],
    quiz:quiz('Sense l’espera, quin dibuix quedaria a la pantalla?',['El somriure','El cor','Tots dos junts'],0,
      'L’última ordre de pantalla deixa el somriure dibuixat.','Llegeix els blocs de dalt a baix. Quin dibuix fas al final?'),
    remix:'Canvia el cor per una fletxa i fes que aparegui durant mig segon.'
  },
  {
    id:'semafor',title:'El semàfor',tier:0,mins:5,concept:'Fars i so',
    goal:'Encén el verd i fes sonar una nota per sortir.',scene:'traffic',
    start:program(colour(0)),
    steps:[
      step('Espera en vermell','Afegeix una espera d’1 segon després dels fars vermells. Prem «Prova».',
        'Toca «Espera 1 s». Els dos fars són al davant del robot.',
        'Els fars es queden en vermell fins que els dones un altre color.','Q01W10',{add:['wait','green']}),
      step('Dona pas','Encén els fars verds després de l’espera i prem «Prova».',
        'Tria «Fars verds». El vermell ha de durar un segon abans del canvi.',
        'L’ordre dels blocs ha fet canviar el semàfor de vermell a verd.','Q01W10Q02',{add:['green','red']}),
      step('Afegeix el so','Afegeix «Toca do» perquè se senti una nota quan els fars es tornin verds.',
        'El bloc de so va a baix de tot. També pots llegir la nota al simulador.',
        'La nota i el color ens avisen que ja podem passar.','Q01W10Q02N00',{add:['wait','note']})
    ],
    quiz:quiz('On posaries el so perquè sonés abans del verd?',['Després del verd','Just abans del verd'],1,
      'L’ordinador segueix les ordres en el mateix ordre que tu les col·loques.','Busca el bloc verd. Quin bloc llegeix primer, el de dalt o el de baix?'),
    remix:'Canvia el color dels fars i tria una altra nota amb els menús dels blocs.'
  },
  {
    id:'ball',title:'El ball del robot',tier:1,mins:6,concept:'Repeticions',
    goal:'Programa un ball amb girs a banda i banda.',scene:'dance',
    start:program(repeat(2,drive('L',pause(.3)))),
    steps:[
      step('Gira dues vegades','Prem «Prova». Mira com repeteix el gir cap a l’esquerra.',
        'El 2 de «repeteix» diu quantes vegades farà el que hi ha a dins.',
        'Ha fet el mateix gir dues vegades seguides. Ara el farem tornar.','L35W03'.repeat(2),{loop:2}),
      step('Canvia de costat','Afegeix «Dreta al 35 %» i després «Espera 0,3 s» dins de la repetició.',
        'Toca primer el botó blau i després el taronja. Quedaran dins del bloc gran.',
        'Ha girat el mateix temps a cada banda. En acabar mira cap on mirava al principi.','L35W03R35W03'.repeat(2),{add:['right','brief'],target:'SUBSTACK',loop:2}),
      step('Un ball més llarg','Canvia el 2 de «repeteix» per un 3 i torna a provar.',
        'Toca el nombre de dalt del bloc taronja gran. Deixa les dues esperes iguals.',
        'Un sol canvi i ara el robot fa tres parelles de girs.','L35W03R35W03'.repeat(3),{edit:['TIMES',0],loop:3})
    ],
    quiz:quiz('Tres voltes del ball, amb dos girs a cada volta. Quants girs fa?',['Dos','Tres','Sis'],2,
      'Són dos girs cada vegada. Dos més dos més dos fan sis.','Compta un gir a l’esquerra i un a la dreta per cada volta.'),
    remix:'Canvia només la segona espera. On mira en BlaiBot al final?'
  },
  {
    id:'radar',title:'El radar de colors',tier:1,mins:5,concept:'Si i si no',
    goal:'Fes que els fars avisin quan hi ha un obstacle.',scene:'radar',input:'distance',initial:50,
    start:program(conditional(sonar,colour(0),colour(1))),
    steps:[
      step('Acosta l’obstacle','Posa el sonar a 10 cm i prem «Prova». De quin color són els fars?',
        'Mou la barra del simulador o prem «10 cm». Deixa el nombre del bloc a 25.',
        '10 és més petit que 25. Es compleix la condició i els fars són vermells.',sensorStep(radar(25),'distance',v=>v===10),{preset:10}),
      step('Allunya l’obstacle','Posa el sonar a 30 cm. Quin color creus que veuràs? Prem «Prova».',
        'Canvia la distància del simulador, sense tocar el bloc del sensor.',
        '30 és més gran que 25. Ha fet el que hi ha sota «si no» i s’ha encès el verd.',sensorStep(radar(25),'distance',v=>v===30),{preset:30}),
      step('Canvia el límit','Deixa el sonar a 30 cm. Toca el 25 del bloc i canvia’l per un 40.',
        'Ara canvia el número del bloc blau clar. L’obstacle es queda al mateix lloc.',
        'Amb l’obstacle a 30 cm, el límit de 40 fa que es torni a encendre el vermell.',sensorStep(radar(40),'distance',v=>v===30),{edit:['CM',0],preset:30})
    ],
    quiz:quiz('Si el bloc diu «menys de 40» i el sonar marca 40, quin color veuràs?',['Vermell','Verd'],1,
      '40 és igual a 40. Només s’encén el vermell per sota del límit.','El signe < vol dir «més petit». Pensa si 40 és més petit que 40.'),
    remix:'Prova 39, 40 i 41 cm. Troba el punt exacte on canvia el color.'
  },
  {
    id:'palmada',title:'Una palmada',tier:1,mins:5,concept:'Intensitat del so',
    goal:'Fes aparèixer un cor quan hi hagi prou soroll.',scene:'sound',input:'sima',initial:70,
    start:program(conditional(block('hear',val('PCT',50)),'',face(4))),
    steps:[
      step('Omple el «si»','Afegeix un cor a la primera branca. Amb el so al 70 %, prem «Prova».',
        'Toca «Pantalla cor». La barra representa el so. El navegador no escolta el micròfon.',
        'El so supera el 50 %. S’ha encès el cor.',sensorStep(clap(50),'sima',v=>v===70),{add:['heart','smile'],target:'SUBSTACK',preset:70}),
      step('Fes silenci','Baixa el so simulat al 20 % i prem «Prova». Què surt en lloc del cor?',
        'Toca «20 %» al simulador. Mantén el número del bloc a 50.',
        'Quan el so és fluix, s’executa el «si no» i veus la creu.',sensorStep(clap(50),'sima',v=>v===20),{preset:20}),
      step('Afluixa el límit','Baixa el 50 del bloc a 15. Deixa el so al 20 % i torna a provar.',
        'Canvia el nombre de dins del bloc del so, sense moure la barra del simulador.',
        'Ara un so més fluix també activa el cor.',sensorStep(clap(15),'sima',v=>v===20),{edit:['PCT',0],preset:20})
    ],
    quiz:quiz('Per reaccionar només a sons forts, quin límit triaries?',['80 %','10 %'],0,
      'Com més alt és el límit, més fort ha de ser el so.','Quin dels dos nombres costa més de superar?'),
    remix:'Posa el límit a 80 i compara un so de 79 amb un de 80.'
  },
  {
    id:'linia',title:'La pista de línia',tier:1,mins:6,concept:'Sensors i bucles',
    goal:'Tria la corba amb els sensors de sota el robot.',scene:'road',input:'line',initial:0,
    start:program(repeat(4,conditional(block('line',attr('CHANNEL',2)),drive('G'),drive('H'),pause(.4)))),
    steps:[
      step('Troba la línia','Marca només el sensor 2 i prem «Prova». Mira com fa la corba.',
        'A la pista hi ha quatre caselles. Activa només la segona.',
        'El sensor 2 detecta la línia i el robot fa la corba cap a l’esquerra.',sensorStep(line(2).repeat(4),'line',v=>v===2),{loop:4}),
      step('Perd la línia','Desmarca el sensor 2. Torna a provar i compara els dos camins.',
        'Deixa les quatre caselles buides per activar el «si no».',
        'Sense la línia al sensor 2, el robot fa la corba cap a la dreta.',sensorStep(line(2).repeat(4),'line',v=>!v),{loop:4}),
      step('Prova un altre sensor','Al bloc de línia, tria el canal 1. Marca només la casella 1 i prem «Prova».',
        'Canvia el desplegable del bloc blau clar i també la casella de la pista.',
        'Ara mana el primer sensor. El robot el comprova quatre vegades.',sensorStep(line(1).repeat(4),'line',v=>v===1),{loop:4})
    ],
    quiz:quiz('Per què posem el sensor dins de «repeteix»?',['Per encendre els fars','Per llegir la línia més d’un cop'],1,
      'Cada vegada que passa pel «si», el robot torna a mirar el sensor.','Quantes vegades passa pel «si» durant la prova?'),
    remix:'Al taller lliure, marca i desmarca el canal 1 mentre el robot avança.'
  },
  {
    id:'punts',title:'Píxels a la carta',tier:2,mins:5,concept:'Coordenades',
    goal:'Dibuixa una diagonal punt a punt a la pantalla.',scene:'pixels',
    start:program(point(0,0)),
    steps:[
      step('Troba el centre','Afegeix un punt amb x 2 i y 2. Prem «Prova» i busca els dos punts.',
        'Les files i les columnes comencen a 0. El primer punt és a dalt a l’esquerra.',
        'El segon punt és a la columna del mig i a la fila del mig.','P00P22',{add:['dot','heart']}),
      step('Mou-te a la dreta','Afegeix un altre punt. Al nou bloc, canvia només la x a 4 i prem «Prova».',
        'Afegeix «Punt x 2 y 2». Després toca el primer 2 del bloc nou i posa-hi 4.',
        'Quan augmentes la x, et mous cap a la dreta. La fila és la mateixa.','P00P22P42',{add:['dot']}),
      step('Baixa fins a la cantonada','A l’últim bloc, canvia la y a 4. Torna a provar.',
        'Canvia el segon nombre de l’últim bloc. Tots dos hi han de dir 4.',
        'La y creix cap avall. Has dibuixat tres punts en diagonal.','P00P22P44',{edit:['Y',2]})
    ],
    quiz:quiz('Quin punt és a dalt a la dreta?',['x 0 y 4','x 4 y 4','x 4 y 0'],2,
      'La columna de la dreta és la 4 i la primera fila és la 0.','Per anar a la dreta, augmenta la x. A dalt de tot, la y és zero.'),
    remix:'Afegeix els dos punts que falten per completar la diagonal.'
  },
  {
    id:'nit',title:'El far de nit',tier:2,mins:6,concept:'Negació',
    goal:'Encén uns fars grocs quan es faci fosc.',scene:'moon',input:'simb',initial:65,
    start:program(conditional(block('negate','<value name="BOOL">'+block('bright',val('PCT',40))+'</value>'),colour(3),colour(7))),
    steps:[
      step('Fes que sigui de nit','Posa la llum al 10 % i prem «Prova». Fixa’t en el «no» del bloc.',
        'El sensor pregunta si la llum arriba al 40 %. El «no» gira la resposta.',
        'Amb poca llum, «no arriba al 40 %» és cert. S’encenen els fars.',sensorStep(night(40),'simb',v=>v===10),{preset:10}),
      step('Ha sortit el sol','Puja la llum al 60 % i prem «Prova». Què passa amb els fars?',
        'Canvia només la barra de llum. La llum ara és superior al límit.',
        'Com que hi ha prou llum, la resposta s’inverteix i s’apaguen els fars.',sensorStep(night(40),'simb',v=>v===60),{preset:60}),
      step('Encén-los més aviat','Canvia el 40 del bloc per un 70 i mantén la llum al 60 %.',
        'Ara hi ha 60 % de llum. Arriba al nou límit de 70 %?',
        'Amb el límit més alt, els fars s’encenen quan encara hi ha força llum.',sensorStep(night(70),'simb',v=>v===60),{edit:['PCT',0],preset:60})
    ],
    quiz:quiz('Si traiem el «no», quan s’encendran els fars?',['Amb un 70 % de llum o més','Amb menys d’un 70 %'],0,
      'Sense el «no», els fars s’encenen quan la llum arriba al límit.','Llegeix només el bloc interior. El símbol ≥ vol dir «més gran o igual».'),
    remix:'Canvia el color de nit i afegeix una icona diferent per al dia.'
  },
  {
    id:'rescat',title:'Missió de rescat',tier:2,mins:8,concept:'Repte final',
    goal:'Combina un sensor, els fars i els motors en un sol programa.',scene:'rescue',input:'distance',initial:10,
    start:program(conditional(sonar,colour(0),colour(1))),
    steps:[
      step('Camí tallat','Si hi ha un obstacle a 10 cm, volem vermell i parar. Afegeix l’ordre que falta al «si».',
        'Afegeix «Atura els motors» al costat del vermell i prova amb el sonar a 10 cm.',
        'El robot ha triat la branca vermella i s’ha quedat quiet.',sensorStep('D25T03Q01S00J01Q02','distance',v=>v===10),{add:['go','stop'],target:'SUBSTACK',preset:10}),
      step('Camí lliure','Al «si no», fes-lo avançar 1 segon i atura’l. Prova amb el sonar a 50 cm.',
        'Afegeix «Avança», «Espera 1 s» i «Atura els motors», en aquest ordre. Tria 50 cm.',
        'Has aconseguit que avanci amb els fars verds. Ara comprovarem l’altra branca.',sensorStep(rescue(25),'distance',v=>v===50),{add:['wait','stop','go'],target:'SUBSTACK2',preset:50}),
      step('Comprova el límit','Amb el sonar a 30 cm, canvia el límit del bloc a 35 perquè es quedi quiet.',
        'El sensor compara dos nombres. Canvia el 25 del bloc per 35 i prem «30 cm» a la pista.',
        'Ha triat el vermell. Només mira la distància en arribar al «si».',sensorStep(rescue(35),'distance',v=>v===30),{edit:['CM',0],preset:30}),
      step('Revisa els dos camins','Deixa el nou límit i torna a provar a 50 cm. Avançarà?',
        'Ara canvia només el sonar a 50 cm. No modifiquis els blocs.',
        'Has provat els dos camins amb el mateix programa. Així descobrim si una correcció funciona.',sensorStep(rescue(35),'distance',v=>v===50),{preset:50})
    ],
    quiz:quiz('Si apareix un obstacle durant l’espera, el robot el veurà tot sol?',['Sí, el sonar sempre l’atura','Cal tornar a llegir el sonar'],1,
      'El «si» només llegeix el sensor quan s’executa. Prova sempre al simulador abans d’acostar-te al robot.','Compta quantes vegades arriba el programa al bloc del sonar.'),
    remix:'Fes que la pantalla mostri una creu amb el vermell i un somriure amb el verd.'
  }
]
