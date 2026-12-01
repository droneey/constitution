---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: public-repository
with: []
tightens: null
---

Every **public repository** carries at its root a **licence** **file**, a **security policy** and, where it **accepts contributions**, a code of conduct. That code of conduct is an adopted standard, such as the Contributor Covenant. Every code of conduct names a contact for reports.

## Why

Code without a licence cannot be lawfully used, a finder who finds no policy reports in the open, and a contributor without stated rules and a contact has nowhere to turn — GitHub's community health files.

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
