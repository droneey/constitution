---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: tool-pinned-exactly-by-the-repository
---

Every **tool** whose shebang names `node` runs on the pinned Bun. `bunfig.toml` sets `[run] bun = true`.

## Why

Such a tool otherwise runs on whichever runtime the machine finds, and one runtime for the program and its tools means one version to pin.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[install]
minimumReleaseAge = 259200
```

```toml title="Prefer"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[install]
minimumReleaseAge = 259200

[run]
bun = true
```
