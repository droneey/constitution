---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: public-repository
with: []
tightens: null
---

Every **public repository** carries at its root a **licence** **file** and a **security policy**.

## Why

Code without a licence cannot be lawfully used,
and a finder who finds no policy reports in the open — the OpenSSF Best Practices criteria.

## Examples

```text title="Avoid"
shop/
├── README.md        "MIT, see the website"
└── src/
```

```text title="Prefer"
shop/
├── LICENSE          MIT
├── README.md
└── src/
```
