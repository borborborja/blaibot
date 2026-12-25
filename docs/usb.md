# Programa la micro:bit V2 per USB

[Obre la prova del cor](https://borborborja.github.io/blaibot/#usb) · [Obre el taller](https://borborborja.github.io/blaibot/#taller) · [Torna a la portada](../README.md)

Pots fer tot el recorregut sense vincular la placa per Bluetooth. **A** inicia el programa que té la placa. **B** demana l’aturada. Amb el cable connectat a BlaiBot també pots prémer **Atura** a la barra superior.

## Primer, un cor sense moure les rodes

1. Amb un adult, apaga el Cutebot Pro, treu la micro:bit V2 i connecta-la al Chromebook amb un [cable USB de dades](https://support.microbit.org/support/solutions/articles/19000013984-how-do-i-connect-the-micro-bit-to-my-computer). Fes servir el connector de la micro:bit. Desa el projecte anterior si el vols recuperar.
2. [Descarrega BlaiBot-cor.hex](https://borborborja.github.io/blaibot/BlaiBot-cor.hex). A **Fitxers**, copia’l de **Baixades** a **MICROBIT**. **Substitueix el programa de la placa** i ja inclou el receptor v4.2.
3. Espera que el llum del darrere acabi de parpellejar. Si hi ha un fitxer `FAIL.TXT`, revisa l’error abans de continuar.
4. Prem **A**. Hauries de veure un cor als LED. El dibuix es pot quedar encès quan el programa ja ha acabat. Aquest exemple només necessita la micro:bit. Prova les ordres de motor i l’aturada amb el Cutebot muntat. Si la placa està sola, no pot confirmar que s’hagin aturat els motors.

![Menú USB de BlaiBot amb les opcions de gravar, descarregar o connectar](usb.png)

## Passa els teus blocs

Obre un projecte o el **Taller lliure**, prepara els blocs sota l’inici groc i prem **USB**. Comprova el nom del programa a la capçalera. A la portada el menú ofereix la prova del cor.

| Què vols fer? | Què has de prémer? | Què hi haurà després de reiniciar? |
| --- | --- | --- |
| Desar els blocs a la placa | **Grava per USB** i confirma la placa i la substitució. Si no surt el botó, **Descarrega el .hex** i copia’l a **MICROBIT**. | Els blocs que acabes de gravar, a punt per a **A**. |
| Provar un canvi sense tornar a gravar | **Connecta per USB**, tria la micro:bit o DAPLink i prem **Envia per USB**. Espera «Enviat per USB» i prem **A**. | Torna el programa gravat, si n’hi havia. |
| Entendre un pas o una lectura | Amb l’USB connectat, tanca el menú i tria **En directe → Bloc a bloc**. Prova **Bloc següent**, **Continua** i **Pausa**. | Es conserva el programa gravat. |

**Grava per USB** i la còpia del fitxer instal·len el mateix programa complet. Només cal fer-ne una. El receptor v4.1 continua funcionant per Bluetooth. Per controlar per cable cal el v4.2, inclòs en els nous fitxers. El fitxer `BlaiBot.hex` sense blocs serveix per deixar només el receptor.

Per fer una prova sense cable, espera que acabi la gravació, desconnecta la placa i torna-la a muntar amb el robot apagat. Segueix les instruccions de [micro:bit](https://microbit.org/get-started/user-guide/safety/) i [Cutebot Pro](https://wiki.elecfreaks.com/en/microbit/microbit-smart-car/microbit-smart-cutebot-pro/safety-instructions/). Fes la primera prova amb un adult, les rodes aixecades i l’interruptor a mà. Mantén les rodes aixecades sempre que hi hagi un cable connectat. Per conduir sense cable, consulta el [comandament](comandament.md).

## Atura un programa

![Taller amb el missatge Enviat per USB i el botó vermell Atura a la barra superior. Placa simulada](usb-enviat.png)

- Si l’has iniciat amb **A**, prem **B** a la placa o **Atura** a la barra superior quan l’USB estigui connectat. També pots obrir **USB → Atura el programa**. El programa queda disponible per tornar-lo a iniciar amb **A**.
- Si estàs seguint els blocs en directe, **Pausa** permet continuar on eres. **Atura el robot** acaba la sessió.
- Comprova que les rodes s’aturin. La confirmació indica que la placa ha processat l’ordre. Si no respon, prem **B** o apaga el robot. Els servos poden continuar alimentats. **Desendollar el cable no garanteix que s’aturi un programa autònom.**

## Si no hi ha resposta

- **No veig MICROBIT.** Comprova que el cable sigui de dades i que estigui connectat a la micro:bit. Si apareix `MAINTENANCE`, reconnecta sense tocar RESET.
- **No tinc el botó de gravar.** Fes la còpia manual. Si utilitzes el Chromebook, obre [BlaiBot en Chrome amb HTTPS](https://borborborja.github.io/blaibot/#usb).
- **El port està ocupat.** Tanca altres pestanyes o aplicacions que facin servir la placa. Tria una sola connexió alhora.
- **No ha respost el receptor USB v4.2.** Si encara tens la versió anterior, grava el programa o copia el fitxer nou. Espera que arrenqui en mode normal i torna a connectar. No cal prémer A i B alhora ni esperar el tic de Bluetooth.
- **Una creu en provar el robot.** Apaga’l, revisa la connexió i l’alimentació del Cutebot i torna a engegar-lo amb la placa muntada. La prova del cor amb una sola icona és l’excepció que pots fer sense el robot.

## Com funciona

La web verifica el receptor base, col·loca fins a 99 ordres de tres bytes a la zona reservada i recalcula les sumes dels registres Intel HEX modificats. La placa valida el programa a l’arrencada i espera el botó A. La gravació utilitza [DAPLink](https://tech.microbit.org/firmware/daplink-interface/) i no l’actualitza.

Per enviar canvis temporals, BlaiBot utilitza [Web Serial](https://developer.chrome.com/docs/capabilities/serial) a 115200 baud o el pont sèrie WebUSB quan el navegador només ofereix WebUSB. La identificació i l’aturada demanen una resposta amb l’identificador del mateix intent. El receptor separa els missatges del cable i del Bluetooth. Si es talla un enviament abans de validar-lo, al cap de sis segons descarta les dades incompletes. En directe, un segon sense missatges vàlids activa l’aturada de la sessió.

Les [proves de cable](../cable.check.mjs) i [de gravació](../usb.check.mjs) fan servir dispositius simulats. La prova amb placa, cable i robot físics queda pendent.
