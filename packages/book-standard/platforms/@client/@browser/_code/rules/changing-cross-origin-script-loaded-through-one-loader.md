---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: cross-origin-script}
with: []
tightens: changing-code-loaded-from-one-origin-through-one-loader
---

Every **cross-origin script** its maker changes by design, such as a tag manager's or a payment provider's script, is loaded by the **page** only from the one **origin** it allows that **code**, through one loader that its **CSP** allows by its nonce.

## Why

A script on another server changes when that server does, so whoever controls that server runs their code in the program's pages, unless the browser refuses a file whose hash is not the one pinned.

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
