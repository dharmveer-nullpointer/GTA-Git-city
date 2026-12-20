# GitVerse

**Don't just read your code. Enter it.**

## Destination

A developer opens a supported local project or GitHub repository and explores its architecture in first person. The same place can teach a new teammate how a request moves through the app, reveal a regression across revisions and show whether a proposed fix actually worked. Phase 1 establishes the game with fictional data. Everything below describes the longer-term design.

## Configurable world vocabulary

| Software | Possible representation |
| --- | --- |
| Repository, major app | World, city |
| Folder, subfolder | District, neighborhood |
| Module, source file | Facility, building |
| Class, function, variable | Floor, room or machine, interactive object |
| Dependency, function call | Road or bridge, moving signal |
| API request, endpoint | Vehicle, gateway |
| Backend server, external service | Power station, remote city |
| Database, collection | Vault, chamber |
| Middleware, authentication, environment config | Checkpoint, headquarters, control center |
| Commit, branch, merge | Historical event, parallel universe, convergence |
| Exception, memory leak | Emergency, overflow |
| Failed test, passing test | Warning beacon, restoration |
| AI specialist | Engineer NPC |

Mapping rules should adapt to each language and architecture. In a MERN project, React pages and hooks might occupy one district, Express controllers and routes another, with roads to authentication and database facilities. Static analysis supplies possible connections. Observed requests animate the routes they actually took.

## Experiences

- **Explorer** is the default. Walk, sprint and jump through a neon city. Enter buildings, inspect symbols and dependencies, or use search, navigation markers, a minimap and fast travel. A command palette can find files, classes, functions, districts, commits and actions. The HUD should convey location, repository, branch, mode, health, missions and performance without obscuring the world.
- **Detective** turns an observed exception into an incident at its source building. Inspect the stack, logs and related code with a specialist, preview a fix and authorize edits and isolated tests separately. Restore the building only on verified evidence. Clearly identify any simulated scenario.
- **Time Travel** reconstructs read-only snapshots along a timeline. Show messages, authors and animated additions, removals, modifications and connection changes without touching the working tree.
- **Multiverse** connects branches through portals, side-by-side differences and conflict views. Actual branch operations need separate approval.
- **Chaos** predicts the impact of dependency removal, server loss, database disconnection, latency or overload entirely in simulation. Keep predictions distinct from verified behavior.
- **Multiplayer** adds shared avatars, synchronized state, walkthroughs, annotations and permission-aware debugging.

## Living systems

The dashboard should support import, saved worlds, a demo and settings. Import needs a source, authentication where supported, branch selection and visible analysis and generation status. Parse files, folders, languages, classes, functions, variables, imports, exports, endpoints, storage connections, dependencies and Git metadata. Keep a typed model separate from spatial presentation.

In buildings, a Monaco-based editor should provide read-only inspection, highlighting, line numbers, symbol navigation, search, diagnostics, proposed diffs and authorized edits. Update affected entities after changes. The control center should report observed server health, requests, latency, errors and tests. Instrumented calls, database traces, status codes and bottlenecks can drive machines, traffic and alarms. Missing instrumentation means unknown runtime behavior.

Architect, debugger, teacher, security and performance NPCs should use provider-independent AI with minimal relevant context. Clearly mark generated explanations, suggestions and missions. Protect secrets and require authorization for actions.

## Art and performance

Aim for a cohesive stylized cyberpunk city with legible signs, layered facades, luminous windows, fog, sidewalks, marked streets and detailed interiors. Use shape and motion as well as color to distinguish selection, activity, modifications, warnings, errors, offline states, history and simulations. Scale shadows, reflections, bloom, ambient occlusion, particles, textures, resolution and draw distance as these features arrive. Prioritize readability and measured performance on ordinary laptops.
