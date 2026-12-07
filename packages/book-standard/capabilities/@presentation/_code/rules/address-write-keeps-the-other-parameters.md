---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: screen-address
with: []
tightens: null
---

Every update of a **screen address** keeps every parameter it is not about, changing only the parameter it is for and those that change makes stale, such as the page of a list whose filter it changes.

## Why

A screen that changes its page must keep the filter another part of it set, or the link no longer reproduces the view the user built.

## Examples

```pseudo title="Avoid"
function goToPage(navigation, page)
  navigation.setQuery({ page })  # drops the status filter
```

```pseudo title="Prefer"
function goToPage(navigation, page)
  navigation.setQuery({ ...navigation.query, page })
```
