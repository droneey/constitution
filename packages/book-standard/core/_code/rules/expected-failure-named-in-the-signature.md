---
level: should
fact-type: code-declares-failure
about: {role: code, concept: function}
with: []
tightens: null
---

Every **function** names each **expected failure** it can produce in its **signature**, in the **signature**'s own **type** or in one named **type** of its **failures** beside it.

## Why

A failure no signature names reaches a caller who never wrote a case for it.

## Examples

```pseudo title="Avoid"
function cancelOrder(input, context) -> Order
```

```pseudo title="Prefer"
type CancelOrderError = OrderNotFoundError | OrderAlreadyShippedError

function cancelOrder(input, context) -> Order | CancelOrderError
```
