---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: overlay}
with: []
tightens: null
---

Every **overlay** that holds focus is left by Escape or by its own close **control**.

## Why

A person whose focus is caught in a layer with no way out can use nothing else on the screen, and Escape is the way out such a person tries first — WCAG 2.2, No Keyboard Trap.

## Examples

```pseudo title="Avoid"
Dialog({ isOpen, isDismissible: false }, [   # Escape does nothing, no close control
  DialogTitle("Add a coupon"),
  CouponForm({ onApply: applyCoupon })
])
```

```pseudo title="Prefer"
Dialog({ isOpen, onClose: closeCoupon }, [
  DialogTitle("Add a coupon"),
  CouponForm({ onApply: applyCoupon }),
  DialogClose("Cancel")
])
```
