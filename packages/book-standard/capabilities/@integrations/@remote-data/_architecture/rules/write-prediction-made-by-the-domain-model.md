---
level: must
fact-type: code-calls-code
about: {role: caller, concept: query-library}
with: []
tightens: null
---

Where the **binding units** keep the **remote-data cache**, their **query library** predicts a **remote-data write**'s outcome only by the **domain model**'s pure **functions**. Such **functions** include a **checked constructor** and a **derived value**.

## Why

A prediction written by hand beside the domain model copies its rules, so it is proven by no spec of the domain and shows the user an outcome the domain model would not give.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/commands/add-line
predict: function(cart, input)
  return {
    ...cart,
    lines: [...cart.lines, input.line],
    totalCents: cart.totalCents + input.line.priceCents  # ignores the quantity
  }
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/add-line
predict: function(cart, input)
  return addLine(cart, input.line)
```
