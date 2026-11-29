---
level: must
fact-type: value-has-measure
about: {role: value, concept: matching-pattern}
with: []
tightens: outside-input-matched-in-linear-time
---

No **pattern** that `RegExp` matches against **outside input** holds a nested or overlapping quantifier.

## Why

`RegExp` backtracks in every runtime and is never the matcher that never backtracks core allows, so a nested or overlapping quantifier, whose safe forms a reader cannot tell at a glance from the ones that explode, can backtrack on a crafted input for minutes and hold the event loop, and every other request with it.

## Examples

```ts title="Avoid"
const COUPON_CODE_PATTERN = /^([A-Z0-9]+-?)+$/;

const matchesCouponCode = (text: string): text is CouponCode => COUPON_CODE_PATTERN.test(text);
```

```ts title="Prefer"
const COUPON_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,30}[A-Z0-9]$/;

const matchesCouponCode = (text: string): text is CouponCode => COUPON_CODE_PATTERN.test(text);
```
