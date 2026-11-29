---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: download}
with: []
tightens: null
---

Every **download** mise makes for a **tool** is checked against the checksum `mise.lock` holds for it.

## Why

A download with no checksum runs whatever its address serves that day, the version it names included. It builds on `download-checked-against-its-digest`, which lies in another slice.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[settings]
lockfile = false
```

```toml title="Prefer"
# mise.lock
lockfile_version = 3

[[tools.shellcheck]]
version = "0.11.0"
backend = "aqua:koalaman/shellcheck"
specifiers = ["0.11.0"]

[tools.shellcheck."platforms.linux-x64"]
checksum = "sha256:8c3be12b05d5c177a04c29e3c78ce89ac86f1595681cab149b65b97c4e227198"
```
