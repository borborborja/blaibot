# BlaiBot v3 · Scratch Blocks per al Cutebot Pro

Prototip en català per a BBC micro:bit V2 i ELECFREAKS Cutebot Pro. L’editor funciona al navegador. El servidor només lliura fitxers estàtics. El Bluetooth és el del dispositiu que obre la pàgina. Docker no necessita accés al Bluetooth ni privilegis especials.

**Actualització des de v1 o v2** — Cal instal·lar una vegada el nou receptor v3 per USB i tornar a vincular la placa si cal. Els receptors antics rebutgen la capçalera BEGIN3. Si apareix l’avís de receptor incompatible, descarrega **Receptor v3 USB** des de la pàgina. Mantenint el navegador i l’adreça, l’editor recupera els blocs vàlids de v2 o v1 i desa els canvis en una clau nova. La v3 conserva els moviments i el sensor fix de 20 cm.

**Estat** — S’ha compilat el receptor amb MakeCode PXT i s’ha provat la web en Chromium amb Bluetooth simulat. Falta validar Docker i els canvis de la v3 amb un robot físic. La primera prova l’ha de supervisar un adult amb les rodes aixecades i l’interruptor a mà.

## Obre el taller

Descomprimeix el ZIP, entra a la carpeta i executa amb Docker Compose v2.

```sh
docker compose up --build -d
```

Obre http://localhost:8080 en Chrome al mateix ordinador. La primera construcció necessita internet. Per aturar el servei executa `docker compose down`. Per provar el projecte sense Docker, executa primer amb Node 24 `npm ci && sh build.sh` (al ZIP, dist ja està construïda). Després executa `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`.

Prem **Prova**. Veuràs com avança el robot groc un segon i s’atura. Canvia l’1 per un 2 i repeteix. Pots arrossegar blocs, tornar-los a la paleta per eliminar-los i prémer **Desfés**. **Exemples → Primer viatge** recupera el programa inicial. Els blocs es desen automàticament en aquest navegador i origen. La pista és orientativa, sense escala física ni col·lisions. El control de distància simula la lectura del sonar quan s’executa el bloc condicional.

## Tria el nivell

El menú **Nivell** canvia els blocs disponibles i conserva la pila de treball. L’avís groc indica que el programa té blocs d’un altre nivell. Els pots executar, editar o eliminar igualment. L’opció es desa al navegador. **Exemples** sempre demana confirmació abans de canviar la pila.

| Nivell | Què hi trobaràs | Prova |
| --- | --- | --- |
| Principiant | Inici A, avançar, girar a cada costat, aturar, esperar, fars junts, pantalla i notes | Primer viatge, Llums i so |
| Mitjà | Afegeix marxa enrere, corbes, repeticions, si, si / si no, línia, sonar, llum, micròfon, botó, logo, gestos, fars independents, efectes, volum i melodies | Pista de línia, Palmada, Obstacle |
| Avançat | Afegeix negació simple, patrons, gris, desviació, encoders, inclinació, acceleració, temperatura, brúixola, píxels i servos opcionals | Una volta |

**Pista de línia** llegeix el canal 2 vuit vegades i corregeix la direcció cada 0,2 s. Canvia la casella 2 mentre simules. És un exercici per ajustar a la pista, sense seguiment garantit. **Una volta** posa a zero els comptadors i atura les rodes en detectar 360° a la roda esquerra o al final de nou comprovacions. Els graus són de roda, no del xassís. El simulador posa a zero els controls de gir quan rep aquesta ordre. Els valors posteriors s’han de moure manualment durant la prova.

**Palmada** comprova deu vegades si el nivell de so arriba al 45 %. A **Simula**, posa el so a 60 i prem **Fet** i **Prova**. Apareixerà un cor i els fars es posaran verds. Aquest exemple no activa ni l’altaveu ni els motors. Amb 10 no s’activa. A la placa, fes una palmada durant la prova. El receptor conserva el pic mostrejat entre comprovacions, el reinicia en llegir i en acabar una nota. El soroll ambiental, l’altaveu o els motors també poden activar el bloc. No reconeix paraules ni grava ni transmet àudio. La web no demana accés al micròfon.

**Llums i so** combina fars, dibuix i dues notes. Prova d’afegir-hi un efecte i una melodia a Mitjà. Cada nota dura 0,2 s i compta com a espera. Una ordre de moviment continua vigent mentre sona. El botó quadrat de la web només atura la simulació. **B** atura el robot i el so. L’interruptor físic és el recurs d’emergència.

### Matriu de cobertura i proposta de màxims

A totes les files amb receptor «Sí» hi ha blocs, compilació a instruccions i codi dins el HEX v3. «Simulat» vol dir que es pot provar al navegador o amb els dobles de prova de check.mjs. **La v3 no s’ha provat en maquinari físic**. No es pressuposa una resposta concreta dels motors, la ràdio o els sensors. La telemetria web és artificial. La placa pren les seves pròpies lectures quan executa el programa.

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
| micro:bit V2, Bluetooth | Sí, programa complet per UART | GATT simulat, inclosos errors i versions antigues. Sense ràdio MakeCode simultània |
| Ports S1–S4, servos **opcionals** | Sí, posicionals de 180° | Mostra port i angle. Sense moviment real verificat. No connectis servos continus |
| Motor extern, tira LED addicional, mòduls I²C, càmera, altres pins i entrades tàctils externes | Pendents, accessoris no inclosos | Cal concretar el mòdul, alimentació i conflictes de pins. No hi ha accés genèric lliure als pins |

**Revisions i fonts.** ELECFREAKS diferencia [V1.0/V1.1, V2.0.2 i V2.1.0](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/cutebot-pro-version-upgrade-information/). El receptor segueix les dues famílies de protocol de l’extensió, no identifica subversions. Consulta la [descripció del conjunt](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/products-description/), les fonts I²C al final del document, el [maquinari micro:bit](https://tech.microbit.org/hardware/), les [entrades de MakeCode](https://makecode.microbit.org/reference/input), el [nivell de so](https://makecode.microbit.org/reference/input/sound-level), la [matriu](https://makecode.microbit.org/reference/led) i la [sortida de so](https://makecode.microbit.org/reference/music). La v3 requereix una micro:bit V2 en tots dos xassissos.

**LED de sota.** L’[exemple 05 del Pro](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/cases-libraries/cutebot-pro-case-05/) enllaça el [programa oficial](https://makecode.microbit.org/_MqxCqxJquPAs) que utilitza P15 amb vuit posicions. La fitxa del Pro enumera dos llums Rainbow. El bloc «sota» transmet només dues posicions WS2812 en ordre GRB, amb brillantor limitada. Prova primer el número 1 en vermell i el 2 en blau. Els números són l’ordre del bus. No connectis altres mòduls a P15. Prova-ho amb el navegador desconnectat. Per fer-los parpellejar, repeteix una ordre de color, una espera, una ordre d’apagat i una altra espera.

**Llum i so.** El receptor inicialitza la [mesura de llum](https://makecode.microbit.org/reference/input/light-level) en arrencar per descartar la primera lectura nul·la. La [sortida de so als pins](https://makecode.microbit.org/reference/pins/set-audio-pin-enabled) queda desactivada i l’altaveu intern s’activa.

**Brúixola.** El primer A d’un programa amb rumb després d’engegar només calibra amb les rodes aturades. Segueix les indicacions de la placa i prem A un altre cop per executar. Mantén-la lluny de metalls i comprova el rumb amb motors aturats. Els motors i els imants poden distorsionar-lo. Reinicia, reenvia i repeteix si cal.

**Extres.** No cal cap servo per utilitzar els exemples. Els ports S1–S4 utilitzen les ordres del fabricant 0x0D i 0x40. Utilitza només servos compatibles amb la tensió de la bateria i el recorregut mecànic, amb el robot apagat en connectar. Comença sense càrrega. B no talla l’alimentació del servo ni desfà l’última posició.

## Un repte amb sensors

Tria **Exemples → Obstacle** i accepta substituir els blocs. Si vols conservar el programa, fes-ho en un altre perfil. A la pista de proves, mou el control del sonar i prem **Prova** després de cada canvi.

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
| Repeticions | 1–10 | 1 |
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

1. Conserva el projecte anterior de la micro:bit si el vols recuperar. Amb un cable USB de dades copia **web/BlaiBot.hex** (també disponible a **Receptor v3 USB**) a la unitat MICROBIT. La càrrega substitueix el firmware anterior. Espera que acabi de parpellejar. No cal instal·lar PXT.
2. Amb el robot apagat, col·loca la placa amb l’orientació indicada pel fabricant. Alimenta el Cutebot Pro amb les bateries, amb les rodes a l’aire. Activa Bluetooth al dispositiu del navegador. Per aparellar, mantén A i B, prem breument RESET i deixa anar A i B quan aparegui el patró de Bluetooth. Vincula la BBC micro:bit des del sistema si ho permet o segueix la petició d’aparellament. Torna al mode normal del receptor després de vincular. Consulta la [guia de micro:bit](https://support.microbit.org/support/solutions/articles/19000051025). El receptor usa la configuració de vinculació i llista de dispositius admesos de PXT. Pot caldre tornar a vincular després de carregar el HEX.
3. Amb la micro:bit en mode normal i les altres aplicacions desconnectades, prem **Enviar per Bluetooth**. Autoritza els permisos del sistema i selecciona la placa al diàleg del navegador. L’autorització web i l’aparellament del sistema són passos diferents. Espera **Rebut!** i el punt central a la placa. Si falla, no premis A fins que un nou enviament s’hagi confirmat. Pot haver-hi un programa anterior o haver-se perdut la confirmació final. Revisa permisos, bateria i aparellament. Si cal, oblida la placa, torna-la a vincular i reenvia.
4. Tanca la pestanya sense tallar l’alimentació del robot. Prem **A**. Les rodes haurien de girar endavant al 35 % durant un segon i parar. Repeteix i prem **B** durant el moviment per comprovar l’aturada. Si no para, talla l’alimentació. Comprova els girs i el sonar amb les rodes aixecades abans de provar-lo a terra en un espai lliure. B és un control de programari. El sonar només es consulta quan s’arriba al bloc corresponent i no evita xocs automàticament.
5. Torna a enviar els blocs després de cada reinici o apagada. El receptor queda instal·lat a la memòria flaix i el programa queda a la RAM. Amb la placa encesa, pots repetir el programa amb A tants cops com vulguis sense cap connexió.

## Navegadors

- **Mac** — Prova primer Chrome actual, amb permís Bluetooth a Privadesa i seguretat. Safari i Firefox no són l’objectiu d’aquest prototip.
- **Pixel / GrapheneOS** — Cal un navegador que exposi navigator.bluetooth, permisos de dispositius propers i Bluetooth. No s’ha verificat Vanadium. Per servir la pàgina des d’un altre ordinador configura un servidor intermediari HTTPS amb un certificat de confiança que apunti a 127.0.0.1:8080. El compose només escolta localment. Una IP de xarxa local amb HTTP no ofereix un context segur. Una alternativa de desenvolupament amb Android i ADB autoritzat és `adb reverse tcp:8080 tcp:8080` i obrir localhost:8080 al mòbil connectat a l’ordinador. Aquest cable és per a la web, no per al robot.
- **Linux** — Depèn de Chromium, BlueZ i el paquet del navegador. La [documentació de Chrome](https://developer.chrome.com/docs/capabilities/bluetooth) indica que pot requerir funcions experimentals. Si no hi ha Web Bluetooth, es pot editar i simular igualment.

## Què es compila

L’editor reutilitza [Scratch Blocks](https://github.com/scratchfoundation/scratch-blocks) 2.2.27, els blocs originals d’espera, repetició i condició, i blocs nous de robot. Una única pila amb inici A. Admet avançar, retrocedir i girar sobre l’eix (1–60 % enter), parar, esperar de 0,1 a 9,9 segons, repetir d’1 a 10 vegades i fer servir «si» o «si / si no» amb el sonar o els quatre sensors de línia. També permet corbes i fars RGB. Sense eco, la condició és falsa. Afegeix una espera després del moviment perquè tingui durada. Màxim de 99 ordres desplegades, 8 nivells de control i 29 segons d’esperes i notes. El receptor atura els motors al final i limita l’execució a aproximadament 30 segons. No admet projectes .sb3, escenari, personatges, variables, scripts paral·lels, bucles infinits o altres extensions.

- **firmware/main.ts** es compila a HEX exclusiu per a micro:bit V2 (PXT_COMPILE_SWITCHES=csv-mbcodal) amb [PXT micro:bit](https://github.com/microsoft/pxt-microbit) 9.1.3. Per reconstruir amb Node 24, executa `sh firmware/build.sh` i torna a construir la web. El pas export.mjs verifica les sumes de comprovació i omet les metadades de projecte posteriors al final del HEX. Els fonts es lliuren per separat. El controlador segueix el [protocol ELECFREAKS 2.1.2](https://github.com/elecfreaks/pxt-cutebot-pro) amb detecció I²C de les revisions 1 i 2 i sonar P8/P12. Llicències a web/.
- **core.mjs** compila els blocs a instruccions ASCII de tres caràcters. F35W10S00 significa avançar al 35 %, esperar deu dècimes i aturar. Les repeticions s’expandeixen. I seguida de dos dígits salta aquell nombre d’instruccions si el sensor fix no detecta l’obstacle. D i C llegeixen el sonar i el canal respectivament i exigeixen una instrucció T de salt si el resultat és fals. J salta la branca alternativa. G i H són les corbes. M porta un dígit de selecció de far (0 tots, 1 esquerre, 2 dret) i una màscara RGB (1 vermell, 2 verd, 4 blau). Els límits compten les dues branques i les instruccions de salt.
- El navegador envia BEGIN3, fragments amb prefix + de fins a 15 caràcters de programa i END seguit de la longitud. Les línies acaben amb LF. El [servei UART de MakeCode](https://makecode.microbit.org/reference/bluetooth/start-uart-service) retorna cada línia. El navegador comprova cada eco i desconnecta després de l’última confirmació. El receptor només substitueix el programa en validar el final. L’execució comença amb A.
- La reprogramació completa per BLE amb DFU o actualització parcial exigeix un carregador, format d’imatge i protocol compatibles. Aquest projecte evita regravar la flaix a cada canvi i usa UART amb un intèrpret propi. L’aplicació oficial de micro:bit serveix per a altres fluxos de càrrega de firmware. No cal tenir-la oberta per executar BlaiBot.

Els sensors nous fan servir els codis a–r seguits de T (salta si és fals) o U (salta si és cert, per al bloc «no»). Admet una negació per condició. Es poden combinar condicions niades. E i P controlen la pantalla, Q els dos fars, Y els dos LED inferiors, V i N el volum i la nota, X els comptadors i u–x els servos. Les melodies i els efectes es despleguen en instruccions simples.

El receptor limita el programa a 297 bytes. Comprova salts, camps i temps total abans de confirmar. Durant l’execució comprova B i el temps al bucle principal, cada 15 ms en esperes i notes i en una tasca cooperativa separada. Les notes es generen sense bloquejar el fil durant tota la durada. La lectura ultrasònica té un temps límit de 25 ms. Una escriptura I²C fallida interromp el programa, intenta aturar els motors i dibuixa una creu. Si la detecció inicial falla, apaga, revisa la connexió i torna a engegar. Cap mesura de programari garanteix l’aturada davant una avaria del bus o del controlador. Tingues sempre accés a l’interruptor.

## Proves reproduïbles

Amb Node 24 i el servei de Docker en marxa, executa

```sh
npm ci
npx playwright install chromium
URL=http://localhost:8080 node check.mjs
```

Per provar els canvis sense Docker, executa `sh build.sh`, serveix dist com s’ha indicat i utilitza la mateixa URL. Es pot definir CHROME amb la ruta d’un executable Chromium local. Les proves escriuen dues captures locals.

S’ha provat una construcció neta amb npm ci i sh build.sh servida per HTTP local. Playwright ha verificat el programa inicial, l’enviament simulat i arrossegar un bloc desconnectat en Chromium a 1280 i 393 píxels. El test també transpila el mateix main.ts per executar-lo en una màquina virtual de Node amb rellotge, botons, sonar, I²C i BLE simulats. Comprova els dos protocols de motor, la desconnexió abans d’executar, l’aturada, el control condicional i la conservació del programa davant d’un error abans del final. També es comproven els canvis de nivell amb conservació del programa, els exemples, els nous camps, les ordres de cada sensor, la calibració prèvia, el so interromput, els servos, el límit de temps i l’error d’escriptura I²C. Aquestes proves no validen la ràdio, el temps real dels motors, la vinculació del sistema ni la imatge de Docker.


## Fonts i atribució

Consulta [les especificacions del Cutebot Pro](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/specifications/) i les implementacions [principal](https://github.com/elecfreaks/pxt-cutebot-pro/blob/v2.1.2/main.ts), [v1](https://github.com/elecfreaks/pxt-cutebot-pro/blob/v2.1.2/v1.ts) i [v2](https://github.com/elecfreaks/pxt-cutebot-pro/blob/v2.1.2/v2.ts) d’ELECFREAKS. El canal 1 correspon al bit menys significatiu. La placa v1 usa les ordres 0x12 i 0x0F per a línia i fars. La v2 usa 0x60 i 0x20. Es tracta de revisions del robot, independents de la versió de la micro:bit i del protocol BlaiBot.

Vegeu [web/NOTICE.txt](web/NOTICE.txt) per a les atribucions i les llicències de tercers. El paquet web es construeix des dels fonts de Scratch Blocks amb els textos propis de ca.mjs. Els fitxers de dependències fixen les versions utilitzades. El paquet ZIP inclou dist per provar-lo sense instal·lar Node. El repositori només requereix els fonts, els fitxers de construcció i el receptor preparat per a USB.
