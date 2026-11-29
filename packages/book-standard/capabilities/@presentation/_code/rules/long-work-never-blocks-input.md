---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: work}
with: []
tightens: null
---

No **work** an **interaction** starts that lasts past a bound the project sets blocks the next input. It runs after the **interaction**'s first response.

## Why

Work that holds the screen still swallows the next press, so the person thinks the program froze and presses again.

## Examples

```pseudo title="Avoid"
function onFilterChange(filter)
  setFilter(filter)
  setRows(sortAndGroup(allInvoices, filter))  # holds the screen for a second
```

```pseudo title="Prefer"
function onFilterChange(filter)
  setFilter(filter)

  runAfterNextPaint(function()
    setRows(sortAndGroup(allInvoices, filter)))
```
