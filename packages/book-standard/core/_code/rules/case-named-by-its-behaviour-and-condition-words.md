---
level: should
fact-type: name-opens-with-word
about:
  role: name
  concept: case-name
with: []
tightens: null
---

Every **case name** gives its **behaviour** after the **behaviour word**,
`${parameter.behaviour-word}`, then, where it depends on one,
its condition after the **condition word**, `${parameter.condition-word}`.
The **case name** opens with the **behaviour word**.

## Why

A case named otherwise fails without saying which behaviour broke or under what condition,
so every failure is opened before it is understood.

## Examples

```pseudo title="Avoid"
suite "OrderServiceTests"
  test "cancel"
  test "cancel 2"
  test "test refund"
```

```pseudo title="Prefer"
suite "cancelOrder"
  test "should cancel a draft order"
  test "should refund when it is paid"
  test "should fail when it has shipped"
```
