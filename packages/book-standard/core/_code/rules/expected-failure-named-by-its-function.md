---
level: should
fact-type: code-declares-failure
about:
  role: code
  concept: function
with: []
tightens: null
---

Every **function** names in its **signature** each **expected failure** it can produce. It names it in the **signature**'s own **type** or in one named **type** of its **failures** beside it. An **expected failure** that no **signature** can name is named, with the condition it arises in, in the **documentation** of the **function** that produces it, whether the **function**'s **package** publishes it or not.

## Why

A caller handles only the failures it knows of, so a failure no signature names reaches a caller who never wrote a case for it, and where no signature and no compiler carry it, the documentation is the one place a caller inside the package or outside it learns of it.

## Examples

```pseudo title="Avoid"
function cancelOrder(input, context) -> Order
```

```pseudo title="Prefer"
type CancelOrderError = OrderNotFoundError | OrderAlreadyShippedError

function cancelOrder(input, context) -> Order | CancelOrderError
```
