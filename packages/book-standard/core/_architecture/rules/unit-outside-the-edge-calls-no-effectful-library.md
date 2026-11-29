---
level: must
fact-type: code-calls-code
about: {role: caller, concept: unit}
with: []
tightens: null
---

No **unit** outside the **edge** calls anything of a **library** or of the **standard library** that holds an **effect**. Nor does it import a **module** of ${parameter.effect-barred-imports}. Exempt: a **call** that writes a **diagnostic** through the **diagnostic handles**, a **binding unit**'s **call** to a timer that schedules its own **work**, and a **delivery unit**'s **call** that reads or writes through the input and output its **calling framework** hands it, such as a **request** and its reply or the streams of a **run**, each with the **import** it needs.

## Why

Logic that holds an effect answers differently from run to run, so its specs need the real effect or a patch of it, run slowly and fail at random — ports and adapters, and a functional core in an imperative shell.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository })
  return function(input, context)
    let placedAt = Date.now()
    ...
```

```pseudo title="Avoid"
# orders/application/use-cases/queries/export-orders.use-case
import { writeFile } from "file-system"
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository, clock })
  return function(input, context)
    let placedAt = clock.readTime()
    ...
```
