---
level: should
fact-type: processing-consent-allows-processing
about:
  role: consent
  concept: processing-consent
with: []
tightens: null
---

**Processing consent** is asked only for a **processing** that the law that binds the **product** subjects to it. Such **processing** includes storing on or reading from the device what the service the **person** asked for does not need, tracking across sites and advertising. Exempt: a purpose whose basis in the **inventory** is **processing consent**, chosen by the **product** though that law offers another.

## Why

A request for processing consent the law does not ask wears people down into clicking through every request, the ones that matter included.

## Examples

```text title="Avoid"
Allow these?
  [ ] Session cookie that keeps your cart
  [ ] Analytics
  [Accept]  [Refuse]
```

```text title="Prefer"
Allow these?
  [ ] Analytics
  [Accept]  [Refuse]
```
