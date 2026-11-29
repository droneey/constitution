---
level: must
fact-type: code-makes-call
about: {role: code, concept: form}
with: []
tightens: null
---

Every **form** ignores a repeated submit while one is in flight.

## Why

A second submit sends the order twice, or races the first and shows the result of neither.

## Examples

```pseudo title="Avoid"
function onSubmit(order)
  call placeOrder(order)
```

```pseudo title="Prefer"
let [isSubmitting, setIsSubmitting] = state(false)

function onSubmit(order)
  if isSubmitting then
    return

  setIsSubmitting(true)

  try
    call placeOrder(order)
  finally
    setIsSubmitting(false)
```
