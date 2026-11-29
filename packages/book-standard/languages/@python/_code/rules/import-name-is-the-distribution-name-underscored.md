---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: package}
with: [workspace]
tightens: null
---

Every Python **package** of the **repository**, such as one of its **language workspace**, is imported by its distribution's **name** with an underscore for each hyphen.

## Why

An import name apart from the distribution's is looked for under the wrong name, and one without the repository's prefix can collide with another installed top-level package.

## Examples

```text title="Avoid"
packages/invoices/
├── pyproject.toml
└── src/
    └── invoices/           distributed as acme-invoices, imported as invoices
        └── __init__.py
```

```text title="Prefer"
packages/invoices/
├── pyproject.toml
└── src/
    └── acme_invoices/
        └── __init__.py
```
