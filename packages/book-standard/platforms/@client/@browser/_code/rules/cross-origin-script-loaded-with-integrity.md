---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: cross-origin-script
with: []
tightens: download-checked-against-its-digest
---

Every **cross-origin script** a **page** loads is checked by the browser against its **digest**
before it runs.
It is loaded with `integrity`, which holds the **digest**, and with `crossorigin`.
Exempt: a **cross-origin script** its maker changes by design,
such as a tag manager's or a payment provider's script.

## Why

A script on another server changes when that server does,
so whoever controls that server runs their code in the program's pages,
unless the browser refuses a file whose hash is not the one pinned.

## Examples

```html title="Avoid"
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
```

```html title="Prefer"
<script
  src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"
  integrity="sha384-9nhczxUqK87bcKHh20fSQcTGD4qq5GhayNYSYWqwBkINBhOfQLg/P5HG5lF1urn4"
  crossorigin="anonymous"
></script>
```
