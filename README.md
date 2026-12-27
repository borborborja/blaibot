# BlaiBot

Aprèn a programar en català amb un robot de blocs. **Pots provar 60 exemples explicats, 10 tutorials pas a pas i 10 projectes sense tenir cap placa.** Si tens una micro:bit V2 i un Cutebot Pro, pots executar els blocs al robot i veure les respostes dels sensors.

**[Obre BlaiBot](https://borborborja.github.io/blaibot/)** · **[Obre el comandament](https://borborborja.github.io/blaibot/#comandament)** · [Descarrega BlaiBot.html](https://github.com/borborborja/blaibot/releases/latest/download/BlaiBot.html) · [iPad i Bluetooth](docs/ipad.md) · [Aprendre en família](docs/aprendre.md) · [Guia del robot](docs/taller.md) · [Mode en directe](docs/directe.md) · [Docker](#docker)

## 60 exemples del Cutebot Pro

Obre **[Taller lliure](https://borborborja.github.io/blaibot/?v=4.9.0#taller) → Exemples**. Filtra per tema i nivell o toca l’estrella per guardar els preferits. **Obre al taller** et dona una còpia i conserva el teu programa. **Com funciona?** obre una guia amb veu, una predicció, una explicació en tres passos i un repte per modificar el programa.

| Què vols descobrir? | Primera prova amb les rodes quietes | Repte |
| --- | --- | --- |
| Què passa si pico dos cops? | [Quants cops has fet?](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/compta-palmades) | [Una palmada per avançar, dues per recular](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/palmades) |
| Com sap cap on girar? | [Quatre ulls, quatre punts](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/ulls) | [Segueix la línia negra](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/linia-negra) |
| Quina ordre va primer? | [Radar de tres colors](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/radar) | [L’exprés del Blai](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/expres) |

![Galeria del taller amb les palmades, la línia negra i els primers exemples](docs/exemples.png)

[Exemples explicats](https://borborborja.github.io/blaibot/?v=4.9.0#tutorials/exemples) · [Guia de les proves i índex dels 60 programes](docs/exemples.md) · [Descarrega els 60 fitxers editables](https://github.com/borborborja/blaibot/releases/latest/download/Exemples-Cutebot-Pro.zip)

## Desa programes i inventa blocs

**[Prova els dos intermitents](https://borborborja.github.io/blaibot/?v=4.9.0#intermitents)**. Quin far s’encén primer? Toca **Intermitent dret** i canvia la primera espera de 0,3 a 0,8 segons. Prem **Prova** per veure un sol flaix. Prem **Aplica** i prova tot el programa. Què ha canviat? L’exemple s’obre en una còpia temporal.

![Edició del bloc Intermitent dret al taller, amb la paleta i el simulador](docs/crea-bloc.png)

- **Desa** dona un nom al programa. **Programes** el torna a obrir al taller. Pots desar esborranys, duplicar una versió o descarregar un **.blaibot** editable per passar el programa complet a un altre aparell.
- **Blocs → Meus → Crea un bloc** obre el mateix taller amb un inici rosa. Posa-hi un nom, encaixa peces, prova-les i desa el bloc. Si ja tens les peces al programa, tria **Agrupa peces** i toca la primera i l’última.
- **Toca un bloc rosa** per editar-lo al taller. **Aplica** canvia aquesta còpia. **Desa a Meus** també el deixa a la paleta per a altres programes. Posa’l dins de **repeteix** o **per sempre** per fer més voltes.
- **Envia ▾** permet triar **Per USB** o **Per Bluetooth**. Marca **Recorda la tria** per fer servir sempre el mateix mètode o desmarca-la perquè et torni a preguntar. La fletxa et deixa canviar la tria.

Els programes, els blocs i les preferències es guarden en aquest navegador. Conserva una còpia dels programes importants abans d’esborrar les dades. [Guia amb captures i un repte per canviar el ritme dels intermitents](docs/programes.md).

## Més espai a la tauleta

Al **[Taller lliure](https://borborborja.github.io/blaibot/#taller)**, toca **Simulador** per amagar o recuperar la columna de la dreta. **Amplia** amaga la capçalera i **Menú** la torna a mostrar. **Blocs** obre o tanca la paleta. Pots combinar els tres controls i girar la tauleta mentre edites.

**[Prova Cor sense fi](https://borborborja.github.io/blaibot/#batec)** sense substituir el teu taller. Prem **A** a la pantalla i espera dues voltes. Prem **B**. Ara canvia la primera espera de 0,5 a 0,2 segons. El cor passarà més temps encès o apagat?

![Cor sense fi a la tauleta, amb la primera espera ressaltada i el cor encès a la micro:bit simulada](docs/batec.png)

Al nivell **Mitjà → Control** pots triar entre **repeteix** d’1 a 99 vegades i **per sempre**. El comptador del taller mostra quantes de les **500 ordres** fas servir. Toca’l per consultar els **120 segons d’esperes i notes**. «Per sempre» ocupa una sola volta i ha de ser l’últim bloc de la pila. Si hi ha moviment, deixa les rodes aturades al final de cada volta.

Per fer servir «per sempre», més de 99 ordres o més de 29 segons d’esperes i notes a la micro:bit V2, cal el receptor **v4.4**. L’opció **USB → Grava per USB** instal·la els blocs i el receptor junts. [BlaiBot-batec.hex](https://borborborja.github.io/blaibot/BlaiBot-batec.hex) inclou el receptor i l’exemple del cor que batega. La gravació substitueix el programa anterior.

## Tens la micro:bit a mà?

**[Toca el logo](https://borborborja.github.io/blaibot/#placa)** és una prova amb veu per a la micro:bit V2 sola. Funciona també al simulador. Prem **A** a la placa de la pantalla. Això posa en marxa sis voltes. Canvia el toc del logo daurat i mira quina branca del «si» s’il·lumina. Quan surt el cor?

![Toca el logo al simulador, amb els blocs i la lectura de la segona volta](docs/placa.png)

**Al Chromebook**, si la vinculació es queda a les barres, pots fer la mateixa prova per USB. [Descarrega BlaiBot-placa.hex](https://borborborja.github.io/blaibot/BlaiBot-placa.hex), copia’l a **MICROBIT** i espera que deixi de parpellejar. **Substitueix el programa anterior** i inclou el receptor v4.4. Prem **A** a la placa real i toca el logo daurat. Cada segon, la pantalla mostra un cor si el toques o un somriure si el deixes anar. **B** atura el programa.

## Passa i atura programes per USB

**[Prova el cable amb un cor](https://borborborja.github.io/blaibot/#usb)** · [Descarrega BlaiBot-cor.hex](https://borborborja.github.io/blaibot/BlaiBot-cor.hex) · [Guia del Chromebook i l’USB](docs/usb.md)

1. Amb un adult, apaga el robot i connecta la **micro:bit V2** separada del robot per USB. Pots començar amb el cor o obrir un projecte i prémer **USB**.
2. Tria **Grava per USB** o bé **Descarrega el .hex** i copia el fitxer a **MICROBIT**. Totes dues opcions substitueixen el programa anterior i instal·len el receptor v4.4 amb els blocs. Amb WebUSB, BlaiBot intenta confirmar també l’arrencada. Espera que acabi de parpellejar. **A** inicia el programa i **B** l’atura.
3. Per provar canvis temporals, tria **USB → Connecta per USB → Envia per USB**. Pots prémer **Atura** amb el cable connectat, seguir els blocs en directe o obrir el comandament. Mantén les rodes a l’aire. Si no s’atura, prem **B** o apaga el robot.

**Primera connexió Bluetooth o error UART?** Amb les barres enceses, obre l’[assistent de vinculació](https://borborborja.github.io/blaibot/#vincula). Després de la lectura, BlaiBot espera que arrenqui el programa i comprova la mateixa placa. Si el patró no canvia, prem **Encara veig les barres**. Si ja està vinculada i no hi ha barres ni tic, [comprova la connexió](https://borborborja.github.io/blaibot/#connecta). Quan el canal estigui preparat, **Comprova el receptor** identifica la v4.4 i informa de la detecció del Cutebot. Consulta la [guia de Bluetooth](docs/connexio.md).

## Condueix amb el comandament

Obre **Comandament** i mantén premuda una fletxa. Deixa-la anar per aturar. Pots regular la velocitat, fer corbes, encendre els fars, tocar el clàxon i mesurar la distància amb el sonar. Comences al **Simulador**. Per conduir el Cutebot, tria **Robot real**. El programa del botó A es conserva.

![Comandament de BlaiBot amb el recorregut del simulador, els fars i el sonar](docs/comandament.png)

Consulta la [guia del comandament](docs/comandament.md). A l’iPad, Chrome permet conduir al simulador. Per fer servir el robot físic des de l’iPad cal un navegador amb Web Bluetooth. La [guia de l’iPad](docs/ipad.md) explica com passar els blocs a un altre navegador i provar Bluefy amb una adreça HTTPS.

![Portada amb el primer viatge i la tria de projectes](docs/projectes.png)

## Per on comencem?

1. Obre els [tutorials](https://borborborja.github.io/blaibot/#tutorials) o descarrega **BlaiBot.html**. Tria **Tutorials → Comença aquí**. Mira els blocs, fes una predicció i comprova-la amb **Prova** o **Bloc següent**.
2. Prem **Escolta** per sentir l’explicació en català. Les **Opcions de veu** permeten alentir la lectura i llegir cada pas automàticament. Les narracions van dins del fitxer i es poden escoltar sense connexió.
3. Toca qualsevol bloc del tutorial per saber què fa. Després d’una prova, tria **Què ha fet?** per repassar el camí que ha seguit el robot.
4. Canvia un detall, inventa una variant i obre el projecte relacionat. Si ja coneixes els blocs, pots anar directament a **Taller lliure → Guia**.

![Un pas del tutorial del sonar, amb el sensor ressaltat i els controls de veu i execució bloc a bloc](docs/pas.png)

La [guia per a famílies](docs/aprendre.md) inclou preguntes per als deu tutorials, jocs en parella i un exemple per aprendre a detectar errors. Les cinc fases adapten el mètode [PRIMM](https://computingeducationresearch.org/projects/primm/). Les targetes de la guia s’inspiren en el [codi de Scratch Editor](docs/aprendre.md#què-hem-après-del-codi-de-scratch).

## El primer viatge

1. Obre el fitxer descarregat al navegador. No cal instal·lar res per fer servir el simulador.
2. Tria **El primer viatge**. Afegeix **Espera 1 s** i prem **Prova**. Fins on arriba?
3. Posa **Atura els motors** al final. Torna a provar i després canvia l’espera a 2 segons. Explica per què ara arriba a la bandera.

![El simulador destaca el bloc que s’està executant](docs/taller.png)

**Una pista** explica com avançar. **Desfés** corregeix l’última acció i **Torna al pas** recupera els blocs del començament del pas. Quan superes la pregunta final, guanyes una estrella i pots fer una còpia al **Taller lliure**. L’aplicació et demana permís abans de substituir-hi un programa.

Cada projecte conserva els blocs i el pas actual per separat. Els tutorials tenen el seu propi progrés. Pots obrir el **Tutorial** d’un projecte i tornar als blocs que hi tenies. Els canvis es desen al navegador sense comptes ni analítica. Utilitza el mateix perfil i la mateixa adreça o camí del fitxer. Si esborres les dades del navegador, pots perdre el progrés.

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

Per acompanyar un infant, abans de cada prova pregunteu «Què creus que passarà?». Deixeu que ho provi, que expliqui què ha vist i que canviï una sola cosa. El taller lliure té nou exemples i permet arrossegar els blocs sense seguir una guia. En pantalles petites, prem **Blocs** per obrir la paleta.

## Tres maneres de provar un programa

| Opció | On s’executa | Com comença | Com s’atura |
| --- | --- | --- | --- |
| **Prova** | Simulador del navegador, amb entrades manuals | Prem Prova | Quadrat vermell de la pista |
| **Autònom** | A la placa. **Grava per USB** el desa a la memòria flaix. **Envia al robot** o **Envia per USB** el canvien a la RAM | Quan acabi la gravació o l’enviament, prem A | Botó B o **Atura** amb l’USB connectat |
| **En directe** | El navegador envia cada ordre i la placa en confirma el resultat | **Tot seguit** comença en triar la placa o prémer **Executa al robot**. **Bloc a bloc** espera que premis **Bloc següent** | **Pausa** per reprendre, **Atura el robot** o B per acabar |

**Envia al robot** i **En directe** són al costat dels blocs. Tria el mètode amb la fletxa d’**Envia**. Amb el cable, fes **Per USB → Connecta per USB → Envia per USB** per provar canvis temporals. Amb **Per Bluetooth**, tria la teva BBC micro:bit quan aparegui el selector. **Connecta** també permet triar la placa sense enviar cap ordre. Mentre vegis **Connectat**, la web reutilitza la connexió. Per canviar de placa, prem **Connectat → Desconnecta**.

**Robot real.** Feu les primeres proves amb un adult, les rodes aixecades i l’interruptor a mà. Si el robot no respon, talleu l’alimentació. Els servos poden quedar alimentats després de prémer B. La lectura del sonar només es fa quan el programa la demana. El simulador és orientatiu.

### Instal·la o actualitza el receptor des de BlaiBot

1. Desa una còpia del programa anterior si el vols recuperar. La instal·lació el substitueix. Apaga el Cutebot i connecta la **micro:bit V2** separada del robot amb un cable USB de dades.
2. Obre els ajustos **El meu robot** al costat de **Connecta** i tria **Actualitza el firmware**. En un navegador amb [WebUSB](https://makecode.microbit.org/device/usb/webusb), tria la placa. L’assistent comprova la versió de placa i el fitxer abans de demanar confirmació. Mantén la pestanya oberta i el cable connectat fins que acabi.
3. Si no hi ha WebUSB, usa **Descàrrega i còpia manual** i copia [BlaiBot.hex](https://github.com/borborborja/blaibot/releases/latest/download/BlaiBot.hex) a **MICROBIT**. Evita la unitat MAINTENANCE. Aquesta instal·lació actualitza l’aplicació receptora i conserva la [interfície USB DAPLink](https://tech.microbit.org/firmware/daplink-interface/).
4. Espera que deixi de parpellejar. Torna a muntar la placa amb el robot apagat, vincula-la si cal i segueix la [guia de primera prova](docs/taller.md#primera-installació-i-prova-amb-el-robot).

El receptor **v4.4** permet utilitzar la micro:bit sola o amb Cutebot Pro. Instal·lar el receptor sol deixa la placa sense blocs. Per instal·lar-los junts, fes servir **USB → Grava per USB**. La web encara admet el control per cable amb la v4.2 i l’execució bloc a bloc per Bluetooth amb la v4.1. La v4.0 permet executar el programa tot seguit. Si les funcions de dispositiu no estan disponibles en un fitxer local, obre el taller des de localhost o HTTPS.

### En directe, al ritme de l’infant

1. Obre **El radar de colors → En directe → Bloc a bloc**. Confirma les precaucions i prem **Connecta en pausa**. Deixa que l’infant llegeixi la pregunta del primer bloc.
2. Poseu un objecte davant del sonar. Abans de prémer **Bloc següent**, pregunteu «Quin color creus que s’encendrà?». El monitor mostra la distància que ha llegit el robot i destaca amb una línia discontínua el bloc que vindrà després.
3. Torna a prémer **Bloc següent** per provar la predicció. En acabar, toca un pas de l’historial per tornar a veure el bloc i l’explicació. Repetiu la prova amb l’objecte a l’altra banda del límit de 25 cm.

![El radar en pausa amb una placa simulada. El sonar ha llegit 45 cm i el bloc següent encendrà els fars verds](docs/directe.png)

**Continua** executa la resta del programa tot seguit. **Pausa** demana a la placa que pari les rodes i el so. Si encara falta una part de l’espera o de la nota, el monitor indica quant en queda. **Acaba el bloc** completa només el bloc interromput. Els efectes amb diverses ordres compten com un sol bloc. En una repetició, el monitor indica la volta actual. Les pauses confirmades no consumeixen temps actiu mentre es mantingui la connexió.

En directe, el robot aplica el moviment durant les esperes i les notes i para entre ordres temporitzades. Hi pot haver petites pauses. Per a moviments continus o lectures de velocitat mentre les rodes giren, utilitza el mode autònom. Consulta els [límits i el protocol](docs/directe.md).

## Web amb HTTPS

La [web pública](https://borborborja.github.io/blaibot/) s’actualitza amb el [flux de GitHub Pages](.github/workflows/pages.yml) a cada pujada a `main`. El procés construeix l’aplicació, valida les veus i el receptor, prova la vinculació, el comandament i la transferència de blocs amb maquinari simulat i publica només `dist/`. Pots obrir directament [la prova del cor](https://borborborja.github.io/blaibot/#cor), [el taller lliure](https://borborborja.github.io/blaibot/#taller) o [el comandament](https://borborborja.github.io/blaibot/#comandament).

## Docker

Pots executar la [imatge pública de BlaiBot](https://github.com/borborborja/blaibot/pkgs/container/blaibot) sense clonar el repositori ni iniciar sessió. Està disponible per a Linux AMD64 i ARM64.

```sh
docker run --rm --pull=always --publish 127.0.0.1:8080:80 ghcr.io/borborborja/blaibot:latest
```

Obre [localhost:8080](http://localhost:8080). Prem **Ctrl+C** per aturar el contenidor. Torna a executar l’ordre per descarregar la versió més recent. El navegador gestiona les connexions USB i Bluetooth.

### Publicació automàtica

Cada pujada a `main` activa [GitHub Actions](https://github.com/borborborja/blaibot/actions/workflows/docker.yml). El [flux de publicació](.github/workflows/docker.yml) construeix la imatge amb el [Dockerfile](Dockerfile) i la publica a GHCR amb l’etiqueta `sha-<SHA complet del commit>`. Utilitza el `GITHUB_TOKEN` temporal amb permisos de lectura del codi i escriptura de paquets.

El flux verifica les dues arquitectures, baixa la imatge pel seu identificador i l’arrenca al servidor de proves de GitHub. Comprova que Nginx serveixi la pàgina, el JavaScript, una narració, l’HTML autònom amb veu i el firmware del commit. Només actualitza `main` i `latest` si la prova passa i el commit continua al capdavant de `main`. Per recuperar una imatge exacta, utilitza la referència amb `@sha256` que apareix al resum de l’execució.

La publicació a GHCR deixa els contenidors que ja estan en marxa tal com estan. Les descàrregues de [GitHub Releases](https://github.com/borborborja/blaibot/releases) es publiquen per separat.

## Desenvolupament

Amb Node 24, npm i Python 3, des de l’arrel del repositori,

```sh
npm ci --ignore-scripts
npm start
```

Obre [localhost:8080](http://localhost:8080). Per generar únicament els fitxers estàtics i el paquet autònom `dist/BlaiBot.html`, executa `npm run build`.

### Com es genera cada fitxer

| Resultat | Com es genera |
| --- | --- |
| Receptor `web/BlaiBot.hex` | `sh firmware/build.sh` compila [main.ts](firmware/main.ts) per a micro:bit V2. El repositori ja inclou el HEX verificat |
| [Narracions en català](docs/veu.md) | El repositori inclou els MP3. La compilació verifica els guions i els àudios. Només cal Piper per modificar les narracions |
| Web i HTML autònom | `npm ci --ignore-scripts` i `npm run build` verifiquen el HEX i l’incorporen a la web |
| Imatge Docker local | `docker compose build` construeix la web amb Node i en copia el resultat a Nginx. Utilitza el HEX inclòs al repositori |
| Imatge Docker a GHCR | GitHub Actions utilitza el mateix Dockerfile a cada pujada a `main`. Inclou el HEX verificat del repositori |

Per construir i iniciar la web amb Docker en una sola ordre, executa `docker compose up --build`. Obre [127.0.0.1:8080](http://127.0.0.1:8080) i utilitza `docker compose down` per tancar-la. El port només s’exposa a la màquina local. Les connexions USB i Bluetooth les gestiona el navegador.

### Proves

```sh
npx playwright install chromium
npm test
```

També pots indicar un executable Chromium local amb la variable `CHROME`. Les proves creen un servidor temporal a 127.0.0.1, fan servir Playwright en ordinador i mòbil i executen el codi del receptor amb maquinari simulat. No necessiten una micro:bit. Per executar només les proves de l’intèrpret i el protocol, utilitza `ONLY_VM=1 node check.mjs`.

Per recompilar el receptor, executa `sh firmware/build.sh`. El procés comprova les sumes de cada registre Intel HEX. Si canvies el firmware, revisa el binari, actualitza la mida i el SHA-256 de [receiver.mjs](receiver.mjs) i torna a executar les proves. La web rebutja una imatge que no coincideixi amb aquests valors.

**Estat de la v4.9.1.** La capçalera ja no mostra el recompte de projectes. Cada projecte conserva els blocs i el pas on t’havies quedat. Les [proves dels exemples](examples.check.mjs) obren els 60 programes al taller, comproven els fitxers editables i les imatges HEX, simulen 150 situacions amb sensors i executen les branques de línia i palmades al receptor simulat. Amb `EXAMPLES_DIR` definit, la prova conserva les descàrregues editables en tres carpetes per nivell. Utilitza una carpeta buida.

Les proves del [taller](studio.check.mjs) cobreixen la creació tàctil amb la paleta, l’edició i la simulació de blocs propis, la conservació del zoom, la navegació entre blocs imbricats, la recuperació de programes i esborranys, les còpies entre navegadors, els blocs propis amb repeticions i sensors i la falta d’espai. Les [proves de connexió](cable.check.mjs) comproven la tria de cable o Bluetooth i els intermitents en directe i en HEX. El receptor v4.4 incorpora els programes llargs i el bloc «per sempre». Les proves cobreixen el gir i la vista del taller en 17 mides de pantalla, l’edició tàctil, les 500 ordres, l’aturada i el pas entre voltes. El receptor admet programes amb els sensors, els LED i el so de la micro:bit sense el Cutebot. La prova «Toca el logo» compara el fitxer descarregable amb els blocs compilats al taller. Les proves de l’USB comproven la imatge Intel HEX, la gravació amb confirmació, la transferència i l’aturada amb ports simulats. Les proves inclouen el comandament tàctil i amb teclat, les còpies entre navegadors, l’enviament directe, la pausa, les aturades i les dues famílies de protocol I²C amb dispositius simulats. També cobreixen els deu tutorials, els deu projectes i la veu amb i sense connexió. GitHub Actions prova l’arrencada de la imatge en AMD64 i verifica el manifest ARM64. [La prova de vinculació](pairing.check.mjs) fa servir Web Bluetooth amb un adaptador emulat a Chromium. Les proves físiques amb el Chromebook, l’iPad, Bluefy i el robot queden pendents. Vegeu la [llista de comprovació](docs/directe.md#primera-prova-física).

Projecte independent. [Fonts i atribucions](docs/taller.md#fonts-i-atribució) · [Llicències de tercers](web/NOTICE.txt).
