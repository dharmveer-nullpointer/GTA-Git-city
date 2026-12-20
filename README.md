# GitVerse

**Don't just read your code. Enter it.**

GitVerse is a browser game about exploring software as a city. Phase 1 uses an embedded fictional repository. No account, server, credentials or user files are needed.

## Local development

Use Node.js 22.13+ on the 22.x line and npm 10. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite in a desktop browser with WebGL 2, a keyboard and a mouse. Choose **Enter world** and allow mouse capture. Aim at a nearby building and press **E** to view its mock file data.

| Input | Action |
| --- | --- |
| W A S D | Walk relative to the camera |
| Mouse | Look |
| Shift | Sprint |
| Space | Jump |
| E | Inspect the targeted building |
| Escape | Release the pointer and pause, or close a panel |

Open Settings from the title or pause screen to change rendering quality.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

See [Progress](docs/PROGRESS.md) for browser verification and limitations. [Architecture](docs/ARCHITECTURE.md) explains the engine boundaries. Read the [vision](docs/PROJECT_VISION.md), [roadmap](docs/ROADMAP.md) and [security model](docs/SECURITY.md) before extending the game.

### Browser suite

After building, run `npm run test:browser`. The Playwright Core script starts and stops its own local Vite preview. It uses the Chrome installation at `/usr/bin/google-chrome`. For another Chrome or Chromium installation, set `CHROME_PATH` to its executable. The script needs access to a loopback port and support for headless WebGL 2. The game itself also works with `npm run dev` without a separate build or browser test.

## Playing the demo

The starting view targets `src/core/engine.ts` in the fictional **nexus-core** project. The district on the minimap is your current position. The inspector reports the building's own district. **Resume** closes inspection and recaptures the cursor. If the browser denies capture, hold the left mouse button and drag to look. Escape pauses play. **Main menu** ends the current session. The controls are for desktop use.

Low turns off shadows and street reflections. Try it first if movement is slow. Medium adds reflections. High and Ultra increase resolution, draw distance and shadow detail. Settings last until the page reloads. Sound starts muted, and the fullscreen button appears when the browser supports it.

The demo seed is `2049` in `apps/web/src/engine/world/index.ts`. To experiment with a different reproducible city, change that value and reload. The same snapshot in the same order and the same seed reproduce the same layout. The simulated branch, paths, symbols and imports are all local fixtures.

[Title artwork and prompt](docs/ART.md) · [Development guidelines](AGENTS.md)
