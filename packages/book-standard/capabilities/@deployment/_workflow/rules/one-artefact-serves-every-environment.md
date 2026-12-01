---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: program
with: []
tightens: null
---

Every **program** the project itself runs or serves on a **host** runs as one **shipped artefact** in every **deployment environment**. That holds for a server, a worker and a scheduled job alike. Every **setting its host hands** the **program** that differs between **deployment environments** reaches the artefact from its **host**, never built into it.

## Why

An artefact made for each deployment environment is one nobody tested, and a setting built into it carries one deployment environment's values, its secrets among them, wherever it goes — the twelve-factor app.

## Examples

```mermaid title="Diagram"
flowchart LR
  build[Build once] --> artefact[shop 1.4.2]
  artefact --> staging[Staging]
  artefact --> production[Production]
  stagingSettings[Staging settings] --> staging
  productionSettings[Production settings] --> production
```
