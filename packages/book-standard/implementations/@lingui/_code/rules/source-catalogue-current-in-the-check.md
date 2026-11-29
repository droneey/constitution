---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: check}
with: []
tightens: null
---

Every **check** extracts the **source** **locale**'s **catalogue** and fails when it differs from the one committed.

## Why

A message missing from the committed catalogue reaches a user's screen untranslated.

It builds on `source-catalogue-ships-with-its-code`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check:catalogue": "lingui compile --strict"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check:catalogue": "lingui extract --clean && git diff --exit-code -- src/locales/en/messages.po"
  }
}
```
