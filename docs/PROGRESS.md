# Progress

The initial checkout had no commits, application files, configuration or dependencies. Node 22, npm 10 and Chrome were available. No existing implementation conflicted with the proposed frontend.

## Phase 1 plan

1. Record vision, architecture, roadmap and trust boundaries.
2. Set up the frontend, checks and local assets.
3. Build the seeded mock model and city, then movement and interaction.
4. Connect menus, HUD and rendering settings.
5. Verify determinism, physics, browser behavior, resource use and production output. Record results before review.

Phases 2–8 are planned.

## Phase 1 completion report · 2026-12-20

**Implemented and verified in headless Chrome. Ready for review.** No outstanding Phase 1 acceptance item was identified in this environment. No later phase was started.

The demo uses seed 2049 and 36 fictional files in Client, Services, Data and Core. The playable 3D scene includes streets, crosswalks, sidewalks, lamps, towers, illuminated windows, rooftop structures, neon signage, fog and reflective asphalt. The HUD shows the crosshair, current district, minimap, coordinates, frame rate, demo repository, branch, mode, movement hints and the aimed building. The read-only inspector shows the path, language, lines, classes, functions and imports. Settings control actual rendering and mouse sensitivity.

### File inventory

All files below were created in the empty checkout. No pre-existing files were modified. Generated dependencies and production output are ignored.

| Location | Files |
| --- | --- |
| Root | `.gitignore`, `README.md`, `AGENTS.md`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js` |
| `docs/` | `PROJECT_VISION.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `PROGRESS.md`, `SECURITY.md`, `ART.md` |
| `apps/web/` | `index.html`, `public/mark.svg`, `public/wordmark.svg`, `public/nightfall.webp` |
| `apps/web/src/` | `main.tsx`, `App.tsx`, `styles.css`, `stores/game.ts`, `ui/Menu.tsx`, `ui/Hud.tsx`, `ui/audio.ts`, `engine/Simulation.tsx` |
| `apps/web/src/engine/world/` | `types.ts`, `mock.ts`, `generate.ts`, `index.ts`, `world.test.ts` |
| `apps/web/src/engine/player/` | `movement.ts`, `interaction.ts`, `Player.tsx`, `player.test.ts` |
| `apps/web/src/engine/rendering/` | `Environment.tsx`, `architecture.ts`, `batches.ts`, `streets.ts`, `textures.ts` |
| `tests/` | `check.mjs` |

### Decisions and dependencies

One root npm package builds the frontend in `apps/web`. The [architecture notes](ARCHITECTURE.md) describe data boundaries, input, physics, rendering and cache invalidation. [README](../README.md) covers startup and controls.

- React 19 and React DOM, Zustand 5, Three.js 0.187, React Three Fiber 9, React Three Rapier 2, Lucide React, Space Grotesk and IBM Plex Mono via Fontsource.
- TypeScript 6, Vite 8, the React and Tailwind Vite plugins, Tailwind CSS 4, types for React, React DOM, Three and Node, ESLint 10 with JS, TypeScript and React Hooks support, globals, Vitest 5 and Playwright Core. Exact versions are locked in `package-lock.json`.
- The game uses no external runtime APIs. Only fictional records are shown. Title art is bundled separately from procedural game geometry. See [Art](ART.md) for the generation prompt.

### Checks and evidence

| Check | Result |
| --- | --- |
| Clean installation | Passed `npm ci --offline --no-audit --no-fund` in a fresh temporary directory with the warmed npm cache. Node 22.23.4 and npm 10.9.9. |
| Local development | `npm run dev` served the game. Chrome rendered the title and interactive city. |
| Static checks | `npm run typecheck` and `npm run lint` passed. |
| Unit tests | `npm test` passed 9 tests in 2 files. Covered replay and different seeds, serialization, unique mappings, lot clearance across 20 seeds, empty and small inputs, movement, jumping, targeting and district lookup. |
| Production build | `npm run build` passed. Vite warned about the Three.js and physics chunks at 745 and 2,236 kB minified, respectively. Gzip sizes were about 188 and 842 kB. Both load on entry. Output goes to `apps/web/dist`. |
| Production browser test | `node tests/check.mjs` (the `npm run test:browser` script) passed using Playwright Core with headless Chrome 158 on Linux. The test serves the built application locally. |
| Visual review | Inspected title screenshots at phone, tablet, landscape and desktop sizes, plus settings, gameplay and inspection. The title works at narrow widths. Gameplay requires a keyboard and mouse. |

Chrome verified entering, pointer capture and release, mouse look, a forced capture-denial fallback, all four movement keys, sprinting, jumping and gravity. In the final run eye height rose from 1.7 m to 3.1 m and returned to 1.7 m. During a sprint against the starting building the player slid along x = 6.1 m outside the wall at 6.5 m. E opened `src/core/engine.ts` and its mock symbols. Controls, sound toggle state, pause, resume, render scale changes, menu return, re-entry and the simulated WebGL context loss and reload path passed. The suite did not evaluate audio quality or physical display fullscreen behavior.

### Performance and limits

Short samples from the final 960 × 600 headless Chrome run used software WebGL. These are HUD readings from individual windows, not sustained GPU benchmarks.

| Preset | Canvas width | Sampled FPS at rest | WebGL textures in current context |
| --- | ---: | ---: | ---: |
| Low | 624 | 17 | 17 |
| Medium | 816 | 10 | 18 |
| High | 960 | 9 | 20 |
| Ultra | 1440 | 4 | 20 |

The High jump sample showed 6 FPS and 35 draw calls while the reflection updated. A stationary view used 18 calls. Measured JS heap samples ranged from 17 to 23 MB. The browser reported release of the first WebGL context. Low used 50 buffers and 17 textures both before and after re-entry. This short check cannot establish long-session memory behavior or GPU memory consumption.

- No known blocking gameplay bug remains. Software rendering is slow, especially with reflections. Test on physical hardware before deciding performance targets. The initial game download is dominated by Rapier's embedded WebAssembly.
- Collision bodies approximate the exterior and walkable pavement is flat. Buildings have no interiors. Skyline props are decorative. HUD FPS and coordinates are sampled. Settings and player position are session-only.
- Developer console warnings from upstream Three.js clock and Rapier initialization APIs were seen during development. No uncaught application errors occurred in the final normal browser path.
- Recommended review covers integrated-GPU laptops, longer sessions, Firefox and Safari, fullscreen input and physical mouse capture. Review Phase 1 before authorizing the read-only repository adapter in Phase 2.
