---
level: should
fact-type: participant-checks-artefact
about: {role: checked, concept: field}
with: []
tightens: null
---

Every **field** that shows an **error** is validated on every input, so the **error** clears as soon as the **value** is right.

## Why

A person whose error stays after the fix does not know it is fixed, and fixes it again.

## Examples

```pseudo title="Avoid"
TextField(
  label: "Email",
  name: "email",
  kind: Email,
  onLeave: function(value)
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
