---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: catalogue-message}
with: []
tightens: null
---

Every **catalogue message** missing in the **active locale** falls back along the **locale**'s chain, never showing its key. The chain runs from the **locale** to its parent and then to the **source** language, such as pt-BR, then pt, then the **source**.

## Why

A raw key on screen tells the user nothing, while the nearest language usually does.

## Examples

```pseudo title="Avoid"
# presentation/locale/find-text
function findText(key, locale)
  return catalogues[locale][key] ?? key  # shows "cart.emptyTitle"
```

```pseudo title="Prefer"
# presentation/locale/find-text
function findText(key, locale)
  for candidate in [locale, getParent(locale), sourceLocale]
    let text = catalogues[candidate][key]

    if text is not <absent> then
      return text
```
