---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: tool-pinned-exactly-by-the-repository
---

Every **tool** outside the **package manager** is pinned exactly in `mise.toml`. Such **tools** include the runtime, the **package manager** itself and other **languages**' **linters**.

## Why

A tool installed another way runs in another version on each machine and in CI, so the check passes on one and fails on another.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools]
bun = "latest"
python = "3.14"
```

```toml title="Prefer"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools]
bun = "1.4.4"
python = "3.14.8"
shellcheck = "0.11.0"
```
