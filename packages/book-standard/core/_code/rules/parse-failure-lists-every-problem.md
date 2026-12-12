---
level: should
fact-type: function-fails-with-failure
about:
  role: function
  concept: parse
with: []
tightens: null
---

When a **parse** of a **value from outside** fails, it lists every problem at once,
as one **expected failure** whose details name every problem found.

## Why

A parse that stops at the first problem makes its caller fix and resend once for each.

## Examples

```pseudo title="Avoid"
throw new InvalidOrderError({  # stops at the first problem
  problems: [
    { path: "email",
      problem: "format" }
  ]
})
```

```pseudo title="Prefer"
throw new InvalidOrderError({
  problems: [
    { path: "email",
      problem: "format" },
    { path: "lines[0].quantity",
      problem: "below minimum" }
  ]
})
```
