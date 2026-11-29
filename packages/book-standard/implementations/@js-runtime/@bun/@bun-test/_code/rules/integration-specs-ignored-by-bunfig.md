---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: integration-spec}
with: []
tightens: null
---

The **run** of the **unit specs** leaves the **integration specs** and the **end-to-end specs** out. `pathIgnorePatterns` in `bunfig.toml` leaves out every **integration spec** **file**, whose **name** carries .${parameter.integration-spec}.${parameter.spec}., and the **folder of specs apart from the source**, ${parameter.separate-spec-folder}/.

## Why

`bun test` takes every spec file under the folder it starts in, so without an ignored pattern the integration and end-to-end specs run as unit specs, inside a sandbox that refuses the engines they need.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
randomize = true
preload = ["./src/__tests__/sandbox.fixtures.ts"]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
randomize = true
preload = ["./src/__tests__/sandbox.fixtures.ts"]
pathIgnorePatterns = ["tests/**", "**/*.integration.test.*"]
```
