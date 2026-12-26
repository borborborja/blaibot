# Vincula la micro:bit i comprova el canal UART

[Obre l’assistent de connexió](https://borborborja.github.io/blaibot/#vincula) · [El meu robot](taller.md#primera-installació-i-prova-amb-el-robot) · [iPad](ipad.md)

Si el Chromebook continua mostrant les barres, pots treballar directament [per USB](https://borborborja.github.io/blaibot/#usb). La [guia del cable](usb.md) inclou una prova amb la micro:bit V2 sola i el receptor v4.4. Aquesta versió és necessària per fer servir **per sempre**, superar 99 ordres o superar 29 segons d’esperes i notes.

Per Bluetooth, si ja has copiat **BlaiBot.hex v4.1** a la micro:bit V2, pots conservar-lo. La vinculació Bluetooth permet que el dispositiu i la placa es reconeguin. Després, en mode normal, el receptor obre el canal UART per intercanviar ordres i respostes. La placa pot aparèixer a la llista mentre encara està fent el primer pas.

## Què veus als LED?

| A la micro:bit | A BlaiBot |
| --- | --- |
| Símbol de Bluetooth o barres verticals | Obre [1 · Vincula](https://borborborja.github.io/blaibot/#vincula), prem **Vincula la placa** i accepta la petició del sistema si apareix. |
| Un tic ✓ | Espera uns 15 segons fins que desaparegui. El receptor s’executa després del reinici. |
| Les barres es queden fixes | Prem **Encara veig les barres**. S’atura l’espera i s’obre l’ajuda del teu dispositiu. |
| La placa ja està vinculada i no hi ha el patró | Obre [2 · Connecta](https://borborborja.github.io/blaibot/#connecta) i prem **Comprova la connexió**. Si acabes de vincular-la, veuràs **Comprova la mateixa placa**. |

Si és la primera vegada i no veus les barres, amb el robot aturat mantén premuts **A i B**, prem i deixa anar **RESET** i deixa anar A i B quan surti el símbol de Bluetooth. Cada micro:bit té un patró propi. [Guia de vinculació de la micro:bit](https://support.microbit.org/support/solutions/articles/19000051025).

![Pas de vinculació amb un exemple del patró de la micro:bit](vincula.png)

Quan el nom Bluetooth inclou un codi de cinc lletres vàlid, BlaiBot dibuixa les barres corresponents. Compara-les amb les de la placa. Si són diferents, prem **Encara veig les barres → Tria una altra placa**. Un nom genèric només permet ensenyar un exemple.

El compte enrere dona temps a la placa a reiniciar-se. Si el tic ja s’ha apagat, pots avançar la comprovació. Deixa la finestra oberta i a la vista si vols que ho faci automàticament. La web només mostra **Connexió preparada** quan ha trobat els canals d’enviament i recepció i ha pogut activar les respostes.

![Espera del reinici amb una placa simulada i el seu patró de barres](reinici.png)

### Si les barres no marxen

Seleccionar la placa a Chrome dona accés a la web, però el sistema encara pot haver de confirmar la vinculació. Si ja havies vinculat aquesta placa, potser no es repetirà el tic. Fes servir un sol dispositiu alhora. Tanca les altres aplicacions i pestanyes que facin servir la placa.

- **A Android**, obre **Ajustos → Bluetooth → Vincula un dispositiu nou** amb les barres enceses. En alguns mòbils, aquesta opció és a **Dispositius connectats**. Tria la teva BBC micro:bit i confirma la vinculació. [Ajuda de micro:bit per a Android](https://support.microbit.org/support/solutions/articles/19000041104-diagnosing-bluetooth-pairing-problems-android).
- **Al Chromebook**, obre **Configuració → Bluetooth → Vincula un dispositiu nou**. Tria la BBC micro:bit si hi apareix. [Ajustos Bluetooth de ChromeOS](https://support.google.com/chromebook/answer/2587653?hl=ca).

Si la placa ja surt com a vinculada però ha deixat de funcionar després de canviar el firmware, pots oblidar només aquesta placa i tornar-la a vincular. Quan aparegui el tic, espera que desaparegui. Si el sistema confirma la vinculació i les barres es queden fixes, prem breument **RESET una sola vegada, sense A ni B**. Si ja ho has fet, passa a **2 · Connecta**. Reiniciar conserva el receptor, però esborra els blocs de la memòria temporal del botó A.

### Si un intent es queda penjat

Prem **Cancel·la l’intent** a l’assistent o **Cancel·la la connexió** al comandament. També pots tancar la finestra amb la creu. Amb el selector de Chrome obert, cancel·la primer el selector. Al mode en directe, prem **Atura**. Espera un moment i torna-ho a provar quan ja no hi hagi barres.

Si una pestanya antiga continua dient «Hi ha una connexió en curs», [obre la versió nova](https://borborborja.github.io/blaibot/?v=4.6.0#vincula). Després de triar la placa, cada intent té un límit de temps. Tancar l’assistent, passar al cable o canviar de pantalla cancel·la l’espera. No es repeteixen enviaments ni ordres de moviment.

### Què ha respost?

Amb **Connexió preparada**, prem **Comprova el receptor**. Aquesta consulta opcional no canvia el programa ni mou el robot. Si ja has tancat l’assistent, trobaràs el mateix botó a **Connectat**.

| Resultat | Com continua la prova |
| --- | --- |
| Receptor v4.4 i Cutebot detectat | Prova el comandament amb un adult, les rodes aixecades i l’interruptor a mà. La identificació informa de la resposta a l’arrencada. Comprova els motors físicament. |
| Receptor v4.4 i Cutebot sense resposta | Amb la micro:bit sola és normal. Prova [Toca el logo](https://borborborja.github.io/blaibot/#placa). Si hi ha robot, apaga’l, revisa el muntatge i torna a engegar i connectar. |
| La placa no reconeix la prova | Alguns receptors antics admeten els blocs i desconeixen aquesta consulta. Actualitza per USB si vols el diagnòstic o fer programes sense el robot. |
| El canal UART està obert però no hi ha resposta | Comprova que has triat la placa correcta i que té el receptor BlaiBot. Fes la [prova per cable](usb.md) per separar els problemes de Bluetooth i de firmware. |

## Si hi ha un avís

| Codi | Què ha passat | Què pots fer |
| --- | --- | --- |
| B1 | No s’ha pogut obrir la connexió Bluetooth. | Revisa la bateria i tanca les altres connexions. Si la placa és nova, comença pel pas 1. |
| B2 | No hi ha hagut resposta en 12 segons al pas 2 o en 25 segons al pas 1. | L’intent s’ha tancat. Revisa si hi ha cap petició del sistema i torna-ho a provar. |
| V1 | El navegador no ha confirmat la lectura de vinculació. | Si apareix un tic, espera i passa al pas 2. També pots vincular-la des dels ajustos del sistema. |
| P1 | Falta permís. | Obre BlaiBot per HTTPS i comprova els permisos Bluetooth del navegador i del sistema. |
| U1 | El navegador encara no veu UART. | Comprova les llums i espera el mode normal. Verifica que has seleccionat la placa correcta i que la còpia del HEX va acabar sense cap fitxer FAIL.TXT. |
| U2 | Hi ha UART però no s’han pogut obrir tots dos canals. | Torna a connectar i comprova si hi ha una vinculació antiga. |
| U3 | El navegador no ha pogut activar les respostes de la placa. | Revisa la vinculació i els permisos. No s’ha enviat el programa. |

## Què fa l’assistent?

- **Vincula** comprova si UART ja està en marxa. Si falta, fa una lectura protegida del [servei d’esdeveniments](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitEventService.cpp). El sistema decideix si demana la vinculació. Una lectura correcta per si sola no confirma que el sistema hagi desat l’enllaç.
- [CODAL](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/model/MicroBit.cpp#L233-L286) entra en mode de vinculació abans d’executar el programa. BlaiBot deixa fins a 4,5 segons per acabar l’intercanvi i, comptant des de la lectura, uns 19 segons per al [tic i el reinici](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitBLEManager.cpp#L796-L927). El patró es calcula amb el [nom curt de CODAL](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/MicroBitDevice.cpp#L130-L161).
- Com al [codi Bluetooth de Microsoft PXT](https://github.com/microsoft/pxt/blob/master/pxtlib/webble.ts), la descoberta s’ha de fer de nou després d’un canvi de serveis. Si la primera comprovació automàtica no pot obrir la connexió o trobar el servei, BlaiBot ho torna a provar una vegada amb la mateixa placa. Tancar la finestra ho cancel·la.
- **Connecta** busca el [servei UART](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitUARTService.cpp) del [receptor](../firmware/main.ts), comprova els canals i activa la recepció de respostes. Després d’una vinculació, la mateixa finestra pot reutilitzar la placa seleccionada. No es desa cap identificador de placa al navegador des del codi de BlaiBot.
- La [prova automàtica](../pairing.check.mjs) fa servir Web Bluetooth de Chromium amb un adaptador emulat i simula un mòbil amb respostes endarrerides. Comprova la cancel·lació i el pas de vinculació a UART sense escriure cap ordre. Queda pendent verificar la petició del sistema, la memòria cau de Bluetooth i la ràdio amb dispositius físics.
