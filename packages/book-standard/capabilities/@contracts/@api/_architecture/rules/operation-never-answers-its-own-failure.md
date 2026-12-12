---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: answer
with: []
tightens: missing-refused-or-failed-answered-in-the-presentation
---

No **operation** of a served **API** answers a **failure** it raised or was returned.
Every such **failure** reaches the **error** **handler** the **composition root** registered,
which decides its **answer**.

## Why

An operation that answers its own failures gives them a shape of its own and may leave one unmasked,
and what each failure answers is then decided in as many places as there are operations.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
function showOrder(request, getOrder, context)
  try
    return ok(getOrder(parseGetOrderInput(request.params), context))
  catch OrderNotFoundError
    return failureAnswer({ code: "order.not-found" })
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order
function showOrder(request, getOrder, context)
  let input = parseGetOrderInput(request.params)

  return ok(getOrder(input, context))
```
