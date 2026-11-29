---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: null
---

Every **tool** mise installs for the **repository** is one `mise.lock` names. The **setting** `locked = true` under `[tool_config]` makes it so, and leaves a developer's global **tools** outside.

## Why

Without `locked = true` a tool the lock does not name is fetched unverified, so one added to `mise.toml` without its checksum runs whatever its address serves — fail-safe defaults.

It builds on `download-checked-against-its-digest`.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[settings]
lockfile = true
```

```toml title="Prefer"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[settings]
lockfile = true

[tool_config]
locked = true
```
