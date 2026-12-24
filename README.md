# The World Beyond · Mountain Library

A quiet first-person 3D reading adventure for learning Python and Go. The mountain path leads to a timber and stone library. Approach the entrance and press **3** to choose a collection.

## Explore

- Walk with **WASD** or the arrow keys and drag to look around.
- Press **E** near a topic banner or select a banner to open its volume.
- Open **Reading path** or press **M** to browse the volumes directly.
- Use **Python / Go** to switch collections and **Outside** to return to the mountain.
- Touch devices have on-screen movement controls.

Each collection has 24 volumes, from the first instruction and printed text through data structures, functions, errors and more advanced topics. Each volume includes an everyday example, a space-station connection, selectable code lines, guided examples and a recap. Reading progress is saved separately for each language in browser storage when available.

The guided examples are simulations of the displayed snippets. The site does not run arbitrary Python or Go code. Some examples, such as reading a file, require a local environment and a corresponding file to run independently.

## Run locally

Serve the docs directory over HTTP:

```bash
cd docs
python -m http.server 8000
```

Open `http://localhost:8000`. WebGL and a modern browser are required.

## Validation

```bash
node --test tests/mountain.test.mjs
```

The tests check volume structure and annotations. When Python and Go are available, they also validate the examples. The Windows test compiles the asynchronous Python example without starting its event loop because some sandbox environments block loopback sockets.

## Structure

- `docs/index.html` and `docs/mountain-app.js` provide the current experience.
- `docs/mountain-world.js`, `docs/mountain-hall.js` and `docs/mountain-graphics.js` build the 3D environments using Three.js.
- `docs/mountain-volumes.js` and `docs/mountain-examples.js` contain the lessons and guided examples.
- `docs/lib/` contains the bundled Three.js runtime.
- Earlier game and academy files remain in the repository for reference and are not loaded by the current entry page.
