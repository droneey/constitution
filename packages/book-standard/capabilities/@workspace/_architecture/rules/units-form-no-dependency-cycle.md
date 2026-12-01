---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: package
with: []
tightens: null
---

The **packages** of a **repository** form no cycle, neither in the dependencies their **manifests** declare nor in their **imports**.

## Why

Packages in a cycle cannot be built, released or versioned apart, so they are one package in disguise — the acyclic dependencies principle.

## Examples

```mermaid title="Avoid"
flowchart LR
  invoices["@shop/invoices"] --> money["@shop/money"]
  money --> invoices
```

```mermaid title="Prefer"
flowchart LR
  invoices["@shop/invoices"] --> money["@shop/money"]
```
