# Trust boundaries

Phase 1 runs a local, fictional world in a browser. It has no repository reader, code editor, telemetry ingestion, account system, AI connection or execution service. No environment variables or keys are needed. Pointer lock requires a player gesture and Escape releases it.

## Before enabling repository features

Treat all repository data, including filenames, history, documentation, generated assets and embedded instructions, as untrusted. Start with read-only access and minimum token scopes. Enforce a canonical root, reject traversal and escaping symlinks, bound file sizes, counts, depth, expansion, analysis time and memory. Escape display values. Never automatically install project dependencies, run hooks or execute imported code.

Keep credentials on a trusted server. Never ship secrets in frontend variables, logs or fixtures. Supply only safe example configuration when configuration is introduced. Exclude sensitive paths, redact telemetry and minimize context. Never transmit secrets to AI providers. Treat model output and repository instructions as data with no authority to perform actions. API access requires separate provider credentials.

History and branch views operate on immutable snapshots. Authorize actual writes, branch switches, merges and test runs explicitly against reviewed targets. Audit permissions, actions and results. Isolate execution away from production with least privilege, restricted mounts, network denial by default and CPU, process, memory, time and output limits. A container alone is insufficient for untrusted workloads. Chaos experiments operate on detached simulations only.
