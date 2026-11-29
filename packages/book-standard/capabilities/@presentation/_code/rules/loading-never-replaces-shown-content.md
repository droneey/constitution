---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: loading-indicator}
with: []
tightens: null
---

No reload replaces content a **screen** already shows with a **loading indicator**: the content stays in place while it reloads or the **screen** moves to its next state.

## Why

Content that blinks to a placeholder on every refresh reads as a failure, and the user loses their place.

## Examples

```pseudo title="Avoid"
when orders
  is Loading, Reloading then return LoadingIndicator()  # blanks the table on refresh
  is Failed then return ErrorNotice(error: orders.error, onRetry: orders.retry)
  is Loaded then return OrderTable(orders.data)
```

```pseudo title="Prefer"
when orders
  is Loading then return LoadingIndicator()
  is Failed then return ErrorNotice(error: orders.error, onRetry: orders.retry)
  is Reloading then return OrderTable(orders.data, isRefreshing: true)
  is Loaded then return OrderTable(orders.data)
```
