# Un bloc per a cada intermitent

[Obre l’exemple](https://borborborja.github.io/blaibot/#intermitents) · [Taller lliure](https://borborborja.github.io/blaibot/#taller) · [Guia del cable USB](usb.md)

**Quin far s’encendrà primer?** Mira els dos blocs roses i el nombre del bloc taronja. Abans de prémer **Prova**, intenta endevinar quants flaixos veuràs en total. Pots escoltar l’explicació amb **Escolta**. Només cal el simulador.

![Els dos intermitents dins de «repeteix 3 vegades» i la pista de proves](intermitents.png)

## Investiga i fes un canvi

1. Prem **Prova**. El triangle del robot assenyala cap a la dreta de la pantalla. Pensa que vas assegut al robot. Quin far et queda a la dreta?
2. Toca **Intermitent dret**. A dins hi ha quatre peces. El far s’encén de color groc, espera 0,3 segons, s’apaga i espera 0,3 segons més. **Què passaria sense la primera espera?**
3. Prem **Desa als meus blocs** i confirma el nom. Fes el mateix amb **Intermitent esquerre**. Ja els pots utilitzar en altres programes.
4. Toca el **3** de «repeteix» i canvia’l per **2**. Torna a provar. Ara veuràs dos flaixos a cada costat, quatre en total. Hi ha dues esperes per flaix. Quant dura tota la seqüència?
5. Prem **Desa**, posa-hi «Els meus intermitents» i confirma. En obrir un exemple des d’un enllaç treballes en una còpia temporal. Si tornes a **Taller lliure**, trobaràs l’esborrany que tenies abans. Obre **Programes** per recuperar la versió que acabes de desar.

## Crea el teu propi bloc

Al **Taller lliure**, pots fer servir les peces d’un programa que ja tens escrit. Per practicar, obre **Programes → Nou programa** i afegeix **Els meus blocs → Intermitent dret → Afegeix**. Toca el bloc rosa i prem **Desagrupa al taller**. Canvia les dues esperes a 0,5 segons.

1. Obre **Els meus blocs → Crea un bloc** i dona-li el nom «Flaix lent».
2. Al principi hi ha totes les peces seleccionades. Si només en vols una part, toca la primera i l’última. Per triar una sola peça, toca-la una vegada. Si tens una repetició o una condició, pots triar la fila de peces de dins al desplegable.
3. Deixa marcada **Agrupa-les també al taller** per substituir aquestes peces per un bloc rosa. Si desmarques l’opció, el programa queda tal com era i el bloc nou queda disponible a la llista.
4. Prem **Crea el bloc**. Prova’l i compara’l amb l’original. **Desfés** recupera les peces anteriors al taller i conserva el bloc que acabes de desar.

![Tria d’un grup de quatre peces per crear el bloc «Flaix lent»](crea-bloc.png)

**Per reutilitzar-lo**, toca **Els meus blocs → Afegeix** o arrossega’l des de **Blocs → Meus** fins al lloc que vulguis. Amb **Afegeix** va al final de la pila. Si acaba en «per sempre», va al final de la repetició.

**Per fer canvis**, toca el bloc rosa, desagrupa’l i edita les peces. Torna a crear-lo amb el mateix nom i confirma **Actualitza**. Els programes que ja l’utilitzaven conserven la seva versió. També pots triar un nom diferent per mantenir les dues variants a la paleta. Al menú **…** pots canviar el nom, duplicar, descarregar o esborrar un bloc.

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
- A l’altre navegador, obre **Taller lliure → Programes → Obre un fitxer**. Prem **Desa** per conservar-lo amb un nom. Per tenir un bloc a la paleta, toca’l i tria **Desa als meus blocs**. Obrir un fitxer no inicia l’execució ni l’envia al robot.

Els programes i els blocs es guarden al navegador d’aquest dispositiu i d’aquesta adreça web. Si canvies de navegador, d’adreça o d’aparell, si esborres les dades del lloc o si fas servir una finestra privada, pots deixar de veure’ls. **Descarrega una còpia dels programes importants** abans de fer canvis. Si comparteixes un fitxer o un enllaç, qui el rebi podrà veure els noms dels blocs que conté.

![Biblioteca del taller amb programes desats i opcions per gestionar-los](programes.png)

## Tria com enviar-lo

Prem la **fletxa al costat d’Envia**. Amb **Recorda la tria**, el botó mostra **USB** o **Bluetooth** per als enviaments següents en aquest navegador. Desmarca la casella si vols escollir cada vegada. Sempre pots tornar a la fletxa. Atura el robot abans de canviar de connexió.

![Tria entre USB i Bluetooth amb la casella «Recorda la tria»](connexio-envia.png)

- **Per USB** obre les opcions del cable. Amb el receptor connectat, **Envia per USB** canvia el programa fins que es reiniciï la placa. Amb **Grava per USB** o **Descarrega el .hex** i còpia a **MICROBIT**, el programa queda gravat i substitueix l’anterior. Segueix la [guia USB](usb.md) per preparar la placa.
- **Per Bluetooth** permet triar la placa o aprofita la que tens connectada. Els blocs que envies són temporals. Cal un navegador compatible. Consulta les guies de [vinculació](connexio.md) i [l’iPad](ipad.md).

Per tornar a editar el programa al taller, conserva el **.blaibot**. El **.hex** serveix per gravar la placa. Amb el robot real, feu la primera prova amb un adult, les rodes a l’aire i l’interruptor a mà.
