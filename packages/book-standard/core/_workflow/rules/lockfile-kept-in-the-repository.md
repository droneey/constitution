---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: lockfile}
with: []
tightens: null
---

Every **lockfile** is kept in the **repository**.

## Why

A lockfile kept outside the repository pins nothing for whoever installs from the repository, and changes in no change anyone reviews.

## Examples

```text title="Avoid"
shop/
├── manifest
├── .ignore        lists the lockfile
└── src/
```

```text title="Prefer"
shop/
├── manifest
├── lockfile
└── src/
```
