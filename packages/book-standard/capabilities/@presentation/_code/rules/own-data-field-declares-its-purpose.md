---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: field}
with: []
tightens: null
---

Wherever the **platform** offers a way to, every **field** of the **person**'s own data declares its purpose. Such data includes their name, their postal address and their email.

## Why

A field that hides its purpose cannot be filled in by the device, and the person types by hand what it already knows — WCAG 2.2, Identify Input Purpose.

## Examples

```pseudo title="Avoid"
TextField(label: "Full name", name: "fullName")
TextField(label: "Street", name: "street")
TextField(label: "Postal code", name: "postalCode")
```

```pseudo title="Prefer"
TextField(label: "Full name", name: "fullName", purpose: FullName)
TextField(label: "Street", name: "street", purpose: StreetAddress)
TextField(label: "Postal code", name: "postalCode", purpose: PostalCode)
```
