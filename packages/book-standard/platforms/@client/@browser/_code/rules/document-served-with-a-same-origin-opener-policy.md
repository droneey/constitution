---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: html-document
with: []
tightens: null
---

Every **HTML document** is served with a same-origin opener policy. It is `Cross-Origin-Opener-Policy: same-origin`, or `same-origin-allow-popups` where the **program** opens a window it talks to.

## Why

A window of another origin that keeps a handle on this one can navigate it and probe its state.

## Examples

```text title="Avoid"
Cross-Origin-Opener-Policy: unsafe-none
```

```text title="Prefer"
Cross-Origin-Opener-Policy: same-origin
```
