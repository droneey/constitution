---
level: must
fact-type: code-performs-effect
about:
  role: effect
  concept: effect
with: []
tightens: null
---

Every **effect** of **production code** is held by the **edge**.
Every other **unit** reaches one only through a **port** its **adapters** implement,
and the **domain layer** reaches none.
No **unit** of **production code** outside the **edge** calls anything of a **library**
or of the **standard library** that holds an **effect**,
nor imports a **module** of `${parameter.effect-barred-imports}`.
Exempt: the **effect** of **writing** a **diagnostic** through the **diagnostic handles**,
of a **binding unit**'s timer that schedules its own **work**,
and of a **delivery unit**'s reading and **writing** through the input
and output its **calling framework** hands it,
such as a **request** and its reply or the streams of a **run**,
each with the **call** and the **import** it needs.

## Why

Logic that holds an effect answers differently from run to run,
so its specs need the real effect or a patch of it, run slowly and fail at random —
ports and adapters, and a functional core in an imperative shell.

## Examples

```pseudo title="Avoid"
# coupons/application/use-cases/commands/issue-coupon.use-case
function createIssueCoupon({ couponRepository })
  return function(input, context)
    let code = randomCode()

    call couponRepository.save(issue(input.couponId, code), context)
```

```pseudo title="Prefer"
# coupons/application/use-cases/commands/issue-coupon.use-case
function createIssueCoupon({ couponRepository, codeSource })
  return function(input, context)
    let code = codeSource.next()

    call couponRepository.save(issue(input.couponId, code), context)
```
