---
level: should
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: failure}
with: []
tightens: null
---

Every **failure** of a reload of data a **screen** already shows keeps that data shown, beside the **error**.

## Why

Data dropped on a failed reload blanks a screen that had something to show, and the person loses what they were reading to a passing fault.

## Examples

```pseudo title="Avoid"
function onReloadFailed(orders, error)
  return { status: Failed, error }  # drops the orders on screen
```

```pseudo title="Prefer"
function onReloadFailed(orders, error)
  if orders.status is Loaded then
    return { status: ReloadFailed, data: orders.data, error }

  return { status: Failed, error }
```
