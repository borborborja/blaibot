# Guia del taller lliure i del robot

[Torna a la portada](../README.md) · [Tutorials i activitats](aprendre.md) · [Execució en directe](directe.md) · [Comandament](comandament.md) · [iPad](ipad.md)

A **Taller lliure**, prem **Guia** per fer un recorregut de dotze passos. Cada targeta assenyala una part de la pantalla. Toca **Escolta** per sentir l’explicació o avança amb les fletxes. Pots tancar la guia amb Esc sense canviar els blocs.

**Desa** conserva una versió amb nom. Obre-la des de **Programes**. Amb **Blocs → Meus** pots crear un bloc o agrupar peces que ja tens al programa. Toca qualsevol bloc rosa per editar-lo amb la mateixa paleta i provar-lo tot sol al simulador. **Aplica** et torna al programa. **Desa a Meus** també el deixa a la paleta. [Aprèn a crear i reutilitzar els dos intermitents](programes.md).

## Exemples del Cutebot Pro

A **Exemples**, busca per paraula, nivell o tema i marca els preferits. **Obre al taller** conserva la feina anterior. La fletxa del costat permet una substitució ràpida amb confirmació. Cada exemple té un enllaç **Com funciona?** amb una explicació parlada, una prova bloc a bloc i un repte. Consulta la [llista completa i la guia de les palmades i la línia negra](exemples.md). Les situacions de **Simula** només s’utilitzen al navegador.

## Fes lloc per als blocs

Al [taller lliure](https://borborborja.github.io/blaibot/#taller) pots combinar tres controls.

| Toca | Què canvia | Com ho recuperes |
| --- | --- | --- |
| **Simulador** | Amaga la pista i l’ajuda. Si hi ha una simulació, l’atura. El navegador recorda la tria al taller. | Toca **Simulador** una altra vegada. |
| **Amplia** | Amaga la capçalera durant l’edició. Si la placa està connectada per USB, **Atura** queda a la barra. | Toca **Menú** o prem Esc. |
| **Blocs** | Amaga la columna de peces. En una tauleta estreta, la paleta i el simulador comparteixen espai i s’alternen. | Toca **Blocs** de nou. |

![Taller ampliat en horitzontal amb la paleta visible i el simulador amagat](tauleta.png)

Pots girar la tauleta i conservar l’ampliació. El botó **Centra** torna a situar la pila a la vista. Si és molt llarga, mostra l’inici amb una mida llegible. Per mirar com treballa el robot, **En directe** obre el monitor i torna a la vista anterior quan el tanques.

## Una volta o per sempre?

1. Obre [Cor sense fi](https://borborborja.github.io/blaibot/#batec). Prem **A** al simulador. Un batec encén el cor mig segon i l’apaga mig segon.
2. Prem **B** i canvia només la primera espera. Prediu com canviarà el batec. Prem **A** i compara la primera i la segona volta.
3. Per fer el teu propi bucle, tria **Mitjà → Blocs → Control → per sempre**. Col·loca’l al final, fora dels altres blocs de control. Arrossega les ordres que vulguis repetir a dins. Els blocs que deixis abans del bucle es fan una vegada.
4. Prova **Exemples → Un minut** si vols que el programa acabi tot sol. Dues imatges i dues esperes d’un segon repetides 30 vegades sumen 120 ordres i 60 segons d’esperes. Carregar un exemple substitueix els blocs del taller després de confirmar-ho.

Toca el **comptador** al costat de **Guia**. El màxim és de 500 ordres i 120 segons d’esperes i notes. El recompte reserva les dues branques d’un «si» encara que en cada passada només se n’executi una. Els efectes i les melodies poden ocupar diverses ordres. «Per sempre» reserva una marca i una sola còpia del contingut. El temps compta els blocs inicials i una volta. El programa pot seguir fent voltes fins que l’aturis.

**Amb motors**, posa **atura els motors** al final de la volta. El compilador comprova els dos camins dels condicionals i rebutja més de 29 segons seguits d’esperes i notes en moviment. Un gir o un canvi de velocitat no reinicia aquest comptador. La placa també comprova el temps real i talla l’execució autònoma si arriba als 30 segons de moviment continu. Per acabar el programa, prem **B** a la micro:bit, **Atura** amb l’USB connectat o **Atura el robot** en directe. El botó del simulador només atura la prova de la pantalla.

## Tria el nivell

El menú **Nivell** canvia els blocs disponibles i conserva la pila de treball. L’avís groc indica que el programa té blocs d’un altre nivell. Els pots executar, editar o eliminar igualment. L’opció es desa al navegador. **Exemples** sempre demana confirmació abans de canviar la pila.

| Nivell | Què hi trobaràs | Prova |
| --- | --- | --- |
| Principiant | Inici A, avançar, girar a cada costat, aturar, esperar, fars junts, pantalla i notes | Primer viatge, Llums i so |
| Mitjà | Afegeix marxa enrere, corbes, repeticions, si, si / si no, línia, sonar, llum, micròfon, botó, logo, gestos, fars independents, efectes, volum i melodies | Cor sense fi, Un minut, Pista de línia, Palmada, Obstacle |
| Avançat | Afegeix negació simple, patrons, gris, desviació, encoders, inclinació, acceleració, temperatura, brúixola, píxels i servos opcionals | Una volta |

**Pista de línia** llegeix el canal 2 vuit vegades i corregeix la direcció cada 0,2 s. Canvia la casella 2 mentre simules. És un exercici per ajustar a la pista, sense seguiment garantit. **Una volta** posa a zero els comptadors i atura les rodes en detectar 360° a la roda esquerra o al final de nou comprovacions. Els graus són de roda, no del xassís. El simulador posa a zero els controls de gir quan rep aquesta ordre. Els valors posteriors s’han de moure manualment durant la prova.

**Palmada** comprova deu vegades si el nivell de so arriba al 45 %. A **Sensors**, posa el so a 60 i prem **Fet** i **Prova**. Apareixerà un cor i els fars es posaran verds. Aquest exemple no activa ni l’altaveu ni els motors. Amb 10 no s’activa. A la placa, fes una palmada durant la prova. El receptor conserva el pic mostrejat entre comprovacions i el reinicia en llegir i en acabar una nota. En directe, les pauses conserven el pic anterior sense mostrejar sorolls nous. El soroll ambiental, l’altaveu o els motors també poden activar el bloc. No reconeix paraules ni grava ni transmet àudio. La web no demana accés al micròfon.

**Llums i so** combina fars, dibuix i dues notes. Prova d’afegir-hi un efecte i una melodia a Mitjà. Cada nota dura 0,2 s i compta com a espera. Una ordre de moviment continua vigent mentre sona. El botó quadrat de la pista només atura la simulació. El botó vermell del monitor en directe demana aturar el robot. **B** atura el robot i el so. L’interruptor físic és el recurs d’emergència.

### Què funciona i què falta provar

A totes les files amb receptor «Sí» hi ha blocs, compilació a instruccions i codi dins el HEX v4.4. «Simulat» vol dir que es pot provar al navegador o amb els dobles de prova de check.mjs. **El receptor v4.4 encara s’ha de provar en maquinari físic**. No es pressuposa una resposta concreta dels motors, la ràdio o els sensors. Les lectures de la pista són simulades. En directe, el navegador mostra les dades que envia la placa.

| Maquinari o funció | Receptor | Simulació o límit |
| --- | --- | --- |
| Pro, dos motors amb encoder | Sí, potència, marxa, gir, corbes, parada | Moviment orientatiu sense escala ni inèrcia |
| Pro, velocitat de cada roda i gir acumulat amb signe convertit a magnitud | Sí, llindars i posada a zero | Entrades manuals i trames simulades. No converteix el gir en cm |
| Pro, quatre sensors IR de línia | Sí, canals individuals, 16 patrons exactes en ordre 1–4, gris per canal, desviació absoluta | Caselles i controls manuals. ● equival a bit actiu. S’ha de verificar la polaritat a la pista |
| Mòdul ultrasònic del conjunt Pro, cal muntar-lo | Sí, P8 emissió i P12 eco | Distància configurable o sense eco |
| Pro, dos fars RGB | Sí, esquerre, dret o tots, set colors i apagat, alternança, seqüència i doble flaix | Dos indicadors al vehicle. Sense mescla RGB arbitrària |
| Pro, dos LED Rainbow inferiors | Sí, experimental, P15, per separat o junts | Dos punts petits a la part posterior del dibuix. Cal verificar ordre, color i temporització amb el maquinari de cada revisió |
| Pro, receptor IR de comandament | Pendent | El comandament és un accessori. El controlador oficial usa codi nadiu addicional que no s’ha integrat amb BLE |
| Pro, brunzidor i indicadors de bateria | Pendent | La sortida d’àudio externa queda desactivada. Sense lectura de càrrega validada |
| Pro V2.1.0, giroscopi | Pendent | La versió oficial millora el gir, sense lectura directa implementada aquí |
| Pro, control PID per distància o angle del vehicle | Pendent | Abans d’integrar-lo cal resoldre la interrupció segura de maniobres i validar la geometria |
| micro:bit V2, A, B, logo tàctil | Sí, A inicia i es pot consultar durant l’execució, logo consultable, B reservat a parar | Caselles A i logo. B es prova al doble de placa |
| micro:bit V2, acceleròmetre | Sí, magnitud, inclinació lateral i longitudinal absolutes, cara amunt/avall, esquerra/dreta i sacsejada recent | Controls i caselles. La sacsejada física dura 0,5 s en memòria |
| micro:bit V2, magnetòmetre | Sí, nord, est, sud, oest | Rumb manual. Sense camp magnètic brut. Cal calibrar |
| micro:bit V2, llum i temperatura | Sí, llum de la matriu i temperatura del processador | Controls manuals. No són lux ni temperatura ambient calibrada |
| micro:bit V2, micròfon | Sí, intensitat relativa de 0–255 convertida a percentatge | Control manual de nivell. Sense àudio del navegador com a entrada |
| micro:bit V2, altaveu | Sí, notes de do a do, volum i dos senyals musicals curts propis | Web Audio i nom de la nota |
| micro:bit V2, pantalla 5×5 | Sí, esborrar, icones i punts acumulatius | Matriu de 25 indicadors |
| micro:bit V2, USB | Sí, gravació dels blocs, enviament temporal, directe i aturada | [Web Serial i WebUSB simulats](usb.md) i verificació del HEX |
| micro:bit V2 sola | Sí, amb el receptor v4.4. LED, altaveu, sensors integrats i control de flux | [Toca el logo](https://borborborja.github.io/blaibot/#placa) mostra la pantalla i els botons A i B. La prova també funciona en directe i amb A. |
| micro:bit V2, Bluetooth | Sí, programa complet per UART | GATT simulat, inclosos errors i versions antigues. Sense ràdio MakeCode simultània |
| Ports S1–S4, servos **opcionals** | Sí, posicionals de 180° | Mostra port i angle. Sense moviment real verificat. No connectis servos continus |
| Motor extern, tira LED addicional, mòduls I²C, càmera, altres pins i entrades tàctils externes | Pendents, accessoris no inclosos | Cal concretar el mòdul, alimentació i conflictes de pins. No hi ha accés genèric lliure als pins |

**Revisions i fonts.** ELECFREAKS diferencia [V1.0/V1.1, V2.0.2 i V2.1.0](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/cutebot-pro-version-upgrade-information/). El receptor segueix les dues famílies de protocol de l’extensió, no identifica subversions. Consulta la [descripció del conjunt](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/products-description/), les fonts I²C al final del document, el [maquinari micro:bit](https://tech.microbit.org/hardware/), les [entrades de MakeCode](https://makecode.microbit.org/reference/input), el [nivell de so](https://makecode.microbit.org/reference/input/sound-level), la [matriu](https://makecode.microbit.org/reference/led) i la [sortida de so](https://makecode.microbit.org/reference/music). La v4.1 requereix una micro:bit V2 en tots dos xassissos.

**LED de sota.** L’[exemple 05 del Pro](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/cases-libraries/cutebot-pro-case-05/) enllaça el [programa oficial](https://makecode.microbit.org/_MqxCqxJquPAs) que utilitza P15 amb vuit posicions. La fitxa del Pro enumera dos llums Rainbow. El bloc «sota» transmet només dues posicions WS2812 en ordre GRB, amb brillantor limitada. Prova primer el número 1 en vermell i el 2 en blau. Els números són l’ordre del bus. No connectis altres mòduls a P15. Prova-ho amb el navegador desconnectat. Per fer-los parpellejar, repeteix una ordre de color, una espera, una ordre d’apagat i una altra espera.

**Llum i so.** El receptor inicialitza la [mesura de llum](https://makecode.microbit.org/reference/input/light-level) en arrencar per descartar la primera lectura nul·la. La [sortida de so als pins](https://makecode.microbit.org/reference/pins/set-audio-pin-enabled) queda desactivada i l’altaveu intern s’activa.

**Brúixola.** El primer A d’un programa amb rumb després d’engegar només calibra amb les rodes aturades. Segueix les indicacions de la placa i prem A un altre cop per executar. Mantén-la lluny de metalls i comprova el rumb amb motors aturats. Els motors i els imants poden distorsionar-lo. Reinicia, reenvia i repeteix si cal.

**Extres.** No cal cap servo per utilitzar els exemples. Els ports S1–S4 utilitzen les ordres del fabricant 0x0D i 0x40. Utilitza només servos compatibles amb la tensió de la bateria i el recorregut mecànic, amb el robot apagat en connectar. Comença sense càrrega. B no talla l’alimentació del servo ni desfà l’última posició.

## Un repte amb sensors

Tria **Exemples → Obstacle** i accepta substituir els blocs. Aquesta acció només canvia els blocs del taller lliure. Es pot fer la prova en un altre perfil per mantenir-ne una còpia. A la pista de proves, mou el control del sonar i prem **Prova** després de cada canvi.

- Amb 10 cm el robot encén els dos fars vermells i s’atura.
- Amb 30 cm i el canal 1 marcat, encén els fars verds i fa una corba cap a l’esquerra durant un segon.
- Desmarca el canal 1 per canviar de sentit. A la placa real els valors provenen dels sensors, independentment de les caselles de la web.

El sonar compara estrictament la distància amb el llindar. Sense eco el resultat és fals. Cada condició només mesura una vegada. Un obstacle que aparegui més tard no atura automàticament el robot. Les corbes fan avançar les dues rodes i redueixen la velocitat interior a la meitat arrodonida cap avall, amb un mínim de l’1 %. Els girs sobre l’eix inverteixen una roda.

**Comprovar la línia** — Sense blocs de motor, prova «si línia 1 activa, far tots verd, si no, far tots vermell». Col·loca cada canal sobre la línia i sobre el fons i prem A a cada prova. Repeteix-ho per als canals 2, 3 i 4. «Activa» és el bit 1 del canal del fabricant. Verifica el contrast i l’ordre físic abans de fer servir una pista. Els fars esquerre, dret o tots dos admeten set colors i apagat. Conserven el color fins a la següent ordre o fins a tallar l’alimentació. B atura els motors.

### Límits mentre edites

Toca un nombre per obrir el selector. Pots moure la barra o escriure i enganxar un valor. El botó **Fet** es desactiva amb un valor fora de rang. **Cancel·la** manté el nombre anterior. S’admet tant coma com punt decimal.

| Camp | Valors admesos | Pas |
| --- | --- | --- |
| Velocitat | 1–60 % | 1 |
| Espera | 0,1–9,9 s | 0,1 |
| Repeticions | 1–99 o «per sempre» | 1 |
| Llindar del sonar | 2–99 cm | 1 |
| So, llum, gris, volum | 1–99 % | 1 |
| Temperatura del processador | 1–99 °C | 1 |
| Inclinació absoluta | 1–90° | 1 |
| Acceleració | 0,1–2 g | 0,1 |
| Velocitat de roda | 1–99 cm/s | 1 |
| Gir acumulat | 1–99 desenes de graus | 10° |
| Desviació de la línia | 1–30 centenes | 100 |
| Píxel x i y | 0–4, origen superior esquerre | 1 |
| Servo posicional | 0–90 parells de graus | 2° |

Els canals i els fars són llistes tancades. El carregador rebutja un programa desat amb valors incorrectes i mostra l’exemple. El compilador revisa també la forma de la pila, les opcions i el límit total. El receptor torna a validar el programa abans de substituir l’anterior.

## Primera instal·lació i prova amb el robot

Per començar per cable, segueix la [guia USB](usb.md). Pots gravar el programa complet i fer que es conservi en apagar la placa. Per provar Bluetooth, segueix aquests passos.

1. Conserva el projecte anterior de la micro:bit si el vols recuperar. Amb un cable USB de dades copia **web/BlaiBot.hex** (també disponible a **El meu robot → Actualitza el firmware → Descàrrega i còpia manual**) a la unitat MICROBIT. La càrrega substitueix el firmware anterior. Espera que acabi de parpellejar. No cal instal·lar PXT.
2. Amb el robot apagat, col·loca la placa amb l’orientació indicada pel fabricant. Alimenta el Cutebot Pro amb les bateries, amb les rodes a l’aire. Activa Bluetooth al dispositiu del navegador. Per aparellar, mantén A i B, prem breument RESET i deixa anar A i B quan aparegui el patró de Bluetooth. Vincula la BBC micro:bit des del sistema si ho permet o segueix la petició d’aparellament. Torna al mode normal del receptor després de vincular. Consulta la [guia de micro:bit](https://support.microbit.org/support/solutions/articles/19000051025). El receptor usa la configuració de vinculació i llista de dispositius admesos de PXT. Pot caldre tornar a vincular després de carregar el HEX.
3. Amb la micro:bit en mode normal i les altres aplicacions desconnectades, obre **Taller lliure → Exemples → Primer viatge**. Fes servir la fletxa d’**Envia → Per Bluetooth** al costat dels blocs. Selecciona la placa si encara no està connectada. L’autorització web i l’aparellament del sistema són passos diferents. Espera **Enviat** i el punt central a la placa. Si falla, no premis A fins que un nou enviament s’hagi confirmat. Pot haver-hi un programa anterior o haver-se perdut la confirmació final. Revisa permisos, bateria i aparellament. Si cal, oblida la placa, torna-la a vincular i reenvia.
4. Tanca la pestanya sense tallar l’alimentació del robot. Prem **A**. Les rodes haurien de girar endavant al 35 % durant un segon i parar. Repeteix i prem **B** durant el moviment per comprovar l’aturada. Si no para, talla l’alimentació. Comprova els girs i el sonar amb les rodes aixecades abans de provar-lo a terra en un espai lliure. B és un control de programari. El sonar només es consulta quan s’arriba al bloc corresponent i no evita xocs automàticament.
5. Si has instal·lat el receptor sol, torna a enviar els blocs després de cada reinici o apagada. El receptor queda instal·lat a la memòria flaix i el programa queda a la RAM. Amb la placa encesa, pots repetir el programa amb A tants cops com vulguis sense cap connexió.

![Confirmació de l’enviament al taller amb una micro:bit simulada](enviat.png)

## Navegadors

- **Chromebook** — Obre l’[assistent de vinculació](https://borborborja.github.io/blaibot/#vincula) a Chrome. Si veus les barres, vincula la placa. Quan s’apagui el tic, comprova la connexió en mode normal. Consulta la [guia de Bluetooth i UART](connexio.md).
- **iPad i iPhone** — [Chrome no ofereix Web Bluetooth en aquests dispositius](https://support.google.com/chrome/answer/6362090?co=GENIE.Platform%3DiOS&hl=ca). Pots utilitzar el simulador o [passar els blocs a un altre navegador](ipad.md).

- **Mac** — Prova primer Chrome actual, amb permís Bluetooth a Privadesa i seguretat. Safari i Firefox no són l’objectiu d’aquest prototip.
- **Pixel / GrapheneOS** — Cal un navegador que exposi navigator.bluetooth, permisos de dispositius propers i Bluetooth. No s’ha verificat Vanadium. Per servir la pàgina des d’un altre ordinador configura un servidor intermediari HTTPS amb un certificat de confiança que apunti a 127.0.0.1:8080. El compose només escolta localment. Una IP de xarxa local amb HTTP no ofereix un context segur. Una alternativa de desenvolupament amb Android i ADB autoritzat és `adb reverse tcp:8080 tcp:8080` i obrir localhost:8080 al mòbil connectat a l’ordinador. Aquest cable és per a la web, no per al robot.
- **Linux** — Depèn de Chromium, BlueZ i el paquet del navegador. La [documentació de Chrome](https://developer.chrome.com/docs/capabilities/bluetooth) indica que pot requerir funcions experimentals. Si no hi ha Web Bluetooth, es pot editar i simular igualment.

## Què es compila

La mida és una decisió del protocol de BlaiBot. [program.mjs](../program.mjs) calcula l’ocupació i valida el flux del programa. Les distàncies de salt d’1 a 99 es codifiquen amb dos dígits. Per als salts més llargs, dues lletres majúscules representen la distància menys 100 en base 26, amb A igual a zero. Així, AA salta 100 ordres i AB en salta 101. Només els salts accepten lletres. Cada ordre continua ocupant tres bytes.

L’editor reutilitza [Scratch Blocks](https://github.com/scratchfoundation/scratch-blocks) 2.2.27, els blocs originals d’espera, repetició i condició, i blocs nous de robot. Una única pila amb inici A. Admet avançar, retrocedir i girar sobre l’eix (1–60 % enter), parar, esperar de 0,1 a 9,9 segons, repetir d’1 a 99 vegades o per sempre i fer servir «si» o «si / si no» amb el sonar o els quatre sensors de línia. També permet corbes i fars RGB. Sense eco, la condició és falsa. Afegeix una espera després del moviment perquè tingui durada. Màxim de 500 ordres desplegades, 8 nivells de control i 120 segons d’esperes i notes. El receptor atura els motors al final de l’execució. Les pauses confirmades del [mode en directe](directe.md) no consumeixen aquest temps. No admet projectes .sb3, escenari, personatges, variables, scripts paral·lels o altres extensions.

- [firmware/main.ts](../firmware/main.ts) es compila a HEX exclusiu per a micro:bit V2 (PXT_COMPILE_SWITCHES=csv-mbcodal) amb [PXT micro:bit](https://github.com/microsoft/pxt-microbit) 9.1.3. Per reconstruir amb Node 24, executa `sh firmware/build.sh` i torna a construir la web. El pas export.mjs verifica les sumes de comprovació i omet les metadades de projecte posteriors al final del HEX. Els fonts es lliuren per separat. El controlador segueix el [protocol ELECFREAKS 2.1.2](https://github.com/elecfreaks/pxt-cutebot-pro) amb detecció I²C de les revisions 1 i 2 i sonar P8/P12. Llicències a web/.
- [programs.mjs](../programs.mjs) i [routines.mjs](../routines.mjs) gestionen els programes i els blocs amb nom. Cada bloc incorpora les seves peces. El compilador les desplega, aplica els mateixos límits i associa cada ordre al bloc visible. Els fitxers i enllaços passen per la validació de [transfer.mjs](../transfer.mjs) abans d’obrir-se al taller.
- [core.mjs](../core.mjs) compila els blocs a instruccions ASCII de tres caràcters. F35W10S00 significa avançar al 35 %, esperar deu dècimes i aturar. Les repeticions finites es despleguen. La marca `Z00` inicia el tram final que es repetirà. L’ordre `I` seguida d’una distància salta aquell nombre d’instruccions si el sensor fix no detecta l’obstacle. D i C llegeixen el sonar i el canal respectivament i exigeixen una instrucció T de salt si el resultat és fals. J salta la branca alternativa. G i H són les corbes. M porta un dígit de selecció de far (0 tots, 1 esquerre, 2 dret) i una màscara RGB (1 vermell, 2 verd, 4 blau). Els límits compten les dues branques i les instruccions de salt.
- En un enviament temporal per Bluetooth o USB el navegador envia `BEGIN3` per als programes curts o `BEGIN4` per als llargs o indefinits, fragments amb prefix + de fins a 15 caràcters de programa i END seguit de la longitud. Les línies acaben amb LF. El receptor retorna cada línia pel mateix canal, ja sigui el [servei UART de MakeCode](https://makecode.microbit.org/reference/bluetooth/start-uart-service) o el [port sèrie USB](https://makecode.microbit.org/reference/serial/). El navegador comprova cada eco i manté la connexió després de l’última confirmació. El receptor només substitueix el programa en validar el final. L’execució comença amb A. Per alliberar la placa sense tancar el taller, prem **Connectat → Desconnecta**.
- La reprogramació completa per BLE amb DFU o actualització parcial exigeix un carregador, format d’imatge i protocol compatibles. Aquest projecte evita regravar la flaix a cada canvi i usa UART amb un intèrpret propi. L’aplicació oficial de micro:bit serveix per a altres fluxos de càrrega de firmware. No cal tenir-la oberta per executar BlaiBot.

Els sensors de la placa i les rodes fan servir els codis a–r seguits de T (salta si és fals) o U (salta si és cert, per al bloc «no»). Admet una negació per condició. Es poden combinar condicions niades. E i P controlen la pantalla, Q els dos fars, Y els dos LED inferiors, V i N el volum i la nota, X els comptadors i u–x els servos. Les melodies i els efectes es despleguen en instruccions simples.

La v4.4 reserva 1.500 bytes per al programa. Disposa de 150 segons de temps real per executar el programa llarg o una volta, inclòs el marge per als sensors. Els programes curts mantenen el límit de 30 segons. Comprova salts, camps i temps total abans de confirmar. Durant l’execució comprova B i el temps al bucle principal, cada 15 ms en esperes i notes i en una tasca cooperativa separada. Les notes es generen sense bloquejar el fil durant tota la durada. La lectura ultrasònica té un temps límit de 25 ms. Una escriptura I²C fallida interromp el programa, intenta aturar els motors i dibuixa una creu. Si la detecció inicial falla, apaga, revisa la connexió i torna a engegar. Cap mesura de programari garanteix l’aturada davant una avaria del bus o del controlador. Tingues sempre accés a l’interruptor.

## Fonts i atribució

Consulta [les especificacions del Cutebot Pro](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/specifications/) i les implementacions [principal](https://github.com/elecfreaks/pxt-cutebot-pro/blob/v2.1.2/main.ts), [v1](https://github.com/elecfreaks/pxt-cutebot-pro/blob/v2.1.2/v1.ts) i [v2](https://github.com/elecfreaks/pxt-cutebot-pro/blob/v2.1.2/v2.ts) d’ELECFREAKS. El canal 1 correspon al bit menys significatiu. La placa v1 usa les ordres 0x12 i 0x0F per a línia i fars. La v2 usa 0x60 i 0x20. Es tracta de revisions del robot, independents de la versió de la micro:bit i del protocol BlaiBot.

Vegeu [web/NOTICE.txt](../web/NOTICE.txt) per a les atribucions i les llicències de tercers. El paquet web es construeix des dels fonts de Scratch Blocks amb els textos propis de ca.mjs. Els fitxers de dependències fixen les versions utilitzades. El fitxer BlaiBot.html de la versió publicada inclou els recursos per provar-lo sense instal·lar Node. El repositori només requereix els fonts, els fitxers de construcció i el receptor preparat per a USB.
