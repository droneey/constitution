---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: null
---

Another runtime is pinned only for a **tool** Bun cannot run, with the **reason** written beside its pin.

## Why

Each exception is a second runtime to pin and keep, and one without its reason stays on after Bun can run the tool.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools]
bun = "1.3.2"
node = "22.11.0"
```

```toml title="Prefer"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools]
bun = "1.3.2"
# Why: the app store's upload tool needs node:inspector, which Bun lacks
node = "22.11.0"
```
