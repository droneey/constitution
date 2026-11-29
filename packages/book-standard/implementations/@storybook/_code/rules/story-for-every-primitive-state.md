---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: component-primitive}
with: []
tightens: primitive-shown-whole-in-one-place
---

Every **component primitive** shows each variant and state in a **story** of its own, in `<name>.stories.tsx` beside it. Such states include disabled, loading, error, empty and long **text**. Each **story** can be shown in every **theme mode** through the **theme** global.

## Why

A state with no story is one a designer and a reviewer never see before it ships.

## Examples

```tsx title="Avoid"
// src/libs/ui/components/button.stories.tsx
export default { component: Button } satisfies Meta<typeof Button>;

export const Default: StoryObj<typeof Button> = { args: { children: 'Pay' } };
```

```tsx title="Prefer"
// src/libs/ui/components/button.stories.tsx
export default { component: Button, args: { children: 'Pay' } } satisfies Meta<typeof Button>;

export const Primary: StoryObj<typeof Button> = {};
export const Ghost: StoryObj<typeof Button> = { args: { variant: 'ghost' } };
export const Disabled: StoryObj<typeof Button> = { args: { disabled: true } };
export const Loading: StoryObj<typeof Button> = { args: { isPending: true } };
export const LongText: StoryObj<typeof Button> = {
  args: { children: 'Pay for the whole order now' },
};
```
