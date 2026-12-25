# Vincula la micro:bit i comprova el canal UART

[Obre l’assistent de connexió](https://borborborja.github.io/blaibot/#vincula) · [El meu robot](taller.md#primera-installació-i-prova-amb-el-robot) · [iPad](ipad.md)

Si vols passar els blocs per cable sense fer aquests passos, obre [USB](https://borborborja.github.io/blaibot/#usb) i segueix la [guia del cable](usb.md). Els nous fitxers incorporen el receptor v4.2.

Per Bluetooth, si ja has copiat **BlaiBot.hex v4.1** a la micro:bit V2, pots conservar-lo. La vinculació Bluetooth permet que el dispositiu i la placa es reconeguin. Després, en mode normal, el receptor obre el canal UART per intercanviar ordres i respostes. La placa pot aparèixer a la llista mentre encara està fent el primer pas.

## Què veus als LED?

| A la micro:bit | A BlaiBot |
| --- | --- |
| Símbol de Bluetooth o barres verticals | Obre [1 · Vincula](https://borborborja.github.io/blaibot/#vincula), prem **Vincula la placa** i accepta la petició del sistema si apareix. |
| Un tic ✓ | Espera uns 15 segons fins que desaparegui. El receptor s’executa després del reinici. |
| Les barres es queden fixes | Obre **Les barres no marxen o no surt el tic?** i comprova la vinculació als ajustos del dispositiu. |
| La placa ja està vinculada i no hi ha el patró | Obre [2 · Connecta](https://borborborja.github.io/blaibot/#connecta) i prem **Comprova la connexió**. Si acabes de vincular-la, veuràs **Comprova la mateixa placa**. |

Si és la primera vegada i no veus les barres, amb el robot aturat mantén premuts **A i B**, prem i deixa anar **RESET** i deixa anar A i B quan surti el símbol de Bluetooth. Cada micro:bit té un patró propi. [Guia de vinculació de la micro:bit](https://support.microbit.org/support/solutions/articles/19000051025).

![Pas de vinculació amb un exemple del patró de la micro:bit](vincula.png)

### Si les barres no marxen

Seleccionar la placa a Chrome dona accés a la web, però el sistema encara pot haver de confirmar la vinculació. Si ja havies vinculat aquesta placa, potser no es repetirà el tic. Fes servir un sol dispositiu alhora. Tanca les altres aplicacions i pestanyes que facin servir la placa.

- **A Android**, obre **Ajustos → Bluetooth → Vincula un dispositiu nou** amb les barres enceses. En alguns mòbils, aquesta opció és a **Dispositius connectats**. Tria la teva BBC micro:bit i confirma la vinculació. [Ajuda de micro:bit per a Android](https://support.microbit.org/support/solutions/articles/19000041104-diagnosing-bluetooth-pairing-problems-android).
- **Al Chromebook**, obre **Configuració → Bluetooth → Vincula un dispositiu nou**. Tria la BBC micro:bit si hi apareix. [Ajustos Bluetooth de ChromeOS](https://support.google.com/chromebook/answer/2587653?hl=ca).

Si la placa ja surt com a vinculada però ha deixat de funcionar després de canviar el firmware, pots oblidar només aquesta placa i tornar-la a vincular. Quan aparegui el tic, espera que desaparegui. Si el sistema confirma la vinculació i les barres es queden fixes, prem breument **RESET una sola vegada, sense A ni B**. Si ja ho has fet, passa a **2 · Connecta**. Reiniciar conserva el receptor, però esborra els blocs de la memòria temporal del botó A.

### Si un intent es queda penjat

Prem **Cancel·la l’intent** a l’assistent o **Cancel·la la connexió** al comandament. També pots tancar la finestra amb la creu. Amb el selector de Chrome obert, cancel·la primer el selector. Al mode en directe, prem **Atura**. Espera un moment i torna-ho a provar quan ja no hi hagi barres.

Si una pestanya de BlaiBot 4.3.1 continua dient «Hi ha una connexió en curs», recarrega-la per actualitzar la web. A partir de la versió 4.3.2, cada intent té un límit de temps un cop triada la placa. Cal tornar a demanar la connexió explícitament.

Quan vegis **Connexió preparada**, pots obrir el comandament o la prova del cor. La comprovació de connexió no envia cap programa ni arrenca els motors. Enviar el cor amb **Envia al robot** sí que substitueix els blocs del botó A. Fes la primera prova amb el Cutebot connectat, les rodes a l’aire i l’interruptor a mà.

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

- **Vincula** sol·licita el [servei d’esdeveniments de micro:bit](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitEventService.cpp) a més d’UART. Fa una sola lectura protegida de MicroBitEvent perquè el sistema pugui demanar la vinculació. El sistema decideix si mostra la petició. Després de la lectura, BlaiBot espera fins a 4,5 segons o fins que la placa es desconnecti per donar-li temps a [processar la vinculació](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitBLEManager.cpp). Només el pas 2 comprova UART.
- **Connecta** busca el [servei UART](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitUARTService.cpp) del [receptor](../firmware/main.ts), comprova els canals i activa la recepció de respostes. Després d’una vinculació, la mateixa finestra pot reutilitzar la placa seleccionada. No es desa cap identificador de placa al navegador des del codi de BlaiBot.
- La [prova automàtica](../pairing.check.mjs) fa servir Web Bluetooth de Chromium amb un adaptador emulat i simula un mòbil amb respostes endarrerides. Comprova la cancel·lació i el pas de vinculació a UART sense escriure cap ordre. Queda pendent verificar la petició del sistema, la memòria cau de Bluetooth i la ràdio amb dispositius físics.
