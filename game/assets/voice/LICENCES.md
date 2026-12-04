# What the live voice carries, and under what terms

Spoken 7.283 (built as 7.279 and after). Everything here is used as its makers licensed it; no voice here is cloned
from a person, and the reference clips measured while building it are not carried.

| File | What it is | From | Licence |
|---|---|---|---|
| `plan.onnx`, `curves.onnx`, `decode.onnx`, `kokoro.json` | Kokoro-82M, split into its three graphs (the decoder quantised to 8 bits, the other two to half floats) | hexgrad/Kokoro-82M | Apache-2.0 |
| `voices.bin`, `voices.json` | Kokoro's eight American men's voice packs (`am_*`) and its four British men's (`bm_*`), as half floats | hexgrad/Kokoro-82M (revision f3ff357) | Apache-2.0 |
| `voices.bin` (`dima`), `ru/plan.onnx`, `ru/curves.onnx`, `ru/decode.onnx` | kokoro-ru: Kokoro-82M fine-tuned on 29 h of Russian, its one man's pack (`dima`) and the model split into the same three graphs, for the men whose first tongue is Russian or Ukrainian | zaakirio/kokoro-ru (revision d649c57) | OpenRAIL (the fine-tuned weights; its use terms apply), on Kokoro-82M's Apache-2.0 |
| `lexicon.json` | misaki's American dictionaries (gold and silver) and the game's own words | hexgrad/misaki | Apache-2.0 |
| `lexicon-gb.json` | misaki's British dictionaries (gold and silver), for the men whose English was taught British (`voice-tongue.js`); made by `tools/voice/lexicon-gb.py` | hexgrad/misaki | Apache-2.0 |
| `g2pnet.onnx`, `g2pnet.json` | A letters-to-phonemes network trained here on misaki's two American dictionaries, for words no list has | made for Cinderline from misaki's data | Apache-2.0 (its data's terms) |
| `../../vendor/onnxruntime-web/*` | ONNX Runtime Web 1.31.1, the WebAssembly and WebGPU runtime the graphs run on | microsoft/onnxruntime | MIT (`vendor/onnxruntime-web/LICENSE`) |

No espeak-ng (GPL) is carried: a word no dictionary has is read by the letter network, and spelt only where that cannot run.
Russian and Ukrainian lines are read by the game's own rules from their letters (`voice-tongue.js`: stress marked in the
phrasebook, vowel reduction, soft consonants, voicing) into Kokoro's own symbols, which kokoro-ru's man was trained to
say in Russian; a man of another tongue says them with the sounds Kokoro learnt from its other languages.

The tools that made these files are in `tools/voice/` (not shipped).
