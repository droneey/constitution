---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: code
with: []
tightens: null
---

All **code** that reaches its **users** is free of **debug output**, a breakpoint included,
other than a **diagnostic** written through the **diagnostic handles** at a level the **program**'s
**settings** can turn off.

## Why

A debug print left in code that reaches its users leaks what it prints to whoever reads the output,
and a breakpoint halts the program for a user who has no debugger.

## Examples

```pseudo title="Avoid"
function placeOrder(input, context)
  print("placeOrder input:", input)
  breakpoint()
  let order = Order.place(input.orderId, input.lines)
```

```pseudo title="Prefer"
function placeOrder(input, context)
  let order = Order.place(input.orderId, input.lines)
```
