---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: release-tag
with: []
tightens: null
---

Every **release tag** is signed by the identity that made the **numbered release**.

## Why

An unsigned release tag proves nothing of who released the code, so an attacker who can push a release tag passes off their code as a numbered release.

## Examples

```text title="Avoid"
tag v2.4.0 -> c3
  tagger: release-bot
  signature: none
```

```text title="Prefer"
tag v2.4.0 -> c3
  tagger: release-bot
  signature: good, key of release-bot
```
