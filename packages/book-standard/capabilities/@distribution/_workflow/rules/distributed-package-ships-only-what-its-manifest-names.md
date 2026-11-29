---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every **distributed package** ships only the **files** its **manifest** names. Exempt: a **file** that packing it for its **registry** always includes, such as its **readme**, its **licence** **file** or its **manifest**.

## Why

A file the manifest does not name (a spec, a local configuration, a secret left in the folder) ships by accident to every consumer.

## Examples

```text title="Avoid"
manifest of price-kit
  files    (none named)

packed price-kit 2.1.0
├── secrets.local
├── dist/
├── src/__tests__/
├── LICENSE
└── README.md
```

```text title="Prefer"
manifest of price-kit
  files    dist/

packed price-kit 2.1.0
├── dist/
├── LICENSE
└── README.md
```
