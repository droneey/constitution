---
level: should
fact-type: participant-writes-artefact
about:
  role: writer
  concept: agent
with: []
tightens: null
---

When a **behaviour** is described before it is built, every **agent** writes its **cases** and **doctests**, and the setup the **cases** share, ahead of its **code**, from the **description**.

## Why

Tests an agent writes after its own code prove what was built, its mistakes included, instead of what was asked — test-first development.

## Examples

```text title="Avoid"
Described: "a paid order can be refunded"
1. write refundOrder
2. write "should refund the order when it is paid"
   from what refundOrder does
   PASS
```

```text title="Prefer"
Described: "a paid order can be refunded"
1. write "should refund the order when it is paid"
   from the description
   FAIL  refundOrder does not exist
2. write refundOrder
   PASS
```
