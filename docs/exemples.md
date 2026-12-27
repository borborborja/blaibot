# 60 experiments amb el Cutebot Pro

[Tria un exemple](https://borborborja.github.io/blaibot/?v=4.9.0#tutorials/exemples) · [Obre el taller](https://borborborja.github.io/blaibot/?v=4.9.0#taller) · [Descarrega els programes editables](https://github.com/borborborja/blaibot/releases/latest/download/Exemples-Cutebot-Pro.zip)

Comença amb una pregunta. **Si pico de mans una vegada, per què el cotxe s’espera abans d’avançar?** Pensa què passaria si es mogués immediatament i després arribés una segona palmada.

## Del primer bloc al primer experiment

1. A **Taller lliure → Exemples**, busca una paraula, tria un tema o filtra per nivell. L’estrella guarda el preferit en aquest navegador. La fletxa del costat d’**Exemples** obre una tria ràpida que demana confirmació abans de substituir els blocs.
2. **Com funciona?** obre el mateix exemple que trobaràs a **Tutorials → Exemples explicats**. Fes una predicció, tria una situació a **Simula** i prem **Prova**. Amb **Bloc següent** et pots aturar entre ordres. **Continua** acaba la prova.
3. **Entén** explica la decisió en tres passos. Escolta-la en català, toca un bloc o repassa el recorregut a **Què ha fet?**. Prem **Compara amb…** per canviar les lectures i repetir el programa amb les mateixes peces.
4. **Canvia** proposa un repte. **Obre al taller** crea una còpia temporal. Pots anar a l’explicació i tornar a la còpia amb els teus canvis. Per conservar-la després de tancar la pestanya, prem **Desa**, posa-li un nom i recupera-la a **Programes**. **Desa al taller** substitueix els blocs del taller quan ho confirmes.

Les 150 situacions són lectures preparades. El navegador no escolta l’habitació. La pista mostra l’efecte de les ordres. Els punts de línia i les distàncies els decideix la situació que has triat, independentment del dibuix del trajecte. Al taller, **Sensors manuals** permet moure les barres o marcar canals mentre funciona el programa. Si el programa acaba en **per sempre**, les mostres preparades acaben al cap d’una o més voltes. Amb els sensors manuals continua fins que l’atures.

**Per fer proves físiques** revisa els [controls i les limitacions del robot](taller.md). Comença amb un adult, les rodes aixecades i l’interruptor a mà. Fes les proves de moviment a terra, lluny de desnivells. Amb el programa carregat, **A** inicia l’execució i **B** l’atura. Una mostra del simulador no limita les voltes del programa que envies. Els blocs del robot sempre consulten els sensors reals.

## Una palmada o dues?

Comença per [Palmada](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/clap). Compara el 44 % amb el 45 %. Quin dels dos encén el cor? El signe **≥** inclou el valor del límit. El [micròfon de la micro:bit V2](https://makecode.microbit.org/v9/reference/input/sound-level) dona una intensitat de 0 a 255. BlaiBot la mostra com a percentatge. Un cop de porta o una veu forta també poden activar el programa.

Passa a [Quants cops has fet?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/compta-palmades), que manté les rodes quietes. Quan separis bé els dos ritmes, prova [Una o dues palmades](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/palmades). Deixa espai lliure darrere del cotxe. El sonar mira endavant.

| Què veig? | Què fa el programa? |
| --- | --- |
| Groc | Ha detectat un so d’almenys el 55 %. Torna a llegir per separar la cua del primer so i comprovar que arriba un instant de silenci. |
| Blau | S’obre una finestra de mig segon. Fes la segona palmada ara. |
| Verd | S’ha detectat un sol cop. El cotxe avança quatre dècimes de segon i frena. |
| Lila | Ha arribat un altre cop durant el blau. El cotxe recula tres dècimes i frena. |
| Vermell | El so seguia fort quan tocava fer silenci. Es manté aturat. |

Prova **Massa juntes**. Dues palmades molt ràpides poden comptar com una. Compara-ho amb **Sense pausa** i **Soroll seguit**. Si canvies el llindar, repassa totes les preguntes de so. Després de moure’s, el programa espera i descarta els pics acumulats abans de tornar a escoltar.

![L’explicació de les dues palmades, la branca lila i el bloc que fa recular el cotxe](palmades.png)

## Segueix la línia negra

Amb [Quatre ulls, quatre punts](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/ulls), mou una cinta negra sobre fons clar sota els sensors, amb les rodes quietes. Mira si els punts s’encenen on toca. Si no distingeixen bé el fons i la cinta, segueix la [guia de calibratge d’ELECFREAKS](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/preliminary-work/the-learning-routine-of-the%204-way-line-tracking-sensor/). Comença amb els sensors sobre el fons, prem el botó d’aprenentatge del Cutebot Pro i, quan els indicadors parpellegin de pressa, passa les sondes d’un costat a l’altre de la cinta. Els fars verds indiquen que ha après la pista.

Prova [Entre dos sensors](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/dos-ulls) i després [Segueix la línia negra](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/linia-negra). Compara què passa quan la línia arriba a un extrem. Llegeix els canals **1, 2, 3 i 4** des del seient del conductor, d’esquerra a dreta. Un punt ple indica un canal actiu. L’ordre correspon als [patrons del Cutebot Pro](https://github.com/elecfreaks/pxt-Cutebot-Pro/blob/master/main.ts#L1994-L2088).

| Lectura | Decisió | Per què? |
| --- | --- | --- |
| ○ ● ● ○ | Endavant | Els dos sensors del mig estan sobre la cinta. |
| ○ ● ○ ○ | Corba esquerra | La roda esquerra ha d’anar més lenta per tornar al centre. |
| ○ ○ ● ○ | Corba dreta | Ara cal alentir la roda dreta. |
| ● ○ ○ ○ o ○ ○ ○ ● | Gir sobre l’eix cap a la cinta | Un extrem demana una correcció més tancada. |
| ○ ○ ○ ○ | Atura | Ha perdut la pista. |
| ● ○ ○ ● o ● ● ● ● | Atura | Els extrems demanen direccions incompatibles. |

El programa consulta primer els extrems. Si només un està actiu, té prioritat sobre els centrals. Cada pas de moviment dura una dècima, després frena i torna a llegir. Al taller, toca un bloc rosa per ajustar la potència. El terra, la llum, l’amplada de la cinta i la bateria poden canviar el resultat real.

![Els quatre canals, els blocs de correcció i una prova amb la cinta a l’esquerra](linia-negra.png)

## El repte de l’estació

A [L’exprés del Blai](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/expres), tria **Dues ordres**. Els quatre punts estan actius i hi ha una capsa a deu centímetres. Abans d’executar el primer **si**, tria entre creu vermella i cor lila. Després canvia només la situació a **Estació**. Quina pregunta dona una resposta diferent? El sonar es consulta primer. Si detecta una barrera, la pregunta de l’estació s’omet.

Un obstacle pot no tornar cap eco. Fes la prova amb una capsa quieta i tingues sempre espai per frenar. Prova **Sense eco** a [Línia amb barrera](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/linia-sonar) per entendre aquest límit.

## Índex dels programes

Cada títol obre la guia amb veu. **Taller** obre una còpia editable. Els números coincideixen amb els fitxers del ZIP. Descomprimeix-lo abans d’obrir un fitxer amb **Programes**. Els blocs roses viatgen dins del programa.

### Principiant

| Núm. | Tutorial | Tema | Còpia |
| --- | --- | --- | --- |
| 01 | [Primer viatge](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/walk) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/walk) |
| 02 | [El semàfor](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/semafor) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/semafor) |
| 03 | [Canvi de marxa](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/dues-velocitats) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/dues-velocitats) |
| 04 | [Gira a la cantonada](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/cantonada) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/cantonada) |
| 05 | [Ziga-zaga](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/ziga-zaga) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/ziga-zaga) |
| 06 | [Llum de fre](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/fre) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/fre) |
| 07 | [Llums i so](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/lights) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/lights) |
| 08 | [Balisa d’emergència](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/balisa) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/balisa) |
| 09 | [Un paquet a cada casa](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/repartidor) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/repartidor) |
| 10 | [Missatge amb els fars](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/llarg-curt) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/llarg-curt) |
| 11 | [Parada a boxes](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/boxes) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/boxes) |
| 12 | [Graella de sortida](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/compte-enrere) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/compte-enrere) |

### Mitjà

| Núm. | Tutorial | Tema | Còpia |
| --- | --- | --- | --- |
| 13 | [Marxa enrere](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/marxa-enrere) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/marxa-enrere) |
| 14 | [Aparca al garatge](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/aparca) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/aparca) |
| 15 | [Anada i tornada](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/anada-tornada) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/anada-tornada) |
| 16 | [Intermitents](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/indicators) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/indicators) |
| 17 | [Cor sense fi](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/forever) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/forever) |
| 18 | [Un minut](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/minute) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/minute) |
| 19 | [El repte del quadrat](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/quadrat) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/quadrat) |
| 20 | [Corba o gir?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/corbes) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/corbes) |
| 21 | [L’essa de dos colors](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/essa) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/essa) |
| 22 | [Avisa abans de girar](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/gir-avisat) | Moviment | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/gir-avisat) |
| 23 | [Radar de tres colors](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/radar) | Sonar | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/radar) |
| 24 | [Frena davant la capsa](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/frena) | Sonar | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/frena) |
| 25 | [Esquiva la paret](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/esquiva) | Sonar | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/esquiva) |
| 26 | [Mantén la distància](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/distancia) | Sonar | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/distancia) |
| 27 | [Pista de línia](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/line) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/line) |
| 28 | [Entre dos sensors](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/dos-ulls) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/dos-ulls) |
| 29 | [El pas de zebra](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/pas-zebra) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/pas-zebra) |
| 30 | [Palmada](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/clap) | Palmades | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/clap) |
| 31 | [Una palmada i endavant](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/palmada-avanca) | Palmades | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/palmada-avanca) |
| 32 | [Quants cops has fet?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/compta-palmades) | Palmades | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/compta-palmades) |
| 33 | [Una o dues palmades](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/palmades) | Palmades | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/palmades) |
| 34 | [El logo és la clau](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/logo) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/logo) |
| 35 | [Intermitents amb gestos](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/inclinacio) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/inclinacio) |
| 36 | [Alarma de moviment](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/sacsejada) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/sacsejada) |
| 37 | [Obstacle](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/obstacle) | Sonar | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/obstacle) |
| 38 | [Dues capes de llum](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/sota) | Llums i so | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/sota) |
| 39 | [Entra al garatge](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/garatge) | Sonar | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/garatge) |

### Avançat

| Núm. | Tutorial | Tema | Còpia |
| --- | --- | --- | --- |
| 40 | [Quatre ulls, quatre punts](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/ulls) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/ulls) |
| 41 | [Fars automàtics](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/nit) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/nit) |
| 42 | [Una volta](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/wheel) | Rodes | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/wheel) |
| 43 | [Mou una roda a mà](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/comptador) | Rodes | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/comptador) |
| 44 | [Les dues rodes arriben?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/dues-rodes) | Rodes | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/dues-rodes) |
| 45 | [Velocímetre de colors](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/velocimetre) | Rodes | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/velocimetre) |
| 46 | [Alerta de roda lenta](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/roda-aturada) | Rodes | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/roda-aturada) |
| 47 | [Laboratori de grisos](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/gris) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/gris) |
| 48 | [On és la línia?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/mapa-linia) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/mapa-linia) |
| 49 | [Segueix la línia negra](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/linia-negra) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/linia-negra) |
| 50 | [La línia de meta](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/ratlla-final) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/ratlla-final) |
| 51 | [Línia amb barrera](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/linia-sonar) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/linia-sonar) |
| 52 | [La desviació no té costat](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/desviacio) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/desviacio) |
| 53 | [Pista amb colors invertits](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/blanc-negre) | Línia negra | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/blanc-negre) |
| 54 | [Hi ha pendent?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/rampa) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/rampa) |
| 55 | [Detector de sotracs](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/sotracs) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/sotracs) |
| 56 | [Temperatura a bord](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/termometre) | Micro:bit | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/termometre) |
| 57 | [El túnel](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/tunel) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/tunel) |
| 58 | [Sortida amb permís](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/sortida) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/sortida) |
| 59 | [Repartiment amb límit](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/lliurament) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/lliurament) |
| 60 | [L’exprés del Blai](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/expres) | Missions | [Taller](https://borborborja.github.io/blaibot/?v=4.9.0#exemple/expres) |
