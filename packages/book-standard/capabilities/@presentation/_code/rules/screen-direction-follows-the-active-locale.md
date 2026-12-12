---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: screen
with:
- localization
tightens: null
---

Every **screen** declares the direction and the language of the **active locale** at its root,
for the **platform** to lay it out and read it aloud by,
a change of **locale** made without a reload included.

## Why

The platform lays out and pronounces a screen by its declared direction and language,
so a stale one draws a right-to-left locale backwards and reads it in the wrong voice.

## Examples

```pseudo title="Avoid"
function switchLocale(locale)
  call loadCatalogue(locale.tag)
  call setRootLanguage(locale.tag)   # Arabic drawn left to right
```

```pseudo title="Prefer"
function switchLocale(locale)
  call loadCatalogue(locale.tag)
  call setRootLanguage(locale.tag)
  call setRootDirection(locale.direction)
```
