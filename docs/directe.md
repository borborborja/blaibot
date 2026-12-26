# Com segueix BlaiBot un programa en directe

[Torna a la portada](../README.md) · [Guia del taller i de la placa](taller.md)

En mode autònom, el programa s’envia sencer i la persona que té la placa prem **A**. En directe, la web manté la connexió i envia només l’ordre que toca executar. Quan arriba a un «si», la placa llegeix el sensor, avalua la condició i retorna la lectura i el resultat. El navegador tria la branca i passa al bloc següent. El programa autònom es manté a la RAM mentre no es reiniciï la placa.

## Dos ritmes amb el receptor v4.1 o posterior

Per fer-ho per cable, instal·la el [receptor v4.4](usb.md) i prem **USB → Connecta per USB → En directe**. Amb el Cutebot també pots conservar el receptor v4.2. Mantén les rodes aixecades. Per Bluetooth també pots fer servir la v4.1.

Tria **En directe** al taller o en un projecte. Confirma les precaucions i tria la micro:bit si encara no està connectada. Mantén la pestanya oberta i a la vista durant tota la sessió.

- **Bloc a bloc** comença en pausa. Llegiu el bloc i feu una predicció. Prem **Bloc següent** per provar-la. La web espera la confirmació de la placa i explica el resultat abans de seguir.
- **Tot seguit** arrenca quan tries la placa o prems **Executa al robot** si ja està connectada. Pots prémer **Pausa** en qualsevol moment. Espera que aparegui **En pausa**. Per avançar una sola vegada prem **Bloc següent**. Per fer tota la resta del programa prem **Continua**.

Si la pausa arriba enmig d’una espera o una nota, la placa demana aturar els motors i el so i recorda els mil·lisegons pendents. **Acaba el bloc** en fa només la part que falta i s’atura abans del bloc següent. **Continua** completa la part pendent i segueix el programa. Si l’ordre ja havia acabat quan arriba la pausa, veuràs el pas que s’acaba de confirmar. L’últim bloc acaba la sessió automàticament.

Amb **Atura el robot** o **B**, la sessió s’acaba. En acabar, torna a començar pel principi. Si la placa confirma l’aturada des de la web per USB, pots mantenir la connexió. Els llums i els servos poden conservar l’última ordre.

El receptor v4.0 permet **Tot seguit** sense controls de pausa. Si tries **Bloc a bloc** amb un receptor antic, la web et demanarà que instal·lis la v4.4 per USB i no enviarà cap bloc. L’actualització substitueix el programa de la placa.

## Fer un pas d’una volta a l’altra

Per fer servir «per sempre», més de 99 ordres o més de 29 segons d’esperes i notes, actualitza el [receptor a la v4.4](usb.md). Els programes curts mantenen la compatibilitat amb les versions anteriors.

Obre [Cor sense fi](https://borborborja.github.io/blaibot/#batec) i tria **En directe → Bloc a bloc** amb la micro:bit V2 connectada. Prem **Bloc següent** quatre vegades. Què indica la vista prèvia després de la segona espera? El bloc següent torna a encendre el cor i el monitor indica **Volta 2**.

**Continua** segueix fent voltes. **Pausa** manté la posició del programa. **Atura el robot** o el botó físic **B** acaben la sessió. El rellotge es reinicia a cada volta, el número de pas continua augmentant i l’historial conserva els 500 passos més recents. Tancar el monitor recupera la vista del taller.

## Un experiment amb el temps

Amb un adult, les rodes a l’aire i l’interruptor a mà, obre **Taller lliure → Exemples → Primer viatge**. Si ja teniu un programa al taller, tingueu en compte que carregar l’exemple el substitueix. Canvieu l’espera a 2 segons per tenir temps de fer una pausa.

| Pas | Pregunta per a l’infant | Què hauríeu d’observar |
| --- | --- | --- |
| Avança al 35 % | Per què les rodes encara estan quietes? | La placa ha preparat la direcció i la potència |
| Espera 2 s | Què passa amb les rodes ara? | Giren durant l’espera. Proveu de prémer **Pausa** abans que s’acabi |
| Acaba el bloc | Tornarà a fer dos segons sencers? | El monitor mostra el temps pendent i el robot acaba l’espera |
| Atura els motors | Què passaria si afegíssim una altra espera? | S’ha esborrat l’ordre de moviment. Les rodes es quedarien quietes |

![Pausa durant una espera amb una placa simulada. Queden set dècimes de segon](pausa.png)

## Què veus?

- **Bloc i pas.** El contorn continu destaca el primer bloc a punt, el bloc actiu o l’últim que s’ha completat. La línia discontínua marca el següent durant una pausa entre blocs. Quan es repeteix el mateix bloc, fixa’t en el número de volta. En programes curts pots afegir mig segon entre ordres.
- **Decisions i efectes.** Cada lectura d’un «si» ocupa un pas. La web mostra la decisió, aplica el «no» si n’hi ha i avança directament al camí escollit. Una seqüència de llums o notes dins d’un sol bloc s’executa amb un sol clic. La pots pausar mentre sona o parpelleja.
- **Ordre de motor.** «Preparat» indica una direcció i una potència reservades per a l’espera o la nota següent. El percentatge és l’ordre de potència. A la fi de cada espera o nota, el receptor demana aturar les rodes abans de confirmar el pas.
- **Temps i temperatura de la placa.** Provenen dels missatges periòdics de la micro:bit. Durant les esperes de mig segon o més, una barra mostra el temps que queda segons el rellotge de la placa. En pausa el rellotge queda quiet i la temperatura del processador es continua actualitzant.
- **Última lectura.** Quan el programa consulta un sensor, el monitor mostra la lectura que va decidir el «si». El «sí» o «no» correspon al sensor abans d’aplicar la negació. Els punts de línia segueixen l’ordre 1–4. «Sense eco» deixa la condició de proximitat a fals.
- **Passos confirmats.** Els més recents apareixen a dalt. En acabar, toca cada pas per localitzar el bloc. Els fars, servos i altres sortides indiquen ordres que la placa ha processat. No hi ha una càmera ni localització física del vehicle.

Les entrades manuals de la pista només afecten el simulador. Les estrelles dels projectes s’obtenen amb **Prova** i la pregunta final, sense haver de fer moure el robot real.

## Diferències de temps i aturada

En directe, les rodes només reben potència durant les esperes i notes. Això evita que una pausa del navegador allargui intencionadament el moviment. Cada espera té un termini local. La latència de Bluetooth pot afegir pauses entre ordres. Una lectura de velocitat entre esperes pot arribar amb les rodes ja parades. Per seguir una pista contínuament, comparar encoders en moviment o minimitzar la latència, convé carregar el programa complet i prémer A.

Els programes curts disposen de 30 segons de temps **actiu**. Els programes llargs o amb «per sempre» disposen de 240 segons de temps actiu per passada. Aquest marge inclou fins a 120 segons d’esperes i notes, la comunicació i les pauses curtes de lectura automàtica. Les pauses confirmades pel receptor v4.1 o posterior queden fora d’aquest còmput. La placa conserva les lectures ja fetes. Per exemple, si canvies de lloc un obstacle després d’executar el «si», el robot manté la decisió fins que torni a llegir el sonar. El micròfon conserva el pic anterior i deixa de recollir nous pics mentre el programa està en pausa.

Si el programa conté la brúixola, primer cal calibrar-la en mode autònom. Amb el robot encès i les rodes elevades, envia el programa i prem A un cop per calibrar. Després ja pots triar l’opció en directe.

**Atura el robot**, la tecla Esc i ocultar la pestanya sol·liciten l’aturada. La placa també intenta aturar els motors davant el botó B, una desconnexió, una ordre invàlida, una fallada d’escriptura I²C o un segon sense missatges vàlids. Són controls de programari. Si hi ha una avaria o no es confirma l’aturada, talla l’alimentació. El botó B no talla el corrent dels servos.

## Primera prova física

Encara pendent. Mantén sempre les rodes a l’aire, l’interruptor a mà i una persona adulta al costat. Comença sense accessoris ni servos.

- [ ] Instal·la el receptor v4.4. Confirma la versió de placa a l’assistent i comprova que no hi hagi cap fitxer FAIL.TXT a MICROBIT.
- [ ] Prova «Cor sense fi» a la micro:bit sola. Deixa passar més de dos minuts, prem B i comprova que no torna a canviar el dibuix. Prem A i atura’l amb el cable connectat.
- [ ] Prova «Un minut». Comprova que els dibuixos continuen després dels primers 30 segons i acaben després de les 30 voltes.
- [ ] Munta la placa amb el robot apagat. Vincula-la segons la [guia](taller.md#primera-installació-i-prova-amb-el-robot).
- [ ] Prova **Un somriure** al simulador. Envia’l en mode autònom i prem A. Comprova la seqüència de dibuixos.
- [ ] Obre **El radar de colors → En directe → Bloc a bloc**, sense blocs de motor. Comprova que la placa esperi fins al primer clic. Prova una superfície a banda i banda del llindar. Compara la lectura i el far amb la branca executada.
- [ ] Espera més de 30 segons entre dos blocs amb la pestanya visible. Comprova que el temps actiu es mantingui i que **Continua** segueixi des del mateix pas.
- [ ] En acabar, prem A i comprova que es manté el programa del somriure.
- [ ] Obre **Comandament → Robot real**. Prova els fars i el sonar. A poca potència i amb les rodes a l’aire, comprova que s’aturen en deixar anar una fletxa, en prémer B i en perdre la connexió. Comprova que A torna a mostrar el somriure.
- [ ] Amb les rodes encara a l’aire, prova un moviment curt a poca potència. Verifica la pausa durant el moviment i la represa pel temps restant. Prova per separat B, l’aturada web i el tall de connexió, en marxa i en pausa. Si els motors no s’aturen, apaga el robot i no continuïs.
- [ ] Registra la revisió del Cutebot, el sistema operatiu, el navegador i els resultats abans d’utilitzar el vehicle a terra.

## Prova una decisió sense robot

Obre [Toca el logo](https://borborborja.github.io/blaibot/#placa) i connecta la micro:bit V2 amb el receptor v4.4. Tria **En directe → Bloc a bloc**. Amb el dit al logo de la placa real, prem **Bloc següent**. La lectura queda registrada mentre avances fins al cor. Si deixes anar el logo, la decisió ja presa es conserva. A la volta següent torna a llegir el sensor i compara el resultat. Pots fer la mateixa prova a la pantalla amb **Simula el toc**. El simulador i el sensor físic funcionen per separat.

## Protocol UART de la v4.1 i posteriors

A partir de la v4.3, si el Cutebot no respon a l’arrencada, les respostes inicials són `READY4M` o `READY4PM`. La web comprova totes les branques abans d’enviar el primer bloc. La placa també rebutja cada ordre de robot amb `ROBOT`. Les sessions del comandament no poden activar motors en aquest estat. La resta del protocol és compartida amb l’USB.

Cada línia acaba en LF. La placa accepta un sol mode alhora. El mode autònom utilitza `BEGIN3` per als programes curts i `BEGIN4` per als llargs o indefinits. En directe, [live.mjs](../live.mjs) i [firmware/main.ts](../firmware/main.ts) fan servir aquestes línies.

| Web → placa | Placa → web | Significat |
| --- | --- | --- |
| `LIVE5P` | `READY5P` | Programa llarg amb pauses i índexs de tres dígits |
| `LIVE5RP` | `READY5RP` | Bucle indefinit amb pauses. A la micro:bit sola arriba `READY5RPM` |
| `:103W05` | `@103` i després `=103` | Espera de mig segon, ordre 103 |
| `AGAIN5` | `NEXT5` | Nova volta de la sessió indefinida. Només s’accepta sense moviment preparat ni temps pendent, després d’executar almenys una ordre |
| `LIVE4P` o `LIVE4PC` | `READY4P` | Inicia la sessió en pausa. La C requereix la brúixola ja calibrada |
| `RESUME4` | `PLAY` | Comença o reprèn l’ordre pendent sense reenviar-la |
| `PAUSE4` | `HELD` | Pausa confirmada entre dues ordres |
| `PAUSE4` | `HELD:01:700` | Pausa dins de l’ordre 01. Falten 700 ms. La confirmació `=01` arribarà quan acabi |
| `LIVE4` o `LIVE4C` | `READY4` | Compatibilitat amb la v4.0, només execució contínua |
| `:00F35` | `=00` | Prepara avançar al 35 %. L’índex és la posició en el programa compilat |
| `:01W10` | `@01` i després `=01` | Inici i fi d’un segon de moviment temporitzat |
| `:02D25` | `=02:1:137` | Lectura real de 13,7 cm, inferior a 25. Exemple de resposta |
| `!` | `~500:23` | 500 ms de temps actiu i 23 °C a la placa |
| `!` durant una espera o nota | `~500:23:01:700` | Amb la v4.1 també indica l’ordre activa 01 i els 700 ms que en queden |
| `DONE4` | `DONE` | Final de programa amb ordre d’aturada |
| `STOP4` | `STOPPED` | Petició d’aturada |

Els índexs creixen estrictament dins de cada volta, de 00 a 98 amb `LIVE4` i de 000 a 499 amb `LIVE5`. El sufix `P` inicia en pausa i `C` requereix la brúixola calibrada. El receptor afegeix `M` a la resposta si la placa treballa sola. El compilador desplega les repeticions i associa cada instrucció al seu bloc original. El navegador resol els salts i només transmet les ordres de la branca escollida. El sonar es retorna en dècimes de centímetre, o −1 sense eco. La llum, el so i els grisos es transmeten en dècimes de percentatge.

El navegador envia un senyal cada 250 ms, també en pausa. Si la placa no confirma una pausa en 900 ms, el navegador demana l’aturada i tanca la sessió encara que rebi temperatura. Si la placa ja ha confirmat la fi del bloc, la web espera `HELD` abans d’oferir el següent. Els temps són aproximats i depenen de la planificació del navegador i la placa.
