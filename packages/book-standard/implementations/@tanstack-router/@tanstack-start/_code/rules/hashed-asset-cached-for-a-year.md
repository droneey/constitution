---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: served-file}
with: []
tightens: hashed-file-cached-as-immutable
---

Every **served file** that is a hashed asset is served `immutable` with a year's `max-age`.

## Why

A browser that asks again for an asset whose name already changes with its content spends a request on what it holds.

## Examples

```text title="Avoid"
# public/_headers
/assets/*
  Cache-Control: public, max-age=3600
```

```text title="Prefer"
# public/_headers
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```
