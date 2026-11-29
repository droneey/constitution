---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: code}
with: []
tightens: null
---

No **code** outside the **edge** imports a **module** of the **standard library** that holds an **effect**, one of ${parameter.effect-barred-imports}.

## Why

Each of these reaches the file system, the network, a process, randomness or the clock, so a unit of logic that imports one holds an effect no port shows, and its specs need the real effect or a patch of it.

## Examples

```py title="Avoid"
# src/shop/features/coupons/domain/coupon/transitions/coupon_transitions.py
import secrets


def issue_coupon(discount: Discount) -> Coupon:
    return Coupon(code=CouponCode(secrets.token_urlsafe(8)), discount=discount)
```

```py title="Prefer"
# src/shop/features/coupons/domain/coupon/transitions/coupon_transitions.py
def issue_coupon(code: CouponCode, discount: Discount) -> Coupon:
    return Coupon(code=code, discount=discount)
```
