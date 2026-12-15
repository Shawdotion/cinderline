# What the live voice carries, and under what terms

Spoken 7.283 (built as 7.279 and after). Everything here is used as its makers licensed it; no voice here is cloned
from a person, and the reference clips measured while building it are not carried.

| File | What it is | From | Licence |
|---|---|---|---|
| `plan.onnx`, `curves.onnx`, `decode.onnx`, `kokoro.json` | Kokoro-82M, split into its three graphs (the decoder quantised to 8 bits, the other two to half floats) | hexgrad/Kokoro-82M | Apache-2.0 |
| `voices.bin`, `voices.json` | Kokoro's eight American men's voice packs (`am_*`), its four British men's (`bm_*`) and (Among their own 7.322) its Spanish, Italian and Portuguese men's (`em_alex`, `im_nicola`, `pm_alex`), as half floats | hexgrad/Kokoro-82M (revision f3ff357) | Apache-2.0 |
| `voices.bin` (`dima`), `ru/plan.onnx`, `ru/curves.onnx`, `ru/decode.onnx` | kokoro-ru: Kokoro-82M fine-tuned on 29 h of Russian, its one man's pack (`dima`) and the model split into the same three graphs, for the men whose first tongue is Russian or Ukrainian | zaakirio/kokoro-ru (revision d649c57) | OpenRAIL (the fine-tuned weights; its use terms apply), on Kokoro-82M's Apache-2.0 |
| `voices.bin` (`thorsten`), `de/plan.onnx`, `de/curves.onnx`, `de/decode.onnx` | Thorsten-Voice/Kokoro: Kokoro-82M's network trained in German on the Thorsten-Voice recordings, its one man's pack (`thorsten`) and its weights carried into Kokoro's same three graphs (`tools/voice/de-throat.py`), for the men whose first tongue is German: a Kleiland section's own German, and their English | Thorsten-Voice/Kokoro (revision 734e593) | Apache-2.0 (the weights); the recordings, Thorsten-Voice, CC0 |
| `lexicon.json` | misaki's American dictionaries (gold and silver) and the game's own words | hexgrad/misaki | Apache-2.0 |
| `lexicon-gb.json` | misaki's British dictionaries (gold and silver), for the men whose English was taught British (`voice-tongue.js`); made by `tools/voice/lexicon-gb.py` | hexgrad/misaki | Apache-2.0 |
| `g2pnet.onnx`, `g2pnet.json` | A letters-to-phonemes network trained here on misaki's two American dictionaries, for words no list has | made for Cinderline from misaki's data | Apache-2.0 (its data's terms) |
| `../radio/voice-*.wav`, `../radio/manifest.json` | (Own throats 7.340) The phrase bank, the voice before the live one has loaded: the radio's clauses and the world's calls said once, offline, by Kokoro-82M's British men `bm_george`, `bm_lewis`, `bm_daniel` (`scripts/make-radio-assets.cjs`). Before, Windows' System.Speech voices, now gone | hexgrad/Kokoro-82M | Apache-2.0 |
| `../../vendor/onnxruntime-web/*` | ONNX Runtime Web 1.31.1, the WebAssembly and WebGPU runtime the graphs run on | microsoft/onnxruntime | MIT (`vendor/onnxruntime-web/LICENSE`) |

No espeak-ng (GPL) is carried: a word no dictionary has is read by the letter network, and spelt only where that cannot run.
Russian and Ukrainian lines are read by the game's own rules from their letters (`voice-tongue.js`: stress marked in the
phrasebook, vowel reduction, soft consonants, voicing) into Kokoro's own symbols, which kokoro-ru's man was trained to
say in Russian; a man of another tongue says them with the sounds Kokoro learnt from its other languages.
German lines are read the same way (`voice-tongue.js`: the stress, the long vowels, the weak prefixes and the parts of a
compound marked in the book) into the symbols Thorsten-Voice/Kokoro's man was trained to say. The recordings it learnt
from were given by their speaker for this use, under CC0.

The tools that made these files are in `tools/voice/` (not shipped).
