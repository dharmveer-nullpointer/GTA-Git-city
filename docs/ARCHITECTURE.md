# Architecture

Use a single frontend package in apps/web with root npm commands until another consumer needs a shared package. The application is a static browser build. Keep the following pipeline explicit.

1. A repository adapter supplies a serializable snapshot with stable file IDs, paths, languages, metrics and symbols. The Phase 1 adapter is fictional.
2. The world model assigns districts and buildings with source references. Spatial generation uses a seed and stable traversal order to produce positions, footprints, heights, roads and spawn data.
3. Rendering consumes those records. The player consumes the same spatial bounds for collision and inspection. Neither subsystem owns repository data.
4. The UI manages title, play, inspection, pause and settings. Only discrete events and sampled diagnostics should reach React. Input and movement run independently of component updates.

## Growth path

When needed, extract shared contracts, repository analysis and world generation into packages. A future Node/Express service can supply bounded Tree-sitter or language-specific parsing, Simple Git snapshots and GitHub adapters. Keep repository, snapshot, symbol, dependency, branch and commit records serializable. World entities can reference them by ID, including rooms and roads. Keep player, missions and graphics settings separate from world identity.

Normalize Socket.IO, OpenTelemetry and structured logs into sourced events keyed to those IDs. Pool frequent traffic entities. Reconstruct earlier versions by feeding immutable snapshots through generation. Isolate AI provider adapters from context selection, permissions and execution. Add persistence only when saved state requires it. MongoDB is a candidate. See [Security](SECURITY.md) for execution boundaries.

## Phase 1 implementation

| Boundary under `apps/web/src` | Responsibilities |
| --- | --- |
| `engine/world/types.ts`, `mock.ts` | Plain repository snapshot, file references, symbols, district and spatial types. No DOM, React or Three.js dependencies. |
| `engine/world/generate.ts`, `index.ts` | Group the fixture by directory in input order. Produce a grid of districts, one lot per file, fixed road clearances, stepped towers and streetlight positions. Derive IDs from source IDs and map inspector records by ID. |
| `engine/rendering` | Build instanced geometry, a single atlas for file signs, canvas textures for windows, glass, lights and pavement, a shader sky and a filtered planar street reflection. Dispose owned GPU resources on teardown. |
| `engine/player` | Move a rotation-locked Rapier capsule at a fixed 60 Hz physics step with gravity, grounded jumps, normalized local input and continuous collision detection. Test a camera ray against tower tiers, nearest first by hit distance up to 26 m. |
| `engine/Simulation.tsx` | Lazy WebGL canvas and physics world. Pause physics and switch to on-demand frames while inspecting or paused. |
| `stores/game.ts`, `App.tsx` | Zustand session state, pointer capture from a user gesture, escape and focus handling, loading and error recovery. |
| `ui` | Menus, inspector, graphics options, audio and HUD. Keyboard state and camera rotation stay outside React. Coordinates update at most ten times per second during play and FPS is measured over successive intervals. |

The city uses a seeded Mulberry32 stream for layout. Independent streams drive the distant skyline and window patterns. Decorative skyline geometry lies outside the perimeter and has no source identity. Sidewalks share the flat ground collider to avoid snagging on curbs. Building footprints, lamp posts and boundary rails use fixed cuboids. Only the building footprint matters for walking because the lowest setback is above jumping height.

The default High preset uses one render pixel per CSS pixel. Low, Medium and Ultra use 0.65, 0.85 and 1.5 respectively. Distance controls both clipping and fog. Street reflections use an additional render target on Medium and higher, refreshed on camera or projection changes. High and Ultra enable one cached directional shadow map. Those caches assume static geometry. Invalidate them if moving objects are added later. Light halos are textured geometry. No full-screen bloom or ambient occlusion pass is installed.

React Three Fiber mounts the scene. The renderer uses Three.js primitives and its Reflector addon directly. Further helper, postprocessing, backend, database and editor dependencies can wait until there is a concrete use for them. Vite splits the game, Three.js and Rapier from the title bundle for deferred loading and independent caching.
