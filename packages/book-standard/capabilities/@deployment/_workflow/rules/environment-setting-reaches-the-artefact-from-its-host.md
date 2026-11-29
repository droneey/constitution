---
level: must
fact-type: artefact-reaches-artefact
about: {role: reached, concept: shipped-artefact}
with: []
tightens: null
---

Every **setting its host hands** the **program** that differs between **deployment environments** reaches the **shipped artefact** from its **host**, never built into it.

## Why

A setting built into an artefact carries one deployment environment's values, its secrets among them, wherever the artefact goes — the twelve-factor app.

## Examples

```text title="Avoid"
build shop 1.4.2 for production
  built in   API_URL = https://api.shop.example
             PAYMENTS_KEY = (production key)
```

```text title="Prefer"
build shop 1.4.2
  built in   no setting

deploy shop 1.4.2 to production
  host hands API_URL, PAYMENTS_KEY
```
