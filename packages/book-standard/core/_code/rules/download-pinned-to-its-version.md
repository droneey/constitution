---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: download
with: []
tightens: null
---

Every **download** is pinned to its most specific version, which stands beside its **digest** wherever one pins it, never a **digest** alone.

## Why

A download at a moving version runs whatever its address serves that day, and a digest alone hides from its reader and its updater which release it is.

## Examples

```pseudo title="Avoid"
const SCANNER_SHA256 = "9f86d081…"

let scanner = call download(RELEASES_URL + "/latest/scanner")
verifySha256(scanner, SCANNER_SHA256)
```

```pseudo title="Prefer"
const SCANNER_VERSION = "2.4.1"
const SCANNER_SHA256 = "9f86d081…"

let scanner = call download(RELEASES_URL + "/v" + SCANNER_VERSION + "/scanner")
verifySha256(scanner, SCANNER_SHA256)
```
