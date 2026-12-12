---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **distributed package** ships only the **files** its **manifest** names,
checked on the **package** as it is packed for the **registry**.
Every **path** its **manifest** names, such as an entry, its **types** or a command,
resolves inside that packed **package**.
Exempt: from the first sentence, a **file** that packing it for its **registry** always includes,
such as its **readme**, its **licence** **file** or its **manifest**.

## Why

A file the manifest does not name ships by accident to every consumer,
and a path that exists only in the working tree breaks every consumer who installs the release.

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
