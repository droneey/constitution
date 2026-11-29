---
level: should
fact-type: code-declares-failure
about: {role: failure, concept: expected-failure}
with: []
tightens: null
---

Every **expected failure** that no **signature** can name is named, with the condition it arises in, in the **documentation** of the **function** that produces it, whether the **function**'s **package** publishes it or not.

## Why

A caller handles only the failures it knows of, and where no signature and no compiler carry them, the documentation is the one place a caller inside the package or outside it learns of them.

## Examples

```pseudo title="Avoid"
function cancelOrder(input, context)
  ...
```

```pseudo title="Prefer"
# Fails with OrderNotFoundError when no order has input.orderId,
# and with OrderNotCancellableError when the order has shipped.
function cancelOrder(input, context)
  ...
```
