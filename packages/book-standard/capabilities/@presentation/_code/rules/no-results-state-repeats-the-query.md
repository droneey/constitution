---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: component}
with: []
tightens: null
---

Every **component**'s state with no results repeats the query that found none.

## Why

A person who cannot see what they searched for cannot tell a typo from an empty result.

## Examples

```pseudo title="Avoid"
EmptyState(
  title: "No results",
  action: Button(label: "Clear search", onPress: clearSearch)
)
```

```pseudo title="Prefer"
EmptyState(
  title: "No orders match \"" + query + "\"",
  action: Button(label: "Clear search", onPress: clearSearch)
)
```
