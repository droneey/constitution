---
level: must
fact-type: function-fails-with-failure
about:
  role: function
  concept: parse
with: []
tightens: null
---

When a **parse** fails, it names each problem by its **path**, never by the **value** it rejected. Exempt: a **path** that a **command-line argument** gave, named back on the **standard error** of the **process** that took it, with its control characters escaped.

## Why

A rejected value repeated in the failure carries what the sender sent into every log the failure reaches. A file's path the person typed is no secret, and naming it back on their own terminal tells them which of their files failed, as command-line programs do; its control characters are escaped so that it cannot drive their terminal.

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
