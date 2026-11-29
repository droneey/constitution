---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: story}
with: []
tightens: null
---

Every **story** whose state a **component** **spec** also renders is scanned only on the rules a simulated **document** cannot judge. It is scanned in the browser it renders in, on those rules, such as `color-contrast` and `target-size`.

## Why

A component spec's simulated document passes contrast and target size whatever the screen shows, so without the story's scan in a real browser the failure ships, while a rule the spec already judged proves nothing new when run again.

It builds on `unscannable-criterion-proven-where-it-renders`.

## Examples

```tsx title="Avoid"
// coupon-field.stories.tsx
export const Expired: StoryObj<typeof CouponField> = {
  args: { failure: 'expired' }, // the spec renders it too, yet every rule runs again
};
```

```tsx title="Prefer"
// coupon-field.stories.tsx
export const Expired: StoryObj<typeof CouponField> = {
  args: { failure: 'expired' },
  parameters: {
    a11y: { options: { runOnly: { type: 'rule', values: ['color-contrast', 'target-size'] } } },
  },
};
```
