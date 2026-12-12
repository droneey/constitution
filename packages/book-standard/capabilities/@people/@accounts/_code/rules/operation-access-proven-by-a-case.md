---
level: should
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: operation
with: []
tightens: null
---

Every **operation** an outside caller reaches has a **case** that calls it
as a caller its **access** refuses.
Such an **operation** is a route, an endpoint, a **subcommand** or a **tool**.
Exempt: an **operation** open to every caller, declared so where the **operation** is defined.

## Why

An operation that forgot its rule reads like every other in review,
and without a case that calls it as a refused caller it ships open.

It builds on `declared-failure-has-a-case`.

## Examples

```pseudo title="Avoid"
suite "POST /orders/:id/refund"
  test "should refund a paid order"
  test "should fail when the order has shipped"
```

```pseudo title="Prefer"
suite "POST /orders/:id/refund"
  test "should refund a paid order"
  test "should fail when the order has shipped"
  test "should refuse when the caller is a customer"
  test "should refuse when the caller is not signed in"
```
