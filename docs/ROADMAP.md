# Roadmap

Complete, test and review each phase before starting the next. See [Progress](PROGRESS.md) for the implemented subset.

| Phase | Outcome | Verification gate |
| --- | --- | --- |
| 1 · World foundation | React and Three.js, deterministic mock city with 30+ buildings, districts, roads, sidewalks, atmospheric lighting, first-person physics, inspection, HUD, title, pause and graphics controls | Repeat a seed, play through controls and menus, test collisions, check renderer cost and production build |
| 2 · Repository analysis | Read-only JavaScript and TypeScript import, folder tree, file metrics, symbols, imports, exports and dependency graph | Check bounded parsing against trusted and adversarial fixtures without running project code |
| 3 · Repository worlds | Replace mock input, map districts, metric-driven buildings and dependency connections, regenerate, search and navigate | Verify stable IDs, deterministic layouts and changes across snapshots |
| 4 · Interactive buildings | Interiors, class floors, function rooms, objects, Monaco inspection, dependency navigation and authorized edits | Verify read-only default, diffs, consent and targeted updates |
| 5 · Git time travel | Timeline, reconstruction, animated differences and branch comparison | Compare against Git snapshots and verify an unchanged working tree |
| 6 · Runtime | Backend event stream, Socket.IO, OpenTelemetry, health, requests, errors, tests and metrics | Correlate observed traces to entities and label missing evidence |
| 7 · AI and debugging | Provider adapter, context retrieval, NPCs, explanations, missions, fix review and authorized isolated verification | Test redaction, prompt isolation, permissions and verified outcomes |
| 8 · Advanced modes | Multiverse, simulated failures, multiplayer, shared state and collaboration | Test branch safety, simulation isolation and per-user permissions |
