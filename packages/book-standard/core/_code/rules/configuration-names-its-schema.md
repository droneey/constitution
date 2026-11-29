---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: config-file}
with: []
tightens: null
---

While its reader accepts a **schema**, every **configuration file** names the **schema** its reader publishes.

## Why

A key misspelt or misplaced in a file with no schema is ignored by its tool in silence, and the setting it was meant to hold never applies.

## Examples

```text title="Avoid"
lint.json
{
  "linter": { "enabled": true }
}
```

```text title="Prefer"
lint.json
{
  "$schema": "https://lint.example.org/schemas/2.3.0/schema.json",
  "linter": { "enabled": true }
}
```
