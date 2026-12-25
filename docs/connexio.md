# Vincula la micro:bit i comprova el canal UART

[Obre l’assistent de connexió](https://borborborja.github.io/blaibot/#vincula) · [El meu robot](taller.md#primera-installació-i-prova-amb-el-robot) · [iPad](ipad.md)

Si ja has copiat **BlaiBot.hex v4.1** a la micro:bit V2, conserva’l. La vinculació Bluetooth permet que el dispositiu i la placa es reconeguin. Després, en mode normal, el receptor obre el canal UART per intercanviar ordres i respostes. La placa pot aparèixer a la llista mentre encara està fent el primer pas.

## Què veus als LED?

| A la micro:bit | A BlaiBot |
| --- | --- |
| Símbol de Bluetooth o barres verticals | Obre [1 · Vincula](https://borborborja.github.io/blaibot/#vincula), prem **Vincula la placa** i accepta la petició del sistema si apareix. |
| Un tic ✓ | Espera uns 15 segons fins que desaparegui. El receptor s’executa després del reinici. |
| La placa ja està vinculada i no hi ha el patró | Obre [2 · Connecta](https://borborborja.github.io/blaibot/#connecta) i prem **Comprova la connexió**. Si acabes de vincular-la, veuràs **Comprova la mateixa placa**. |

Si és la primera vegada i no veus les barres, amb el robot aturat mantén premuts **A i B**, prem i deixa anar **RESET** i deixa anar A i B quan surti el símbol de Bluetooth. Cada micro:bit té un patró propi. [Guia de vinculació de la micro:bit](https://support.microbit.org/support/solutions/articles/19000051025).

![Pas de vinculació amb un exemple del patró de la micro:bit](vincula.png)

Si el patró no desapareix després de vincular-la, prem breument **RESET una sola vegada, sense A ni B**. Això conserva el receptor. Els blocs del botó A són temporals i cal reenviar-los després d’un reinici.

**Al Chromebook**, si Chrome no obre la petició de vinculació, prova els [ajustos Bluetooth de ChromeOS](https://support.google.com/chromebook/answer/2587653?hl=ca) amb la placa en mode de vinculació. Tria la BBC micro:bit si apareix. Si ja hi figura però la vinculació ha deixat de funcionar després de canviar el firmware, pots oblidar només aquesta placa i tornar-la a vincular. Tanca abans altres aplicacions o pestanyes que la facin servir.

Quan vegis **Connexió preparada**, pots obrir el comandament o la prova del cor. La comprovació de connexió no envia cap programa ni arrenca els motors. Enviar el cor amb **Envia al robot** sí que substitueix els blocs del botó A. Fes la primera prova amb el Cutebot connectat, les rodes a l’aire i l’interruptor a mà.

## Si hi ha un avís

| Codi | Què ha passat | Què pots fer |
| --- | --- | --- |
| B1 | No s’ha pogut obrir la connexió Bluetooth. | Revisa la bateria i tanca les altres connexions. Si la placa és nova, comença pel pas 1. |
| V1 | El navegador no ha confirmat la lectura de vinculació. | Si apareix un tic, espera i passa al pas 2. També pots vincular-la des dels ajustos del sistema. |
| P1 | Falta permís. | Obre BlaiBot per HTTPS i comprova els permisos Bluetooth del navegador i del sistema. |
| U1 | El navegador encara no veu UART. | Comprova les llums i espera el mode normal. Verifica que has seleccionat la placa correcta i que la còpia del HEX va acabar sense cap fitxer FAIL.TXT. |
| U2 | Hi ha UART però no s’han pogut obrir tots dos canals. | Torna a connectar i comprova si hi ha una vinculació antiga. |
| U3 | El navegador no ha pogut activar les respostes de la placa. | Revisa la vinculació i els permisos. No s’ha enviat el programa. |

## Què fa l’assistent?

- **Vincula** sol·licita el [servei d’esdeveniments de micro:bit](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitEventService.cpp) a més d’UART. Fa una sola lectura protegida de MicroBitEvent perquè el sistema pugui demanar la vinculació. Després tanca aquesta connexió. El sistema decideix si mostra la petició. La placa pot necessitar uns segons per [sortir del mode de vinculació](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitBLEManager.cpp).
- **Connecta** busca el [servei UART](https://github.com/lancaster-university/codal-microbit-v2/blob/v0.3.5/source/bluetooth/MicroBitUARTService.cpp) del [receptor](../firmware/main.ts), comprova els canals i activa la recepció de respostes. Després d’una vinculació, la mateixa finestra pot reutilitzar la placa seleccionada. No es desa cap identificador de placa al navegador des del codi de BlaiBot.
- La [prova automàtica](../pairing.check.mjs) fa servir Web Bluetooth de Chromium amb un adaptador emulat. Comprova els errors i el pas de vinculació a UART sense escriure cap ordre. Queda pendent verificar la petició del sistema, la memòria cau de Bluetooth i la ràdio amb un Chromebook i una micro:bit físics.
