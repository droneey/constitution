---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: task-a-person-waits-on}
with: []
tightens: null
---

Every **task a person waits on** past a bound the project sets shows how far it has come. It shows the share done, the current step or the time left, wherever the **program** knows it.

## Why

A wait with no progress gives the person no way to tell a slow task from a stuck one, so they give up on work about to finish.

## Examples

```pseudo title="Avoid"
when export
  is Running then return Busy(label: "Exporting invoices")
  is Done then return DownloadLink(export.file)
```

```pseudo title="Prefer"
when export
  is Running then return ProgressBar(
    label: "Exporting invoices",
    value: export.exportedCount,
    maximum: export.totalCount
  )
  is Done then return DownloadLink(export.file)
```
