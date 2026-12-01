---
level: should
fact-type: occurrence-precedes-occurrence
about:
  role: earlier
  concept: refusal
with: []
tightens: null
---

No recorded **refusal of processing consent** is asked about again within the period the project sets. Exempt: a change of the purposes, which asks again sooner.

## Why

Asking again after a refusal wears the person down into a processing consent that is not free, and France's CNIL recommends six months.

## Examples

```pseudo title="Avoid"
# presentation/consent/check-is-ask-due
function checkIsAskDue(visitor)
  return not visitor.hasConsented  # asked again on every visit after a refusal
```

```pseudo title="Prefer"
# presentation/consent/check-is-ask-due
function checkIsAskDue(visitor, now)
  let refusal = visitor.lastRefusal

  if refusal is <absent> or refusal.purposes != currentPurposes then
    return not visitor.hasConsented

  return now - refusal.madeAt >= askAgainAfterRefusal
```
