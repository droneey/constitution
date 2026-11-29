---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: aggregate}
with: []
tightens: null
---

Every **aggregate** of the **domain model** is changed only through a **use case**. Its **aggregate transitions** are called only by a **use case** or by a **domain service** a **use case** calls. Exempt: a change or a **call** that a **spec** or its **fixtures** makes.

## Why

A change made outside a use case is neither checked against the store, saved nor announced, and the caller that made it holds a state no one else sees. One use case may change several aggregates of its feature, and a spec and its fixtures call what they prove or build.

## Examples

```mermaid title="Diagram"
flowchart LR
  useCase[Use case of the feature] --> moves[cancel, ship]
  service[Domain service it calls] --> moves
  repository[Repository adapter] --> rebuild[restore]
  queries[Queries adapter] --> rebuild
  moves --> transitions[Order transitions]
  rebuild --> root[Order root, beside its data]
```
