---
level: must
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: component
with: []
tightens: null
---

No **component** re-creates a **component primitive**'s markup. One that needs it composes the **component primitive**. Nor is a **component** installed as **source** where the **program**'s own **components** already hold an equivalent.

## Why

Each re-created component primitive is a second version that drifts in look and behaviour, and in accessibility first — DRY.

## Examples

```pseudo title="Avoid"
component CouponForm({ onApply })
  return Row(
    TextField(label: "Coupon code", name: "coupon"),
    Pressable(
      onPress: onApply,
      style: { background: tokens.color.action, padding: tokens.space.md },
      Text("Apply coupon")
    )
  )
```

```pseudo title="Prefer"
component CouponForm({ onApply })
  return Row(
    TextField(label: "Coupon code", name: "coupon"),
    Button(label: "Apply coupon", onPress: onApply)
  )
```
