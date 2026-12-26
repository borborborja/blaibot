# Programa la micro:bit V2 per USB

[Obre la prova del cor](https://borborborja.github.io/blaibot/#usb) · [Obre el taller](https://borborborja.github.io/blaibot/#taller) · [Torna a la portada](../README.md)

Pots fer tot el recorregut sense vincular la placa per Bluetooth. **A** inicia el programa que té la placa. **B** demana l’aturada. Amb el cable connectat a BlaiBot també pots prémer **Atura** a la barra superior.

**Per deixar USB com a opció habitual**, toca la fletxa d’**Envia**, marca **Recorda la tria** i prem **Per USB**. El botó indicarà USB. Si el cable no està connectat, obrirà les opcions del cable. Si ja està connectat al receptor, enviarà els blocs per USB. Per conservar una còpia editable al navegador, [desa el programa al taller](programes.md).

## Primer, un cor sense moure les rodes

1. Amb un adult, apaga el Cutebot Pro, treu la micro:bit V2 i connecta-la al Chromebook amb un [cable USB de dades](https://support.microbit.org/support/solutions/articles/19000013984-how-do-i-connect-the-micro-bit-to-my-computer). Fes servir el connector de la micro:bit. Desa el projecte anterior si el vols recuperar.
2. [Descarrega BlaiBot-cor.hex](https://borborborja.github.io/blaibot/BlaiBot-cor.hex). A **Fitxers**, copia’l de **Baixades** a **MICROBIT**. **Substitueix el programa de la placa** i ja inclou el receptor v4.4.
3. Espera que el llum del darrere acabi de parpellejar. Si hi ha un fitxer `FAIL.TXT`, revisa l’error abans de continuar.
4. Prem **A**. Hauries de veure un cor als LED. El dibuix es pot quedar encès quan el programa ja ha acabat. Aquest exemple només necessita la micro:bit. Prova les ordres de motor i l’aturada amb el Cutebot muntat. Si la placa està sola, no pot confirmar que s’hagin aturat els motors.

![Menú USB de BlaiBot amb les opcions de gravar, descarregar o connectar](usb.png)

## Segon repte · Toca el logo

1. Obre [Toca el logo](https://borborborja.github.io/blaibot/#placa) i prem **Escolta**. Mira els dos dibuixos dels blocs. Quin creus que es veurà si no toques res?
2. Prem **Prova** o la **A** del simulador. Prem el logo daurat de la pantalla per canviar entre «toc» i «sense toc». La lectura es fa un cop per volta. Si toques el logo just després de la lectura, en quina volta canviarà el dibuix?
3. Amb la micro:bit V2 sola i el receptor v4.4, obre **USB → Connecta per USB → Envia per USB**. També pots copiar [BlaiBot-placa.hex](https://borborborja.github.io/blaibot/BlaiBot-placa.hex) a **MICROBIT** per instal·lar el receptor i conservar l’exemple en reiniciar. La còpia substitueix el programa anterior.
4. Prem **A** a la placa real i toca el logo daurat amb el dit. Hi ha sis voltes. Si toques el logo en el moment de la lectura surt un cor. Si el deixes anar, surt un somriure. Amb [En directe](directe.md#prova-una-decisió-sense-robot) pots veure cada lectura i decidir quan fer el pas següent.

La v4.4 permet combinar la pantalla, els punts de llum, el so, les esperes, els botons, el logo, els sensors interns, els bucles i les decisions. Si el Cutebot no respon a l’arrencada, les ordres del xassís queden bloquejades, també quan són dins d’una branca. Una càrrega temporal incompatible conserva el programa anterior. Pots gravar un fitxer amb blocs del robot a la micro:bit sola i muntar-la després amb el Cutebot apagat.

## Programes llargs i bucles infinits

La v4.4 admet fins a **500 ordres** i **120 segons d’esperes i notes**. Cal actualitzar el receptor si superes 99 ordres, superes 29 segons d’esperes i notes o utilitzes **per sempre**. El comptador del taller t’ajuda a saber-ho abans d’enviar.

1. Obre [Cor sense fi](https://borborborja.github.io/blaibot/#batec) i prova els botons **A** i **B** del simulador.
2. Desa el programa anterior si el necessites. Amb un adult, apaga el robot i connecta la micro:bit V2 separada del Cutebot. Tria **USB → Grava per USB** o copia [BlaiBot-batec.hex](https://borborborja.github.io/blaibot/BlaiBot-batec.hex) a **MICROBIT**. Ambdues opcions substitueixen el programa anterior i instal·len el receptor i el batec.
3. Espera que acabi de parpellejar. A la placa, **A** inicia el batec i **B** l’atura. Si has triat **Connecta per USB**, també pots acabar amb **Atura**. En apagar i encendre la placa, el programa espera de nou el botó **A**.

Si tens un receptor antic, un intent d’enviar un programa llarg o indefinit per la connexió temporal deixa intacte el programa anterior. Pots continuar utilitzant la connexió amb programes curts compatibles.

## Passa els teus blocs

Obre un projecte o el **Taller lliure**, prepara els blocs sota l’inici groc i prem **USB**. Comprova el nom del programa a la capçalera. A la portada el menú ofereix la prova del cor.

| Què vols fer? | Què has de prémer? | Què hi haurà després de reiniciar? |
| --- | --- | --- |
| Desar els blocs a la placa | **Grava per USB** i confirma la placa i la substitució. Si no surt el botó, **Descarrega el .hex** i copia’l a **MICROBIT**. | Els blocs que acabes de gravar, a punt per a **A**. |
| Provar un canvi sense tornar a gravar | **Connecta per USB**, tria la micro:bit o DAPLink i prem **Envia per USB**. Espera «Enviat per USB» i prem **A**. | Torna el programa gravat, si n’hi havia. |
| Entendre un pas o una lectura | Amb l’USB connectat, tria **En directe → Bloc a bloc**. Prova **Bloc següent**, **Continua** i **Pausa**. | Es conserva el programa gravat. |

**Grava per USB** i la còpia del fitxer instal·len el mateix programa complet. Només cal fer-ne una. El receptor v4.1 continua funcionant per Bluetooth i la v4.2 admet també el control per cable. Els fitxers nous inclouen la v4.4. El fitxer `BlaiBot.hex` sense blocs serveix per deixar només el receptor.

**Després de gravar des de la web**, BlaiBot comprova si el receptor respon. Si només arriba la confirmació de transferència, espera que s’apagui el llum d’escriptura i torna a **Connecta per USB**. Si veus **Receptor v4.4** ja hi ha comunicació amb la placa. És normal que falti el Cutebot quan la micro:bit està fora del robot.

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
- **El selector sèrie no mostra la placa.** Si el navegador també ofereix WebUSB, obre **No surt la micro:bit a la llista? → Connecta amb WebUSB**. Tria «BBC micro:bit» o «DAPLink». Consulta la [guia de WebUSB](https://support.microbit.org/support/solutions/articles/19000105428-webusb-troubleshooting) si tampoc apareix aquí.
- **No ha respost el receptor USB.** Si encara tens una versió anterior a la v4.2, grava el programa o copia el fitxer nou. Espera que arrenqui en mode normal i torna a connectar. Amb les barres enceses, prem RESET una vegada sense A ni B per tornar al mode normal. Per cable no cal vincular la placa.
- **Una creu en provar el robot.** Apaga’l, revisa la connexió i l’alimentació del Cutebot i torna a engegar-lo amb la placa muntada. Amb la placa sola, prova un programa que utilitzi només els components integrats.

## Com funciona

La web verifica el receptor base, col·loca fins a 500 ordres de tres bytes a la zona reservada i recalcula les sumes dels registres Intel HEX modificats. La placa valida el programa a l’arrencada i espera el botó A. La gravació utilitza [DAPLink](https://tech.microbit.org/firmware/daplink-interface/) i no l’actualitza.

Com a l’[editor de MakeCode](https://github.com/microsoft/pxt-microbit/blob/master/editor/extension.tsx), el selector es limita a la família de dispositius DAPLink. Per als canvis temporals s’utilitza [Web Serial](https://developer.chrome.com/docs/capabilities/serial) a 115200 baud o el pont sèrie de [micro:bit Foundation](https://github.com/microbit-foundation/microbit-connection) per WebUSB. Un canvi de velocitat del pont pot reiniciar la placa. [MakeCode també té en compte aquest reinici](https://github.com/microsoft/pxt-microbit/blob/master/editor/flash.ts).

La consulta `B?` porta un identificador aleatori de vuit caràcters. Una resposta `B44` inclou l’identificador i el resultat d’arrencada, 0 si no hi ha hagut resposta del Cutebot, 1 per al protocol antic o 2 per al nou. La web reconeix també `B43` i, per USB, `B42`. Només es repeteix la consulta d’identificació mentre s’espera el receptor. Una ordre `HALT` requereix una confirmació pròpia. `LOCAL` confirma l’aturada del programa de la micro:bit sola, `HALTED` confirma que s’ha enviat l’ordre d’aturar els motors i `I2C` indica un error de comunicació.

El receptor separa els missatges del cable i del Bluetooth. Si es talla un enviament abans de validar-lo, al cap de sis segons descarta les dades incompletes. En directe, un segon sense missatges vàlids activa l’aturada de la sessió.

Les [proves de cable](../cable.check.mjs) i [de gravació](../usb.check.mjs) fan servir dispositius simulats. La prova amb placa, cable i robot físics queda pendent.
