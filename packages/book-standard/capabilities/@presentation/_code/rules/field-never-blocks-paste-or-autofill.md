---
level: must
fact-type: code-uses-value
about: {role: code, concept: field}
with: []
tightens: null
---

No **field** blocks pasting or autofill. A **field** accepts a **password** manager's filling, and a one-time code **field** accepts the code the **platform** offers.

## Why

Blocking them turns sign-in into a test of memory and pushes people to weaker passwords — WCAG 2.2, Accessible Authentication (Minimum).

## Examples

```pseudo title="Avoid"
TextField(
  label: "Password",
  name: "password",
  kind: Password,
  purpose: CurrentPassword,
  onPaste: function(event) event.cancel()
)
```

```pseudo title="Prefer"
TextField(
  label: "Password",
  name: "password",
  kind: Password,
  purpose: CurrentPassword
)
```
