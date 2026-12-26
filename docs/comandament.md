# Comandament

[Torna a la portada](../README.md) · [Connecta un iPad](ipad.md) · [Prepara el robot](taller.md#primera-installació-i-prova-amb-el-robot)

Obre el [comandament](https://borborborja.github.io/blaibot/#comandament) a la barra superior. S’obre al **Simulador**, fins i tot si la placa ja està connectada. Prem **Escolta** per sentir l’explicació.

![Simulador del comandament amb el traçat d’una corba, els fars encesos i una lectura del sonar](comandament.png)

## Condueix

1. Tria una velocitat entre el 10 i el 60 %. Comença amb el 30 % del simulador.
2. Mantén premuda **Endavant**. Deixa-la anar per aturar. Les fletxes laterals fan girar el robot sobre si mateix. Les dues de les cantonades fan corbes cap endavant.
3. Prem **Mesura** amb el robot parat. A la pista, la línia taronja mostra quina paret detecta. Avança, atura i torna a mesurar. Què ha canviat?
4. Prem **Fars** per encendre els dos fars en blanc i torna a prémer per apagar-los. **Clàxon** toca una nota curta. El botó de la fletxa circular torna a centrar el simulador i esborra el traç.

| Acció | Teclat |
| --- | --- |
| Avança i retrocedeix | ↑ i ↓ o W i S |
| Gira sobre l’eix | ← i → o A i D |
| Fes una corba | Q i E |
| Atura el comandament | Espai o Esc |

Quan tens el cursor sobre el control de velocitat, les fletxes ajusten el valor. Amb un lector de pantalla, activar una direcció amb un clic de teclat fa un moviment curt.

## Prova el robot real

Utilitza el receptor **v4.3** amb una micro:bit V2 i un Cutebot Pro. La web també admet la v4.2 per cable i la v4.1 per Bluetooth. Si la v4.3 indica que el Cutebot no ha respost, el comandament queda bloquejat. Apaga el robot i revisa el muntatge. Després, torna a engegar i connectar. Fes la primera prova amb un adult, les rodes a l’aire, sense servos i amb l’interruptor a mà.

1. Per cable, fes primer **USB → Connecta per USB → Torna al comandament** i mantén les rodes a l’aire. Prem **Robot real**. Llegeix les indicacions i prem **Connecta el robot**. Si ja havies triat la placa, veuràs **Activa el comandament**.
2. Comprova el nom de la placa i l’indicador blau **Robot real**. La imatge mostra l’ordre confirmada. La web no coneix la posició del robot a terra.
3. Comença amb els fars. Després prova **Mesura** davant d’un objecte. La distància és l’última lectura del sonar. El robot no esquiva obstacles automàticament.
4. Tria el 10 % i prem breument **Endavant**. Deixa anar la fletxa i comprova les dues rodes. Prova **Atura** i el botó físic **B**. Si els motors no responen, apaga el robot.
5. Prem **Simulador** per deixar de conduir la placa. Per alliberar la connexió, tria **USB → Desconnecta** o, per Bluetooth, **Connectat → Desconnecta**. Els fars poden conservar el color anterior.

El comandament conserva el programa del botó **A**. El botó vermell **Atura** controla la sessió del comandament. Per aturar un programa autònom iniciat amb A, utilitza **B** a la placa o **Atura** a la barra superior amb l’[USB connectat](usb.md).

## Què passa quan deixes anar una fletxa?

La web envia ordres curtes del [protocol en directe](directe.md#protocol-uart-de-la-v41). Cada ordre de moviment fixa la potència i es combina amb esperes de 0,2 segons. La placa atura els motors al seu propi termini i la web espera la confirmació abans de sol·licitar el tram següent. La latència de Bluetooth pot provocar petites pauses. La durada d’un tram no garanteix el temps físic de frenada.

En deixar anar la fletxa, sortir-ne, perdre el focus o cancel·lar el gest, la web demana l’aturada. Una pulsació contínua dura com a màxim 8 segons. Cal deixar anar i tornar a prémer per seguir. Si la placa no confirma l’aturada, la web tanca la connexió i mostra un avís. Revisa sempre el robot abans de tornar a activar-lo.

Les proves automàtiques cobreixen gestos tàctils, teclat, pèrdua de comunicació i les dues variants del controlador I²C amb el firmware simulat. La [prova amb maquinari físic](directe.md#primera-prova-física) continua pendent.
