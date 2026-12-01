---
level: must
fact-type: function-fails-with-failure
about:
  role: function
  concept: parse
with: []
tightens: null
---

When a **parse** fails, it names each problem by its **path**, never by the **value** it rejected.

## Why

A rejected value repeated in the failure carries what the sender sent into every log the failure reaches.

## Examples

```pseudo title="Avoid"
throw new InvalidSignupError({
  problems: [
    { path: "email", problem: "'bob@' is not an email" },
    { path: "iban", problem: "'DE89 3704 0044' is too short" },
  ]
})
```

```pseudo title="Prefer"
throw new InvalidSignupError({
  problems: [
    { path: "email", problem: "format" },
    { path: "iban", problem: "too short" },
  ]
})
```
