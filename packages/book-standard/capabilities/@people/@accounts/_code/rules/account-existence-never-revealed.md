---
level: must
fact-type: value-derived-from-value
about:
  role: derived
  concept: answer
with: []
tightens: null
---

No **answer** reveals whether an **account** exists: **sign-in** and recovery answer alike whether it exists or not, and sign-up tells that an address is taken only in a message sent to it. Exempt: a flow that asks for the **identifier** first, where the **product** records that it accepts this for its **users**' sake.

## Why

An answer that differs tells an attacker which addresses to attack, and a flow that asks for the identifier first gives some of it away.

## Examples

```text title="Avoid"
recover ana@shop.example
  -> We sent a reset link to
     ana@shop.example.

recover nobody@shop.example
  -> No account uses this email.
```

```text title="Prefer"
recover ana@shop.example
  -> If an account uses this email,
     a reset link is on its way.

recover nobody@shop.example
  -> If an account uses this email,
     a reset link is on its way.
```
