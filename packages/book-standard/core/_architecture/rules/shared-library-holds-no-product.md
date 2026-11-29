---
level: should
fact-type: artefact-lies-in-artefact
about: {role: container, concept: library}
with: []
tightens: null
---

Every **library** that holds **code** run by **programs** of several products holds no product.

## Why

Code copied into each product drifts between the copies, and code kept beside a product can import that product.

## Examples

```mermaid title="Diagram"
flowchart LR
  money[Money library package] -->|imported by| shop[Shop product]
  money -->|imported by| billing[Billing product]
```
