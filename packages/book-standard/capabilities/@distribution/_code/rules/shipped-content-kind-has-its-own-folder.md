---
level: should
fact-type: artefact-has-concern
about: {role: artefact, concept: folder}
with: []
tightens: folder-has-one-purpose
---

Every kind of content a **distributed package** ships as written has a **folder** of its own at the **package**'s root. Such kinds are, for instance, templates, **schemas** and **presets**, and the **code** its build compiles or bundles is none.

## Why

Content of several kinds in one folder is told apart only by its names, so a tool or a reader that takes one kind takes the others with it.

## Examples

```text title="Avoid"
shop-starter/
├── assets/
│   ├── invoice.html
│   ├── invoice.schema.json
│   └── strict.yaml
└── dist/
```

```text title="Prefer"
shop-starter/
├── templates/
│   └── invoice.html
├── schemas/
│   └── invoice.schema.json
├── presets/
│   └── strict.yaml
└── dist/
```
