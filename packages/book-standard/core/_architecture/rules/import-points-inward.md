---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: import}
with: []
tightens: null
---

Every **import** points **inward**, toward **stability**, in the order the layout gives, never the reverse way, an **import** made only for **types** included.

## Why

An outward import lets a volatile detail break a stable rule — the dependency rule.

## Examples

```mermaid title="Diagram"
flowchart LR
  entries[Entry files and root] --> presentation[Program's presentation]
  integrations[Integrations] --> presentation
  presentation --> composition[Composition]
  composition --> featurePresentation[Feature presentation]
  featurePresentation --> application[Feature application]
  application --> domain[Feature domain]
  domain --> kernel[Kernel]
  infrastructure[Adapter module] --> application
  presentation --> shared[Shared and libs]
  infrastructure --> shared
```
