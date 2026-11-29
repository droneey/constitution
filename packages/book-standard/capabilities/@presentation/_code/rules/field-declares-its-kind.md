---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: field}
with: []
tightens: null
---

Wherever the **platform** offers a way to declare it, every **field** declares the kind of **value** it takes. Such kinds include an email address, a number, a telephone number and a one-time code.

## Why

A field that hides its kind gets the wrong keyboard and no announcement of what it takes, so the person types on a keyboard made for something else.

## Examples

```pseudo title="Avoid"
TextField(label: "Email", name: "email")
TextField(label: "Quantity", name: "quantity")
TextField(label: "Sign-in code", name: "code")
```

```pseudo title="Prefer"
TextField(label: "Email", name: "email", kind: Email)
TextField(label: "Quantity", name: "quantity", kind: Number)
TextField(label: "Sign-in code", name: "code", kind: OneTimeCode)
```
