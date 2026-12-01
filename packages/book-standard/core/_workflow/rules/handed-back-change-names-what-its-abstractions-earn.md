---
level: should
fact-type: activity-gives-knowledge
about:
  role: activity
  concept: hand-back
with: []
tightens: null
---

Every **hand-back** names the **present need** that earns each abstraction its **change** adds. Such abstractions include a **contract**, an **implementation** of it, a **value** with an **invariant**, a **type**, an **operation**, an **error** code, a level of indirection and a **helper**.

## Why

An agent adds structure more readily than it removes it, so an abstraction handed back without its need is read, kept and built on before anyone sees that nothing earns it.

## Examples

```text title="Avoid"
Done. Added the Payments port,
the card provider's adapter,
Money and a RetryPolicy.
```

```text title="Prefer"
Done. What each addition earns:
  Payments port: the boundary
    with the card provider
  card provider's adapter: the
    one implementation of it
  Money: the invariant that an
    amount keeps its currency
RetryPolicy earned nothing yet;
I left it out.
```
