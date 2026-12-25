# BlaiBot

Aprèn a programar en català amb un robot de blocs. **Pots completar els deu projectes al simulador sense tenir cap placa.** Si tens una micro:bit V2 i un Cutebot Pro, pots executar els blocs al robot i veure les respostes dels sensors.

**[Descarrega BlaiBot.html](https://github.com/borborborja/blaibot/releases/latest/download/BlaiBot.html)** · [Versions i descàrregues](https://github.com/borborborja/blaibot/releases) · [Guia del robot](docs/taller.md) · [Mode en directe](docs/directe.md)

![Portada amb el primer viatge i la tria de projectes](docs/projectes.png)

## El primer viatge

1. Obre el fitxer descarregat al navegador. No cal instal·lar res per fer servir el simulador.
2. Tria **El primer viatge**. Afegeix **Espera 1 s** i prem **Prova**. Fins on arriba?
3. Posa **Atura els motors** al final. Torna a provar i després canvia l’espera a 2 segons. Explica per què ara arriba a la bandera.

![El simulador destaca el bloc que s’està executant](docs/taller.png)

**Una pista** explica com avançar. **Desfés** corregeix l’última acció i **Torna al pas** recupera els blocs del començament del pas. Quan superes la pregunta final, guanyes una estrella i pots fer una còpia al **Taller lliure**. L’aplicació et demana permís abans de substituir-hi un programa.

Cada projecte conserva els blocs i el pas actual per separat. Els canvis es desen al navegador sense comptes ni analítica. Utilitza el mateix perfil i la mateixa adreça o camí del fitxer. Si esborres les dades del navegador, pots perdre el progrés.

## Què aprendràs?

| Nivell | Projecte | Repte |
| --- | --- | --- |
| Principiant | 1. El primer viatge | Controlar el temps i la distància |
| Principiant | 2. Un somriure | Canviar el dibuix de la pantalla |
| Principiant | 3. El semàfor | Combinar fars i so |
| Mitjà | 4. El ball del robot | Repetir un parell de girs |
| Mitjà | 5. El radar de colors | Comparar la distància amb un límit |
| Mitjà | 6. Una palmada | Fer servir la intensitat del so |
| Mitjà | 7. La pista de línia | Tornar a llegir el sensor dins d’un bucle |
| Avançat | 8. Píxels a la carta | Situar punts amb coordenades |
| Avançat | 9. El far de nit | Invertir una condició |
| Avançat | 10. Missió de rescat | Construir i provar els dos camins d’una decisió |

Per acompanyar un infant, abans de cada prova pregunteu «Què creus que passarà?». Deixeu que ho provi, que expliqui què ha vist i que canviï una sola cosa. El taller lliure conserva els sis exemples originals i permet arrossegar els blocs sense seguir una guia. En pantalles petites, prem **Blocs** per obrir la paleta.

## Tres maneres de provar un programa

| Opció | On s’executa | Com comença | Com s’atura |
| --- | --- | --- | --- |
| **Prova** | Simulador del navegador, amb entrades manuals | Prem Prova | Quadrat vermell de la pista |
| **Envia per Bluetooth** | A la placa, amb el programa a la RAM | Després de «Rebut!», prem A. Pots tancar el navegador | Botó B |
| **En directe** | El navegador envia cada ordre i la placa en confirma el resultat | En triar la placa després de confirmar, sense prémer A | **Atura el robot** o B |

**Robot real.** Feu les primeres proves amb un adult, les rodes aixecades i l’interruptor a mà. Si el robot no respon, talleu l’alimentació. Els servos poden quedar alimentats després de prémer B. La lectura del sonar només es fa quan el programa la demana. El simulador és orientatiu.

### Instal·la o actualitza el receptor des de BlaiBot

1. Desa una còpia del programa anterior si el vols recuperar. La instal·lació el substitueix. Apaga el Cutebot i connecta la **micro:bit V2** separada del robot amb un cable USB de dades.
2. Obre **El meu robot → Actualitza el firmware**. En un navegador amb [WebUSB](https://makecode.microbit.org/device/usb/webusb), tria la placa. L’assistent comprova la versió de placa i el fitxer abans de demanar confirmació. Mantén la pestanya oberta i el cable connectat fins que acabi.
3. Si no hi ha WebUSB, usa **Descàrrega i còpia manual** i copia [BlaiBot.hex](https://github.com/borborborja/blaibot/releases/latest/download/BlaiBot.hex) a **MICROBIT**. Evita la unitat MAINTENANCE. Aquesta instal·lació actualitza l’aplicació receptora i conserva la [interfície USB DAPLink](https://tech.microbit.org/firmware/daplink-interface/).
4. Espera que deixi de parpellejar. Torna a muntar la placa amb el robot apagat, vincula-la si cal i segueix la [guia de primera prova](docs/taller.md#primera-installació-i-prova-amb-el-robot).

El receptor **v4** conserva la càrrega autònoma del protocol v3. Per al mode en directe cal el receptor v4. El navegador ha de permetre Web Bluetooth. Si les funcions de dispositiu no estan disponibles en un fitxer local, obre el taller des de localhost o HTTPS. El suport USB i Bluetooth és independent.

### En directe

El monitor ressalta el bloc actiu, mostra la darrera lectura del sensor i conserva els passos confirmats. Toca’n un després de la prova per tornar al bloc. Les ordres de motor són consignes. La posició del robot i la velocitat real no s’infereixen a partir d’aquestes ordres.

![Monitor en directe amb una placa simulada i l’espera destacada](docs/directe.png)

En directe, el robot aplica el moviment durant les esperes i les notes i para entre ordres temporitzades. Hi pot haver petites pauses. Per a moviments continus o lectures de velocitat mentre les rodes giren, utilitza el mode autònom. Consulta els [límits i el protocol](docs/directe.md).

## Desenvolupament

Amb Node 24, npm i Python 3, des de l’arrel del repositori,

```sh
npm ci --ignore-scripts
npm start
```

Obre [localhost:8080](http://localhost:8080). Per generar únicament els fitxers estàtics i el paquet autònom `dist/BlaiBot.html`, executa `npm run build`. També hi ha la configuració opcional de Docker Compose amb `docker compose up --build` i `docker compose down`. Només publica el port a 127.0.0.1. El Bluetooth pertany al dispositiu del navegador.

### Proves

```sh
npx playwright install chromium
npm test
```

També pots indicar un executable Chromium local amb la variable `CHROME`. Les proves creen un servidor temporal a 127.0.0.1, fan servir Playwright en ordinador i mòbil i executen el codi del receptor amb maquinari simulat. No necessiten una micro:bit. Per executar només les proves de l’intèrpret i el protocol, utilitza `ONLY_VM=1 node check.mjs`.

Per recompilar el receptor, executa `sh firmware/build.sh`. El procés comprova les sumes de cada registre Intel HEX. Si canvies el firmware, revisa el binari, actualitza la mida i el SHA-256 de [receiver.mjs](receiver.mjs) i torna a executar les proves. La web rebutja una imatge que no coincideixi amb aquests valors.

**Estat de la v4.** S’han provat el simulador, els projectes guiats, la descàrrega, els fluxos WebUSB i Bluetooth amb dispositius simulats i les dues famílies de protocol I²C. Queden pendents les proves amb maquinari físic i Docker. Vegeu la [llista de comprovació](docs/directe.md#primera-prova-física).

Projecte independent. [Fonts i atribucions](docs/taller.md#fonts-i-atribució) · [Llicències de tercers](web/NOTICE.txt).
