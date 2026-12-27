# Veu i accés sense connexió

[Guia per a famílies](aprendre.md) · [Torna a la portada](../README.md)

## Per a qui fa servir BlaiBot

Prem **Escolta** per sentir la instrucció, la pista o l’explicació que tens oberta. Pots pausar, continuar i tornar al principi de la gravació. El botó del costat obre **Opcions de veu**. Hi ha tres velocitats i una casella per llegir els passos automàticament durant la sessió. El so és opcional. Sempre pots completar les activitats llegint el text.

El fitxer **BlaiBot.html** inclou les gravacions. La versió web demana només els àudios seleccionats al mateix servidor que serveix la pàgina. No es demana permís de micròfon ni es necessita cap veu instal·lada. Als exercicis de so, el sensor és simulat.

Si no sents res, revisa el volum i torna a prémer **Escolta**. En alguns navegadors la reproducció automàtica necessita una primera acció de l’usuari. Si la gravació falla, el guió continua visible.

## Per a qui modifica els guions

Els textos provenen de [lessons.mjs](../lessons.mjs), [tutorials.mjs](../tutorials.mjs), [examples.mjs](../examples.mjs) i [narration.mjs](../narration.mjs). [voice.mjs](../voice.mjs) gestiona la reproducció. Cada fitxer MP3 del [catàleg](../web/voice) té una entrada a [index.json](../web/voice/index.json) amb les empremtes del text, la lectura normalitzada i l’àudio.

La compilació normal i la imatge de Docker només necessiten els fitxers del repositori. En executar `npm run build`, [offline.mjs](../offline.mjs) comprova que no faltin àudios, que no en sobrin, que el text coincideixi amb el guió enregistrat i que els MP3 no s’hagin alterat. Tot seguit els incrusta a l’HTML autònom.

### Regenera els àudios quan canvia el text

Necessites Node, Python, FFmpeg amb `libmp3lame` i una còpia del [model UPC Ona](https://huggingface.co/rhasspy/piper-voices/tree/6f75de497640247e030d7607ac2a5fe335b6f8e9/ca/ca_ES/upc_ona/medium). Aquest exemple per a Linux o macOS fa servir un directori temporal fora del repositori.

```sh
veu=$(mktemp -d)
python3 -m venv "$veu/env"
"$veu/env/bin/python" -m pip install piper-tts==1.9.2
base=https://huggingface.co/rhasspy/piper-voices/resolve/6f75de497640247e030d7607ac2a5fe335b6f8e9/ca/ca_ES/upc_ona/medium
model=ca_ES-upc_ona-medium.onnx
curl --fail --location "$base/$model" --output "$veu/$model"
curl --fail --location "$base/$model.json" --output "$veu/$model.json"
"$veu/env/bin/python" tools/voice.py "$veu/$model"
npm run build
npm test
```

[tools/voice.py](../tools/voice.py) verifica les empremtes del model i la configuració abans de generar res. Converteix nombres, percentatges, distàncies i altres símbols en expressions llegibles. Només regenera els àudios que falten o han canviat. Per revisar canvis de timbre o ritme a tota la col·lecció, es pot afegir `--force`. La síntesi pot produir mostres diferents en dues execucions. Escolta els fitxers modificats i inclou-los al mateix commit que el guió i l’índex.

## Crèdits

Veu sintètica en català UPC Ona, a partir del [corpus FestCat de la Universitat Politècnica de Catalunya](https://collectivat.cat/asr#upc-festcat-tts-corpora). S’ha utilitzat Piper amb el [model ca_ES-upc_ona-medium i la seva fitxa](https://huggingface.co/rhasspy/piper-voices/blob/6f75de497640247e030d7607ac2a5fe335b6f8e9/ca/ca_ES/upc_ona/medium/MODEL_CARD). Els MP3 de BlaiBot incorporen textos propis, ajustos de pronunciació i ritme, pauses i canvis de volum. Es distribueixen sota [CC BY-SA 3.0 ES](https://creativecommons.org/licenses/by-sa/3.0/es/). El model i les eines de síntesi no es distribueixen amb l’aplicació. Vegeu [NOTICE.txt](../web/NOTICE.txt).
