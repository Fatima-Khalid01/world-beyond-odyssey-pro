# The World Beyond · Learning Odyssey

A browser-based 3D adventure with two paths for Python and Go.

## Paths

- **Learning Path** opens Mountain Library for the selected language. Walk to the entrance and press **3**, then explore the topic banners or open **Reading path** with **M**. Press **E** near a banner to read. Each language has 24 volumes with everyday examples, code-line explanations and guided exploration. Use **Back to worlds** to return to the game menu.
- **Challenge Path** opens the original game. Choose Beginner or Adventurous to explore the original realms and complete their coding challenges.
- **Sunwater Workshop** remains available from the game menu.

Mountain Library uses Three.js and guided simulations. It does not execute arbitrary Python or Go code. Progress for its reading volumes is saved in browser storage when available.

## Run locally

Serve the `docs/` directory over HTTP.

```bash
cd docs
python -m http.server 8000
```

Open `http://localhost:8000`.

## Validate

```bash
node --test tests/*.test.mjs
```

The tests check navigation and lesson annotations. With Python and Go installed, they also validate the examples. The Windows test compiles the asynchronous Python example without starting its event loop because some sandboxes block loopback sockets.

## Entry points

- `docs/index.html` — original game menu and challenge adventure
- `docs/game.js` — original game runtime
- `docs/mountain-library.html` — Mountain Library learning experience
- `docs/mountain-*.js` — library environment, lessons and guided examples
