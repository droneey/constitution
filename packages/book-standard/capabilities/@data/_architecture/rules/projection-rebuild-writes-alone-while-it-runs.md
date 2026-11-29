---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: projection-rebuild}
with: []
tightens: null
---

While a **projection's rebuild** runs, it alone writes the **projection** it builds, and its **reaction**'s **events** for that **projection** wait, in order, until it is done.

## Why

An event written into a projection the rebuild has not yet reached finds nothing to change, and the rebuild then writes the state it loaded before that event, so the projection misses the change for good.

## Examples

```text title="Avoid"
rebuild of order summaries
  10:00  rebuild starts
  10:02  OrderShipped of order 41 written by
         the reaction: no row yet, nothing changed
  10:05  rebuild writes order 41 as loaded
         at 10:00, still placed
```

```text title="Prefer"
rebuild of order summaries
  10:00  rebuild starts; the reaction's
         events wait in order
  10:02  OrderShipped of order 41 waits
  10:05  rebuild writes order 41 as loaded
         at 10:00, still placed
  10:20  rebuild done; OrderShipped of
         order 41 written, shipped
```
