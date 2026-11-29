---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: task-a-person-waits-on}
with: []
tightens: null
---

Every **task a person waits on** past a bound the project sets names what it is doing while it runs.

## Why

A wait with no name looks like a hang, and the person leaves or starts the work again.

## Examples

```pseudo title="Avoid"
when export
  is Running then return Spinner()
  is Done then return DownloadLink(export.file)
```

```pseudo title="Prefer"
when export
  is Running then return Busy(label: "Exporting invoices")
  is Done then return DownloadLink(export.file)
```
