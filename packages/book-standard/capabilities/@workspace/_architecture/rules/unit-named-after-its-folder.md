---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: package
with: []
tightens: null
---

Every **package** of the **repository** is named after its **folder**.
A **package** in a **group folder** takes the group's **name** and its own **folder**'s,
`<group>-<folder>`.

## Why

A package named apart from its folder sends the reader of every import to look up where it lives,
and the same folder in two groups would give two packages one name.

## Examples

```text title="Avoid"
packages/invoices/typescript/   name: invoice-tools
packages/money/                 name: currency
```

```text title="Prefer"
packages/invoices/typescript/   name: invoices-typescript
packages/money/                 name: money
```
