# The World Beyond: Learning Odyssey

A browser-based fantasy learning experience with separate, focused academies for **Python** and **Go**, alongside the original first-person 3D adventure.

> This is a separate evolution of the original World Beyond project. The original repository is not modified.

## Learning experiences

### 3D Reading Library

Open **Python library** or **Go library** on the welcome screen, or choose **Enter 3D library** inside either language's Learning Path. This places the player in the game courtyard facing the library entrance. Walk through the doorway or press E nearby to enter. The library uses the game's canvas, camera and renderer. **Back to courtyard** returns the player to the entrance.

The hall contains 8 Python shelves and 9 Go shelves. Each shelf begins with a real-life example, connects it to code, explains the example, and lets you change values to see the result. Continue through the concept notes at your own pace. Reading progress is saved separately for each language in browser storage.

Walk with WASD or arrow keys, drag to look, press E near a shelf to read, and M to open the directory. Touch movement controls are available on touch devices. Return to game closes the library. The guided examples illustrate fixed concepts and do not execute arbitrary code.

The library is built in the game's Three.js runtime with procedural wood and stone materials, brass details, bookcases, and cached shadows. The separate PlayCanvas scene is not required to run it.

Choose **Explore the workshop** for the Sunwater Workshop free-exploration milestone. Walk to the wheel console and press E or select the interaction prompt. Complete the Go or Python stages to activate the distant prism marker. Workshop progress and XP are saved locally in the browser when storage is available.

The field guide opens on entry. Follow the golden trail to the console, set the input charge to 3 during Play, and select **Send power**. The wheel keeps turning after activation. Finish Solve and Build in either language, then follow the prism waypoint to claim the discovery. Existing workshop saves are migrated to the version 2 format.

The architecture audit and subsequent milestones are recorded in [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).

- **Python Academy** — a calm, beginner-friendly interface covering first programs, variables, data types, operators, conditions, loops, strings, lists and dictionaries, functions, and debugging.
- **Go Developer Lab** — a distinct technical interface covering Go basics, variables, types, operators, conditions, loops, functions, slices, maps, structs, pointers, interfaces and error handling.
- Each academy has lesson explanations, code examples, output-prediction quizzes, guided code-writing tasks, debugging challenges, hints and browser-local progress.
- The 3D fantasy adventure remains available as a separate experience, with Go logic challenges and collectible parchment lessons.

## Important implementation notes

- This learning edition does not connect to a wallet, faucet, cryptocurrency token, RPC endpoint or blockchain.
- The code-writing exercises use guided checks for key concepts. They do not execute arbitrary code or replace a real Python/Go compiler.
- AI tutoring is not connected yet. Current hints are prewritten learning hints; a real AI mentor requires a secured backend service.
- Progress is stored locally in the learner's browser.

## Run locally

Serve the `docs/` directory over HTTP (ES modules do not work reliably from a `file://` URL):

```bash
cd docs
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Structure

- `docs/index.html`: 3D game and learning entry point
- `docs/python.html`: separate Python Academy
- `docs/go.html`: separate Go Developer Lab
- `docs/game.js`, `docs/chambers.js`: 3D adventure and Go challenges
- `docs/assets/`, `docs/lib/`: game assets and Three.js runtime
