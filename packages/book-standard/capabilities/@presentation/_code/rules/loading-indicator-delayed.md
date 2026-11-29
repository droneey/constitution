---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: loading-indicator}
with: []
tightens: null
---

Every **loading indicator** of a data load appears only once the load outlasts a delay the project sets. A fast load then shows none.

## Why

Below about a second a wait needs no sign, and an indicator flashed for a fast load reads as a glitch.

## Examples

```pseudo title="Avoid"
component OrdersLoading()
  return Spinner()
```

```pseudo title="Prefer"
component OrdersLoading()
  let isLate = useElapsed(LOADING_INDICATOR_DELAY)

  return isLate ? Spinner() : <absent>
```
