---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: check}
with: []
tightens: null
---

Every **check** fails on a **catalogue message** whose straight apostrophe directly precedes a placeholder's brace or a plural's `#`. That holds for every **locale**'s **catalogue**, the **source catalogue** included.

## Why

Lingui hands every message to `@messageformat/parser`, whose one mode reads a straight apostrophe before a brace as the start of quoted text, so `l'{city}` shows `{city}` in that locale alone; a doubled `''` or a typographic `’` keeps the parameter.

It builds on `catalogue-apostrophe-never-escapes-a-parameter`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check:catalogue": "lingui extract --clean && lingui compile --strict"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check:catalogue": "lingui extract --clean && lingui compile --strict && ! grep -nE \"'[{#]\" src/locales/*/messages.po"
  }
}
```
