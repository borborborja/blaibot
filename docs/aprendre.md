# Aprendre amb en BlaiBot

[Obre les descàrregues](https://github.com/borborborja/blaibot/releases/latest) · [Torna a la portada](../README.md) · [Guia del robot](taller.md)

## Dos tipus de tutorial

A **Pas a pas**, cada activitat presenta una idea nova i acompanya l’infant durant cinc fases. A **[Exemples explicats](https://borborborja.github.io/blaibot/?v=4.9.0#tutorials/exemples)**, comenceu per un programa complet que desperti curiositat. Trieu una situació i intenteu predir la resposta abans de prémer **Prova**.

Proveu [dues palmades](https://borborborja.github.io/blaibot/?v=4.9.0#tutorial/exemple/palmades). Atureu-vos quan els fars es tornin blaus. Si el robot ja hagués avançat, com podria saber que volíem recular? Compareu una segona palmada a temps amb dues de molt seguides. Canvieu només l’espera blava al taller i torneu a provar. La [guia dels 60 exemples](exemples.md) inclou més preguntes per investigar amb els sensors.

## Per començar amb un infant

Descarrega **BlaiBot.html**, obre’l al navegador i tria **Tutorials → Comença aquí**. Si encara li costa llegir, prem **Escolta**. A la dreta de l’altaveu hi ha les **Opcions de veu**. Proveu **A poc a poc** i marqueu **Llegeix cada pas en veu alta** si voleu sentir les explicacions a mesura que avanceu.

Deixeu que l’infant porti el ratolí. L’adult pot començar dient «Jo faré de robot. Què em toca fer ara?». No cal connectar cap placa.

![Biblioteca dels tutorials amb veu i filtres per nivell](tutorials.png)

## Una primera conversa

Al tutorial **Per què avança quan espera?**, mireu els blocs de dalt a baix. Cada peça es pot tocar per descobrir què fa. Deixeu uns segons perquè l’infant contesti abans d’obrir la pista.

| Pas | Què podeu fer | Què podeu preguntar |
| --- | --- | --- |
| 1. Prediu | Trieu una de les dues idees. Qualsevol predicció permet continuar. | «Quan arribem al bloc taronja, les rodes giraran o pararan?» |
| 2. Prova | Premeu **Bloc següent** per preparar el moviment. Torneu-hi per executar l’espera. | «Quan ha començat a canviar de lloc? Quin bloc estava ressaltat?» |
| 3. Investiga | Toqueu **Què ha fet?** i resseguiu els passos amb **Anterior** i **Següent**. | «Assenyala’m l’ordre que fa parar les rodes.» |
| 4. Canvia | Proveu primer dos segons i després mig segon. Mantingueu igual la velocitat. | «Quina cosa ha canviat? Quina ha quedat igual?» |
| 5. Crea | Trieu un senyal d’arribada, proveu-lo i expliqueu a algú com funciona. | «Podries ensenyar un cor abans d’arribar? On posaries el bloc?» |

La guia adapta els cinc passos del mètode [PRIMM, de Sue Sentance i l’equip de recerca en educació informàtica](https://computingeducationresearch.org/projects/primm/). Comencem llegint un programa que ja funciona. A l’última fase, l’infant combina les seves decisions i pot passar al taller per crear un programa propi.

## Què ha fet el robot?

**Prova** executa tot l’exemple al simulador. **Bloc següent** fa una sola acció i espera que l’infant decideixi quan seguir. El botó **Continua** fa la resta del programa. Les pauses per pensar no mouen el robot. El quadrat vermell acaba la simulació.

A la imatge, la pista simula un obstacle a 10 cm i el bloc pregunta si és a menys de 25 cm. Abans d’avançar, pregunteu «Què farà amb el verd?».

![El sonar ressaltat després d’un sol pas al simulador](pas.png)

**Què ha fet?** permet repassar el camí que s’ha executat. En una repetició, busqueu la volta actual. En una decisió, comprovareu quin camí ha quedat fora. Per consultar una peça que el programa s’ha saltat, toqueu-la directament al dibuix dels blocs.

![El resum del pas mostra la resposta del sensor i l’explicació del bloc](blocs.png)

## Un repte per a cada tutorial

| Tutorial | Projecte relacionat | Una prova per fer en parella |
| --- | --- | --- |
| Per què avança quan espera? | El primer viatge | Una persona compta els segons. L’altra assenyala on pararà. |
| Quin dibuix es queda? | Un somriure | Una persona descriu dues imatges sense mirar la pantalla i l’altra les posa en ordre. |
| El xiulet despistat | El semàfor | Descobriu per què la nota sona abans d’hora. Canvieu-ne la posició fins que coincideixi amb el verd. |
| Quants girs farà? | El ball del robot | Feu de robot amb els braços. Compteu els girs de cada parella i després les voltes. |
| A prop o lluny? | El radar de colors | Proveu 25 cm justos. Discutiu si ser igual compta com ser més petit. |
| Em sents? | Una palmada | Compareu el so simulat al 49, 50 i 51 %. Què afegeix la ratlleta del signe ≥? |
| Quin ull mira la pista? | La pista de línia | Un infant tria on és la línia i l’altre indica quin sensor cal llegir. |
| El mapa dels puntets | Píxels a la carta | Dibuixeu una quadrícula de cinc per cinc. Dicteu les coordenades d’un punt començant per zero. |
| El món al revés | El far de nit | Una persona respon sí o no com el sensor. L’altra representa el bloc «no» i capgira la resposta. |
| L’obstacle sorpresa | Missió de rescat | Proveu el mateix programa a 24 cm i a 26 cm. Compteu quantes vegades llegeix el sonar. |

**En parella**, canvieu de paper després de cada prova. Qui tenia el ratolí ara explica les ordres i qui les explicava fa el canvi. Si el resultat us sorprèn, busqueu junts el primer bloc on ha passat alguna cosa inesperada. Canvieu només aquell detall i torneu a provar.

**Per saber si ho ha entès**, demaneu a l’infant una predicció nova, una explicació amb «perquè» i una manera de comprovar-la. Encertar una opció a la primera és secundari. Una frase com «Si canvio el temps, arribarà més lluny perquè les rodes giraran més estona» ja proposa una prova possible.

## El cor que no s’acaba

Obriu [Cor sense fi](https://borborborja.github.io/blaibot/#batec) al simulador. Abans de prémer **A**, resseguiu els blocs amb el dit. Quan el dit arribi al fons del bloc taronja, on tornarà? Feu dues voltes i premeu **B**.

Proveu de canviar només la segona espera a 2 segons. El cor estarà més estona encès o apagat? Intercanvieu els dos temps i compareu els batecs. Una volta dura el mateix en tots dos casos. Què és diferent?

Per acabar, proveu de substituir **per sempre** per **repeteix 3 vegades**. Pregunteu quin dels dos programes necessita que algú l’aturi i com ho podeu demostrar.

## Un bloc per a cada intermitent

[Obriu els dos intermitents](https://borborborja.github.io/blaibot/#intermitents). Pregunteu «Què vol dir Intermitent dret?» abans de tocar el bloc rosa. A dins hi trobareu dues accions i dues esperes. Proveu de fer el primer flaix més llarg. Quina de les dues esperes cal canviar?

Canvieu la primera espera a **0,8** i premeu **Prova** dins del bloc. Quants flaixos veieu? Poseu-li el nom «Flaix llarg» i feu **Desa a Meus**. Torneu a prémer **Prova** al programa. Per què s’encén tres vegades ara? Feu un altre programa que alterni un flaix llarg i dos de curts i deseu-lo amb un nom. Demà, demaneu a l’infant que el torni a obrir des de **Programes** i que expliqui què ha canviat. [Guia amb els passos i les captures](programes.md).

## Del tutorial a la creació lliure

- Cada **tutorial** conserva el pas i les tries al navegador. Es pot amagar la guia per veure millor els blocs. **Torna a practicar** reinicia l’experiment i conserva la marca de tutorial complet.
- Cada **projecte** té els seus propis blocs. **Una pista** mostra una explicació i ressalta el control que pot ajudar. **Tutorial** obre la pràctica del mateix tema. L’estrella s’aconsegueix en resoldre el projecte.
- **Copia al taller lliure** trasllada la creació i prepara els sensors simulats per repetir la prova. Si ja hi ha un programa desat, l’aplicació demana confirmació. Podeu cancel·lar sense perdre’l.
- A **Taller lliure → Guia**, dotze targetes assenyalen controls de la pantalla. Utilitzeu **Anterior**, **Següent** o les fletxes del teclat. Podeu sortir en qualsevol moment amb la creu o amb Esc.

![La guia del taller assenyala el nombre que canvia la durada de l’espera](guia.png)

La veu és sintètica en català. La lectura automàtica és opcional i es desactiva en recarregar la pàgina. No es grava la veu de l’infant. [Com es preparen les narracions](veu.md).

Els tutorials són simulacions. Per fer proves amb un robot físic cal una persona adulta. Reviseu la [guia del robot](taller.md) i el [mode en directe](directe.md). El sonar d’aquests exemples només es llegeix quan s’executa el seu bloc.

## Què hem après del codi de Scratch?

Hem estudiat el repositori obert [Scratch Editor](https://github.com/scratchfoundation/scratch-editor) a la revisió `6718ff9` i hem aplicat tres idees al disseny de BlaiBot.

- La [biblioteca de tutorials](https://github.com/scratchfoundation/scratch-editor/blob/6718ff91e9031d03f08ba352209cb428cffe4f91/packages/scratch-gui/src/containers/tips-library.jsx) associa activitats i exemples inicials. A BlaiBot, cada activitat obre una mostra del mateix tema que el projecte i es pot filtrar per nivell.
- L’[estat de les targetes](https://github.com/scratchfoundation/scratch-editor/blob/6718ff91e9031d03f08ba352209cb428cffe4f91/packages/scratch-gui/src/reducers/cards.js) distingeix la guia activa, el pas i si està desplegada. Aquí separem aquest progrés dels blocs desats al taller.
- Els [controls de la targeta](https://github.com/scratchfoundation/scratch-editor/blob/6718ff91e9031d03f08ba352209cb428cffe4f91/packages/scratch-gui/src/components/cards/cards.jsx) permeten navegar pels passos i tornar a la biblioteca. A BlaiBot s’hi afegeixen la veu, l’execució bloc a bloc i la revisió del camí seguit.

Els guions, exemples i preguntes són propis de BlaiBot. Es fan servir els [blocs de Scratch](https://github.com/scratchfoundation/scratch-blocks) amb missatges propis en català. BlaiBot és un projecte independent.
