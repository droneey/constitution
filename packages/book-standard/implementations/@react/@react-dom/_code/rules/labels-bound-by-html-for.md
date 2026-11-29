---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: control}
with: []
tightens: null
---

Every label names its **control** with `htmlFor`.

## Why

A label not bound to its control by `htmlFor` names it only while it wraps it, so a control moved out of its label reaches assistive technology without its name — WCAG 2.2, Name, Role, Value.

It builds on `every-control-has-an-accessible-name`.

## Examples

```tsx title="Avoid"
<>
  <label>{t`Coupon code`}</label>
  <input id={couponId} name="couponCode" />
</>
```

```tsx title="Prefer"
<>
  <label htmlFor={couponId}>{t`Coupon code`}</label>
  <input id={couponId} name="couponCode" />
</>
```
