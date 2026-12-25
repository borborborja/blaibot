# Com segueix BlaiBot un programa en directe

[Torna a la portada](../README.md) · [Guia del taller i de la placa](taller.md)

En mode autònom, el programa s’envia sencer i la persona que té la placa prem **A**. En directe, la web manté la connexió i envia només l’ordre que toca executar. Quan arriba a un «si», la placa llegeix el sensor, avalua la condició i retorna la lectura i el resultat. El navegador tria la branca i passa al bloc següent. El programa autònom es manté a la RAM mentre no es reiniciï la placa.

## Què veus?

- **Bloc actiu.** El contorn fosc marca el bloc confirmat. Durant una espera o una nota es manté fins que la placa n’indica el final. Els blocs curts poden passar de pressa. En programes curts pots afegir mig segon entre ordres abans de connectar.
- **Ordre de motor.** «Preparat» indica una direcció i una potència reservades per a l’espera o la nota següent. El percentatge és l’ordre de potència. A la fi de cada espera o nota, el receptor demana aturar les rodes abans de confirmar el pas.
- **Temps i temperatura de la placa.** Provenen dels missatges periòdics de la micro:bit. La temperatura correspon al processador.
- **Última lectura.** Quan el programa consulta un sensor, el monitor mostra la lectura que va decidir el «si». El «sí» o «no» correspon al sensor abans d’aplicar la negació. Els punts de línia segueixen l’ordre 1–4. «Sense eco» deixa la condició de proximitat a fals.
- **Passos confirmats.** Els més recents apareixen a dalt. En acabar, toca cada pas per localitzar el bloc. Els fars, servos i altres sortides indiquen ordres que la placa ha processat. No hi ha una càmera ni localització física del vehicle.

Les entrades manuals de la pista només afecten el simulador. Les estrelles dels projectes s’obtenen amb **Prova** i la pregunta final, sense haver de fer moure el robot real.

## Diferències de temps i aturada

En directe, les rodes només reben potència durant les esperes i notes. Això evita que una pausa del navegador allargui intencionadament el moviment. Cada espera té un termini local. La latència de Bluetooth pot afegir pauses entre ordres. Una lectura de velocitat entre esperes pot arribar amb les rodes ja parades. Per seguir una pista contínuament, comparar encoders en moviment o minimitzar la latència, convé carregar el programa complet i prémer A.

La durada total té un límit de 30 segons a la placa, incloent-hi el temps de comunicació. Si el programa conté la brúixola, primer cal calibrar-la en mode autònom. Amb el robot encès i les rodes elevades, envia el programa i prem A un cop per calibrar. Després ja pots triar l’opció en directe.

**Atura el robot**, la tecla Esc i ocultar la pestanya sol·liciten l’aturada. La placa també intenta aturar els motors davant el botó B, una desconnexió, una ordre invàlida, una fallada d’escriptura I²C o un segon sense missatges vàlids. Són controls de programari. Si hi ha una avaria o no es confirma l’aturada, talla l’alimentació. El botó B no talla el corrent dels servos.

## Primera prova física

Encara pendent. Mantén sempre les rodes a l’aire, l’interruptor a mà i una persona adulta al costat. Comença sense accessoris ni servos.

- [ ] Instal·la el receptor v4. Confirma la versió de placa a l’assistent i comprova que no hi hagi cap fitxer FAIL.TXT a MICROBIT.
- [ ] Munta la placa amb el robot apagat. Vincula-la segons la [guia](taller.md#primera-installació-i-prova-amb-el-robot).
- [ ] Prova **Un somriure** al simulador. Envia’l en mode autònom i prem A. Comprova la seqüència de dibuixos.
- [ ] Obre **El radar de colors** en directe, sense blocs de motor. Prova una superfície a banda i banda del llindar. Compara la lectura i el far amb la branca executada.
- [ ] En acabar, prem A i comprova que es manté el programa del somriure.
- [ ] Amb les rodes encara a l’aire, prova un moviment curt a poca potència. Verifica, per separat, B, l’aturada web i el tall de connexió. Si els motors no s’aturen, apaga el robot i no continuïs.
- [ ] Registra la revisió del Cutebot, el sistema operatiu, el navegador i els resultats abans d’utilitzar el vehicle a terra.

## Protocol UART de la v4

Cada línia acaba en LF. La placa accepta un sol mode alhora. El mode autònom conserva la capçalera `BEGIN3`, els fragments i la confirmació final. En directe, [live.mjs](../live.mjs) i [firmware/main.ts](../firmware/main.ts) fan servir aquestes línies.

| Web → placa | Placa → web | Significat |
| --- | --- | --- |
| `LIVE4` o `LIVE4C` | `READY4` | Inicia la sessió. La C requereix la brúixola ja calibrada |
| `:00F35` | `=00` | Prepara avançar al 35 %. L’índex és la posició en el programa compilat |
| `:01W10` | `@01` i després `=01` | Inici i fi d’un segon de moviment temporitzat |
| `:02D25` | `=02:1:137` | Lectura real de 13,7 cm, inferior a 25. Exemple de resposta |
| `!` | `~500:23` | 500 ms des de l’inici i 23 °C a la placa |
| `DONE4` | `DONE` | Final de programa amb ordre d’aturada |
| `STOP4` | `STOPPED` | Petició d’aturada |

Els índexs de 00 a 98 creixen estrictament. El compilador desplega les repeticions i associa cada instrucció al seu bloc original. El navegador resol els salts i només transmet les ordres de la branca escollida. El sonar es retorna en dècimes de centímetre, o −1 sense eco. La llum, el so i els grisos es transmeten en dècimes de percentatge. El navegador envia un senyal cada 250 ms i avorta si deixa de rebre respostes. Els temps són aproximats i depenen de la planificació del navegador i la placa.
