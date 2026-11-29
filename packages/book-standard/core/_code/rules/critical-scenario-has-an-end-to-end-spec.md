---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: critical-scenario}
with: []
tightens: null
---

Every **critical scenario** of `PROJECT.md` has one **end-to-end spec**.

## Why

A critical scenario proven only in its parts breaks where the parts meet — the test pyramid.

## Examples

```text title="Scenarios"
PROJECT.md: critical scenarios       tests/e2e/
1. A customer checks out a cart  →   check-out-a-cart.e2e.test
2. A clerk refunds an order      →   refund-an-order.e2e.test
3. A customer tracks a parcel    →   track-a-parcel.e2e.test
```
