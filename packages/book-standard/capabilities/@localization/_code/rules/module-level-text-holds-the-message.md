---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: text}
with: []
tightens: null
---

Every **text** defined at a **module**'s top level holds its **catalogue message**, never its translated result. Such **text** includes an option list and an **enumeration**'s labels, and is translated where it is shown.

## Why

A translation taken when the module loads keeps the locale of that moment, and a later switch of language misses it.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/list-orders
let sortOptions = [
  { value: NewestFirst, label: translate(messages.newestFirst, readCurrentLocale()) },  # fixed at load
  { value: OldestFirst, label: translate(messages.oldestFirst, readCurrentLocale()) }
]
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/list-orders
let sortOptions = [
  { value: NewestFirst, label: messages.newestFirst },
  { value: OldestFirst, label: messages.oldestFirst }
]

function translateSortOptions(locale)
  return sortOptions.map(function(option) { ...option, label: translate(option.label, locale) })
```
