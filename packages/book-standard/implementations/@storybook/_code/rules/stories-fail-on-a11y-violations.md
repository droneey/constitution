---
level: must
fact-type: case-exercises-value
about:
  role: value
  concept: interface-state
with: []
tightens: rendered-state-scanned-for-accessibility-once
---

Every **interface state** a **story** renders that no **component** **spec** renders is scanned in
that **story**, and any violation fails the **check**.
The project sets the scan to fail, with `parameters.a11y.test: 'error'`,
and the **check** runs the **stories** as tests.
A **story** whose **interface state** a **component** **spec** also renders is scanned in its
browser only on the rules a simulated **document** cannot judge, such as `color-contrast` and
`target-size`.
A **screen**'s **spec** leaves a state a **story** renders to that **story**'s scan.

## Why

A violation that only warns is ignored and ships,
and a state no component spec scans reaches the person who cannot use it before any tool does;
the scan fails a story only when the stories run as tests.

## Examples

```ts title="Avoid"
// .storybook/preview.ts
export default {
  parameters: { a11y: { test: 'todo' } },
} satisfies Preview;
```

```ts title="Prefer"
// .storybook/preview.ts
export default {
  parameters: { a11y: { test: 'error' } },
} satisfies Preview;
```
