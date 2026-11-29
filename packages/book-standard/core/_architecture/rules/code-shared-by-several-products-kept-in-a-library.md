---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: code}
with: []
tightens: null
---

All **code** run by **programs** of several products that knows nothing of those products lives in a **library** of its own.

## Why

Code copied into each product drifts between the copies, and code kept beside a product can import that product.

## Examples

```mermaid title="Diagram"
flowchart LR
  money[Money library package] -->|imported by| shop[Shop product]
  money -->|imported by| billing[Billing product]
```
