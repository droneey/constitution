---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: end-to-end-spec}
with: []
tightens: unscannable-criterion-proven-where-it-renders
---

Each **screen** state a narrower **spec** renders is scanned in the browser only on the rules a simulated **document** cannot judge. The **end-to-end specs** scan each such state they reach once, through the shared **fixture**, on those rules, such as `color-contrast` and `target-size`.

## Why

A simulated document measures neither contrast over the real background nor the size of a target, so without a scan in the browser those failures ship unchecked, while a rule a narrower spec already judged proves nothing new when run again.

## Examples

```ts title="Avoid"
// Assert
await expect(page.getByRole('alert')).toHaveText('This coupon has expired');
```

```ts title="Prefer"
// Assert
await expect(page.getByRole('alert')).toHaveText('This coupon has expired');
await scanLayout(['color-contrast', 'target-size']);
```
