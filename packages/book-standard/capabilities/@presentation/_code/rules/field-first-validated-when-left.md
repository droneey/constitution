---
level: should
fact-type: participant-checks-artefact
about: {role: checked, concept: field}
with: []
tightens: null
---

Every **field** is first validated when it is left or its **form** is submitted, never while it is first typed in.

## Why

A person told off while still typing learns to ignore the message.

## Examples

```pseudo title="Avoid"
TextField(
  label: "Email",
  name: "email",
  kind: Email,
  onChange: function(value)
    setError(checkField(signUpSchema, "email", value))
)
```

```pseudo title="Prefer"
TextField(
  label: "Email",
  name: "email",
  kind: Email,
  onLeave: function(value)
    setError(checkField(signUpSchema, "email", value)),
  onChange: function(value)
    if error is not <absent> then
      setError(checkField(signUpSchema, "email", value))
)
```
