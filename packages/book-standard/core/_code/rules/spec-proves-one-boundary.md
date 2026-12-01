---
level: should
fact-type: spec-proves-boundary
about:
  role: spec
  concept: spec
with: []
tightens: null
---

Every **spec** proves one **boundary**. All **code** the **boundary** uses is proven through that **spec**. Exempt: a **helper's spec** of its own, and the **code** of the **helper** it proves, for a **mutant** of the **helper** that its **boundary**'s **spec** does not kill.

## Why

A spec per file mirrors the layout, not the behaviour, and breaks when a helper moves while the behaviour stays, and a behaviour proven in two kinds of spec is read, run and updated twice for a bug either catches alone.

## Examples

```text title="Avoid"
place-order/
├── place-order.use-case
├── round-half-even.utils
├── clamp.utils
└── __tests__/
    ├── place-order.use-case.test
    ├── round-half-even.utils.test
    └── clamp.utils.test
```

```text title="Prefer"
place-order/
├── place-order.use-case
├── round-half-even.utils
├── clamp.utils
└── __tests__/
    └── place-order.use-case.test
```

```pseudo title="Avoid"
# __tests__/round-half-even.utils.test
test "should round 2.345 to 2.34"
  ...
# __tests__/place-order.use-case.test: no case reaches the rounding
```

```pseudo title="Prefer"
# __tests__/place-order.use-case.test
test "should round the total half to even when it ends in a half cent"
  ...
```
