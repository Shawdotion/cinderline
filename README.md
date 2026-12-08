# Cinderline

Very rough and in early stages. 

Cinderline is a current rts slop tactical battle simulation stim that runs in the browser. Every soldier is simulated on his own: he moves,
looks, listens and decides from what he can actually see, hear and remember, and how well he does it depends on his
training, from untrained to elite. Rounds, wounds, sound, light, smoke, weather and ground are physical models rather
than dice rolls. A battle can be a room-clearing drill or a fight across several kilometres of country, with vehicles,
artillery and aircraft.

Emergent behavior is the goal ya here.

![A battle in Cinderline](docs/screenshot.jpg)

## Running it

You need [Node.js](https://nodejs.org) 22.13 or newer and a browser with WebGL 2.

```
node serve.cjs
```

Then open http://127.0.0.1:4173. If that port is taken, the server tries the next one and prints the address it used.
Campaign saves are kept as files in `saves/`.

Playing needs no build step: the JavaScript the browser loads is committed next to the TypeScript it is built from.

## Layout

| Folder | What is in it |
| --- | --- |
| `src/` | The game, in TypeScript |
| `game/` | What the browser loads: `index.html`, the JavaScript built from `src/`, styles, assets and the WebAssembly cores |
| `rust/` | Source of the WebAssembly cores in `game/wasm/` |
| `tests/` | The tests, each a plain Node script |
| `scripts/` | Build and asset scripts |
| `types/` | Shared type declarations |

## Working on it

```
npm install        # TypeScript, used only for type checking
npm run build      # src/*.ts -> game/*.js
npm run check      # type check
```

The build only strips the types, so each line and column of a built file is the same line and column of its source,
and a stack trace in the browser points straight at the TypeScript. That is also why the code sticks to erasable
TypeScript (no enums, namespaces or parameter properties).

The WebAssembly cores are rebuilt with `node scripts/build-wasm.cjs`, which needs Rust with the
`wasm32-unknown-unknown` target. Playing never needs it.

## Tests

Each test is a Node script that loads the game without a browser and checks one part of it:

```
node tests/test-flatmap-7294.cjs
```

Most finish in a few seconds; the ones that play whole battles take minutes.
