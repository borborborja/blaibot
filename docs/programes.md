# Un bloc per a cada intermitent

[Obre l’exemple](https://borborborja.github.io/blaibot/?v=4.8.0#intermitents) · [Taller lliure](https://borborborja.github.io/blaibot/?v=4.8.0#taller) · [Guia del cable USB](usb.md)

**Quin far s’encendrà primer?** Mira els dos blocs roses i el nombre del bloc taronja. Abans de prémer **Prova**, intenta endevinar quants flaixos veuràs en total. Pots escoltar l’explicació amb **Escolta**. Només cal el simulador.

![Els dos intermitents dins de «repeteix 3 vegades» i la pista de proves](intermitents.png)

## Fes que el far dret brilli més estona

1. Prem **Prova**. El triangle del robot apunta cap a la dreta de la pantalla. Imagina que hi vas assegut. Quin far et queda a la dreta?
2. Toca el bloc rosa **Intermitent dret**. Al mateix taller veuràs un inici rosa i quatre peces. El far s’encén de color groc, espera 0,3 segons, s’apaga i espera 0,3 segons més. **Quina espera allargaries perquè el llum durés més?**
3. Toca el primer **0,3** i canvia’l per **0,8**. Prem **Prova**. Ara el simulador fa un sol flaix i ressalta la peça que està executant. Què passa si canvies la segona espera en lloc de la primera?
4. Prem **Aplica** i torna a prémer **Prova**. Compara el far dret i l’esquerre. El canvi s’ha aplicat a les tres voltes. El programa ha passat de 3,6 a 5,1 segons. Pots explicar d’on surten els 1,5 segons de més?
5. Prem **Desa**, posa-hi «Els meus intermitents» i confirma. L’exemple de l’enllaç és temporal. En tornar al **Taller lliure** recuperaràs el teu esborrany. A **Programes** podràs obrir la versió que acabes de desar.

![L’intermitent dret al taller amb la primera espera de 0,8 segons ressaltada i el far encès](crea-bloc.png)

**Aplica** canvia aquesta còpia del bloc. **Desa a Meus** també el deixa a la paleta per a altres programes. Pots escriure un altre nom, com ara «Flaix llarg», per tenir dues versions. **Desfés** serveix tant per corregir una peça dins del bloc com per desfer l’últim canvi al programa.

## Crea un bloc amb la paleta

1. Obre **Blocs → Meus → Crea un bloc**. També hi arribes des d’**Els meus blocs**, a dalt del taller.
2. Escriu «Senyal vermell» al camp rosa. També pots tocar la peça **defineix** per editar el nom.
3. A **Llums**, arrossega **fars vermell** sota l’inici rosa. A **Control**, agafa **espera 1 s** i encaixa’l a sota. Afegeix una altra peça **fars** i tria **apagat**.
4. Prem **Prova**. Quan s’apaguen els fars? Canvia el nombre i torna-ho a provar.
5. Prem **Desa el bloc**. Si deixes marcada **Afegeix al programa**, el bloc s’encaixarà al final de la pila. Si la desmarques, quedarà a **Meus** per a quan el necessitis.

## Agrupa peces que ja tens

Per practicar, obre un programa nou, ves a **Els meus blocs** i prem **Afegeix** al costat d’**Intermitent dret**. Toca el bloc rosa i prem **Desagrupa** per veure les quatre peces al programa.

1. Prem **Els meus blocs → Agrupa peces** o **Blocs → Meus → Agrupa peces**.
2. Toca la primera i l’última peça **al programa**. El contorn rosa mostra què entrarà al bloc. Pots tocar una sola peça, triar-ne unes quantes dins d’una repetició o tocar **Tria-les totes** per agafar tota la pila.
3. Prem **Crea el bloc**, posa-hi un nom i modifica les peces al taller. Prova’l abans de desar-lo.
4. Amb **Agrupa al programa** marcat, **Desa el bloc** substituirà les peces que has triat per un bloc rosa. **Desfés** recuperarà les peces al programa i conservarà el bloc a **Meus**.

![Les quatre peces de l’intermitent seleccionades directament al taller](agrupa-peces.png)

## Torna a fer servir un bloc

- **Els meus blocs → Afegeix** el posa al final del programa. Si acaba en «per sempre», va al final de la repetició. També el pots arrossegar des de **Blocs → Meus** fins al lloc que vulguis.
- Toca el nom d’un bloc a **Els meus blocs** per editar la versió de la paleta. Les còpies que ja has posat en altres programes conserven les seves peces. El menú **…** permet canviar el nom, duplicar, descarregar o esborrar un bloc.
- Si hi ha un altre bloc rosa a dins, toca’l per veure com funciona. **Aplica** et torna al bloc anterior. La fletxa de tornada et deixa sortir sense aplicar els canvis.

## Una vegada, unes quantes o per sempre?

| Què vols fer? | Com ho muntes |
| --- | --- |
| Un flaix i tot seguit un so | **Intermitent dret** i, a sota, una nota |
| Tres flaixos i després un so | Dins de **repeteix 3 vegades**, posa l’intermitent. Deixa la nota a sota, fora del bloc taronja |
| Alternar els fars fins que paris | A **Mitjà → Control**, posa **per sempre** al final. Encaixa-hi els dos intermitents, un sota l’altre |

Cada bloc rosa executa el seu contingut **una vegada** i continua amb el següent. Si «per sempre» quedés amagat a dins, no arribaríem mai a la peça de sota. Per això es pot agrupar el contingut del bucle i el bucle queda a fora. Atura la simulació amb el quadrat vermell o prem **B** a la placa.

El comptador suma les ordres que rep la micro:bit, incloses les que hi ha dins dels blocs propis. A l’exemple inicial, 2 intermitents × 4 ordres × 3 voltes = **24 ordres**. El receptor v4.4 admet fins a 500 ordres i 120 segons d’esperes i notes. En **[directe](directe.md)** pots avançar pas a pas i veure el nom del bloc i la peça que està fent. Els fars físics requereixen el Cutebot Pro.

## Conserva el que has fet

- **Desa** guarda el programa amb el nom que escriguis. El punt groc indica canvis pendents. **Actualitza** posa la versió nova al lloc de l’antiga. **Desa una còpia** et deixa provar una idea i conservar l’original.
- **Programes** mostra les teves còpies, amb nivell i data. Toca’n una per obrir-la. Recuperaràs també els valors de les barres dels sensors i de la línia simulada. També pots conservar un esborrany amb peces soltes. El menú **…** permet canviar el nom, duplicar, descarregar o esborrar una còpia.
- **Desa → Descarrega un fitxer editable** crea un fitxer **.blaibot** amb el programa, el nivell i els blocs propis que utilitza. Encaixa les peces i revisa el comptador abans de descarregar-lo. Per emportar-te un sol bloc, fes **Els meus blocs → … → Descarrega**.
- A l’altre navegador, obre **Taller lliure → Programes → Obre un fitxer**. Prem **Desa** per conservar-lo amb un nom. Per tenir un bloc a la paleta, toca’l i tria **Desa a Meus**. Obrir un fitxer no inicia l’execució ni l’envia al robot.

Els programes i els blocs es guarden al navegador d’aquest dispositiu i d’aquesta adreça web. Si canvies de navegador, d’adreça o d’aparell, si esborres les dades del lloc o si fas servir una finestra privada, pots deixar de veure’ls. **Descarrega una còpia dels programes importants** abans de fer canvis. Si comparteixes un fitxer o un enllaç, qui el rebi podrà veure els noms dels blocs que conté.

![Biblioteca del taller amb programes desats i opcions per gestionar-los](programes.png)

## Tria com enviar-lo

Prem la **fletxa al costat d’Envia**. Amb **Recorda la tria**, el botó mostra **USB** o **Bluetooth** per als enviaments següents en aquest navegador. Desmarca la casella si vols escollir cada vegada. Sempre pots tornar a la fletxa. Atura el robot abans de canviar de connexió.

![Tria entre USB i Bluetooth amb la casella «Recorda la tria»](connexio-envia.png)

- **Per USB** obre les opcions del cable. Amb el receptor connectat, **Envia per USB** canvia el programa fins que es reiniciï la placa. Amb **Grava per USB** o **Descarrega el .hex** i còpia a **MICROBIT**, el programa queda gravat i substitueix l’anterior. Segueix la [guia USB](usb.md) per preparar la placa.
- **Per Bluetooth** permet triar la placa o aprofita la que tens connectada. Els blocs que envies són temporals. Cal un navegador compatible. Consulta les guies de [vinculació](connexio.md) i [l’iPad](ipad.md).

Per tornar a editar el programa al taller, conserva el **.blaibot**. El **.hex** serveix per gravar la placa. Amb el robot real, feu la primera prova amb un adult, les rodes a l’aire i l’interruptor a mà.
