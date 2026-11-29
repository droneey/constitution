---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: loading-indicator}
with: []
tightens: null
---

Every **loading indicator** of a data load stays, once shown, for a minimum the project sets, so it never flashes.

## Why

An indicator that vanishes a moment after it appears reads as a glitch and makes the screen feel slower than it is.

## Examples

```pseudo title="Avoid"
let isSpinnerShown = useDelayedFlag(orders.status is Loading, {
  delay: LOADING_INDICATOR_DELAY
})
```

```pseudo title="Prefer"
let isSpinnerShown = useDelayedFlag(orders.status is Loading, {
  delay: LOADING_INDICATOR_DELAY,
  minimumShown: LOADING_INDICATOR_MINIMUM
})
```
