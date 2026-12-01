---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: route
with: []
tightens: null
---

Every caching and security header is set by what serves the files, in the **repository**. Such a place is a **route**'s `headers` or a **request** middleware where Start's server serves them, and the static **host**'s **configuration file** where a static **host** serves the shell and the assets.

## Why

A header set anywhere else, in a proxy or a dashboard, drifts from what the program ships, and Start's request middleware never reaches a shell a static host serves, so a header set there is never sent.

## Examples

```html title="Avoid"
<!-- index.html -->
<meta http-equiv="Cache-Control" content="no-cache" />
```

```text title="Prefer"
# public/_headers
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/*
  Cache-Control: no-cache
```
