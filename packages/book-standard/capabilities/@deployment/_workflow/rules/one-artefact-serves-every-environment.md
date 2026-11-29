---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: program}
with: []
tightens: null
---

Every **program** the project itself runs or serves on a **host** runs as one **shipped artefact** in every **deployment environment**. Such a **program** is, for instance, a server, a worker or a scheduled job.

## Why

An artefact made for each deployment environment is one nobody tested — the twelve-factor app.

## Examples

```mermaid title="Diagram"
flowchart LR
  build[Build once] --> artefact[shop 1.4.2]
  artefact --> staging[Staging]
  artefact --> production[Production]
  stagingSettings[Staging settings] --> staging
  productionSettings[Production settings] --> production
```
