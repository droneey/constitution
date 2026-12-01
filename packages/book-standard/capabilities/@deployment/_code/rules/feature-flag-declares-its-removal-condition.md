---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: feature-flag
with: []
tightens: null
---

Every **feature flag**'s **declaration** records the condition for its removal. Once it serves one **value** everywhere, it is removed with the **branch** it no longer takes.

## Why

A flag whose end nobody wrote down is never known to have settled, so it stays, and the branches it guards are kept alive with it.

## Examples

```pseudo title="Avoid"
# infrastructure/config
let Flags = {
  oneStepCheckout: flag({ default: false })
}
```

```pseudo title="Prefer"
# infrastructure/config
let Flags = {
  oneStepCheckout: flag({
    default: false,
    removeWhen: "on in every market for 30 days with no rise in failed payments"
  })
}
```
