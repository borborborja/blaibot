"""Render the Catalan script catalogue with a local copy of Piper's UPC Ona voice."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import wave

import onnxruntime as ort
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'web' / 'voice'
INDEX = OUT / 'index.json'
MODEL = 'd210b23fe4752d116136c34c47fe4777ddb78d79dd5076a50a483034d5df0e1d'
CONFIG = 'b3c310d1a0dacf092ffdf3f2fd7b797ce18d33ebe70e34cf9033a91c9053741d'
NUMBERS = 'zero u dos tres quatre cinc sis set vuit nou deu onze dotze tretze catorze quinze setze disset divuit dinou'.split()
TENS = '_ _ vint trenta quaranta cinquanta seixanta setanta vuitanta noranta'.split()


def number(n):
    if n < 20:
        return NUMBERS[n]
    if n == 100:
        return 'cent'
    tens, units = divmod(n, 10)
    return TENS[tens] + (('-i-' if tens == 2 else '-') + NUMBERS[units] if units else '')


def spoken(s):
    s = s.replace('’', "'").replace('«', '').replace('»', '').replace('…', '.')
    s = s.replace('BlaiBot', 'Blai Bot').replace('micro:bit', 'micro bit')
    s = s.replace('Bluetooth', 'blutúz')
    s = s.replace('prem A per començar', 'prem, A, per començar')
    s = s.replace("d'1 segon", "d'un segon").replace('0,3 s', 'tres dècimes de segon')
    s = re.sub(r'\b1 s(?:egon)?\b', 'un segon', s)
    s = re.sub(r'(\d+) s\b', r'\1 segons', s).replace(' cm', ' centímetres')
    s = s.replace('signe ≥ del bloc', 'signe del bloc de so')
    s = s.replace('%', 'per cent').replace('≥', 'més gran o igual').replace('<', 'més petit')
    s = re.sub(r'\bx\b', 'ics', s)
    s = re.sub(r'\by\b', 'i grega', s)
    s = re.sub(r'\d+', lambda match: number(int(match.group())), s)
    return re.sub(r'([?.!])\.', r'\1', s.replace('botó A ', 'botó, A, ').replace('botó B ', 'botó, be, '))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def render(voice, text):
    config = SynthesisConfig(length_scale=1.13, noise_scale=.5, noise_w_scale=.333,
                             sentence_silence=.28, volume=.84)
    audio = io.BytesIO()
    with wave.open(audio, 'wb') as wav:
        voice.synthesize_wav(text, wav, syn_config=config)
    return subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', 'pipe:0', '-map_metadata', '-1',
                           '-af', 'adelay=95,apad=pad_dur=0.15', '-c:a', 'libmp3lame',
                           '-b:a', '48k', '-f', 'mp3', 'pipe:1'], check=True,
                          input=audio.getvalue(), stdout=subprocess.PIPE).stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path, help='ca_ES-upc_ona-medium.onnx with adjacent .onnx.json')
    parser.add_argument('--force', action='store_true', help='Regenerate even if the script matches')
    args = parser.parse_args()
    config_file = Path(str(args.model) + '.json')
    if digest(args.model.read_bytes()) != MODEL or digest(config_file.read_bytes()) != CONFIG:
        raise SystemExit('Model or config differs from the documented UPC Ona revision.')
    scripts = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
        "import {scripts} from './narration.mjs'; process.stdout.write(JSON.stringify(scripts))"], cwd=ROOT))
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 3
    voice = PiperVoice(session=ort.InferenceSession(str(args.model), sess_options=opts,
                       providers=['CPUExecutionProvider']),
                       config=PiperConfig.from_dict(json.loads(config_file.read_text())))
    OUT.mkdir(exist_ok=True, parents=True)
    old = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    new = {}
    for key, script in sorted(scripts.items()):
        if not re.fullmatch('[a-z0-9-]+', key):
            raise ValueError(key)
        path = OUT / (key + '.mp3')
        line = spoken(script)
        hashes = {'text': digest(script.encode()), 'spoken': digest(line.encode())}
        cached = old.get(key, {})
        if (args.force or not path.exists() or any(cached.get(k) != h for k, h in hashes.items())
                or cached.get('mp3') != digest(path.read_bytes())):
            print(key, line, flush=True)
            data = render(voice, line)
            if len(data) < 4000:
                raise ValueError(key)
            path.write_bytes(data)
        new[key] = {**hashes, 'mp3': digest(path.read_bytes())}
    for deleted in old.keys() - new.keys():
        if re.fullmatch('[a-z0-9-]+', deleted):
            (OUT / (deleted + '.mp3')).unlink(missing_ok=True)
    INDEX.write_text(json.dumps(new, ensure_ascii=False, indent=2) + '\n')
    print(len(new), 'clips')


if __name__ == '__main__':
    main()
