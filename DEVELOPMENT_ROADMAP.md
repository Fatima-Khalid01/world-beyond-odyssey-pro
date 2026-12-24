# Architecture audit and development roadmap

## Starting point

The game runs directly from `docs/` as static ES modules. GitHub Pages publishes that directory through `.github/workflows/pages.yml` on pushes to main. Three.js and its GLTF loader are vendored under `docs/lib/`, with local models in `docs/assets/`.

`game.js` owns the scene, camera, movement, collision, rendering, interactions, gates, pickups and challenge state. `chambers.js` contains eight challenge definitions. The existing adventure has first-person movement, a sequence of realms, keys, chests, gates, hazards and a final hall. The learning and challenge paths share the game entry screen. `academy.js`, `academy.css`, `go.html` and `python.html` provide a separate guided curriculum with examples, quizzes, code-pattern checks and browser-local progress. These checks do not run a compiler. Existing hints are predefined and no AI tutor is connected.

The original world is largely a narrow route with repeated barriers. Existing Go lessons combine several advanced topics into one chapter, and some academy explanations use mixed English and Roman Urdu. The game has adaptive render resolution, limited model-loading concurrency and batched path tiles. An optional remote bat model can fail to load when offline. The original sea shader contained escaped newlines that caused a WebGL compilation error; the newline escapes have been corrected.

## Milestone 1 — Sunwater Workshop

The entry screen opens a free-exploration route connected to the royal estate. A courtyard, planted beds, water channel and wheel pavilion provide a distinct destination. The free route removes gate barriers and their interaction requirements while retaining the original game modes. Approach the console and press E or select the on-screen prompt.

The console follows Learn → Experiment → Play → Solve → Build. Go and Python have separate completion records. A charge slider changes the simulated output, a target powers the wheel, a prediction checks understanding, and a guided code edit completes the program pattern. The prism marker becomes available after either language is completed. Stage XP and discovery XP are awarded once, with levels derived from total XP. Progress is saved in browser local storage when available. Code checks compare a fixed exercise pattern and never execute learner code.

Static workshop geometry is merged by material and the wheel is animated separately. The milestone uses no new external models or runtime services. The free route is a bounded first region; the broader world expansion remains future work.

## Milestone 2 — Connected regions and navigation

Create a shared region registry with terrain bounds, entrances, landmarks and interaction definitions. Expand the estate into distinct forest, mountain and water regions with branching paths. Add a map and discovery journal. Stream regions by proximity and measure frame time and memory on integrated graphics before adding detail.

## Milestone 3 — Complete beginner curriculum

Separate Go topics into the requested progression from program structure through types, input, conditions, loops, functions, collections, structs, pointers, interfaces, errors and projects. Give each topic a location and a meaningful activity with experiments, predictions, edits, debugging and hints. Pair concepts with Python exercises and preserve the existing academy content. Review language consistency and examples with learners.

## Milestone 4 — Varied activities and progression

Add workshop machines, navigation tasks, environmental puzzles and small building projects. Store versioned progress per activity and language, including discoveries, achievements and unlocks. Add accessible keyboard and touch interactions and test save recovery. Keep rewards tied to completed activities.

## Milestone 5 — Tutor and quality

Define a backend interface for a real tutor with server-side credentials, rate limits and age-appropriate responses. Keep predefined hints available and clearly labeled when no service is connected. Test browser compatibility, asset availability, performance and deployment after each milestone. No paid service is required for the local learning path.

## Verification

Run `node --test tests/workshop.test.mjs` and syntax-check the game modules. Serve `docs/` over HTTP to test the workshop, both language paths, the discovery marker and the existing modes. GitHub Pages deployment remains controlled by the existing workflow.
