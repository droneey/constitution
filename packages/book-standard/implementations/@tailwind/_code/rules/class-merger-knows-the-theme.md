---
level: must
fact-type: code-uses-value
about: {role: code, concept: class-merger}
with: []
tightens: null
---

The **class merger** knows every scale of the **theme**: `extendTailwindMerge` is given every namespace the **theme** defines.

## Why

With the default scales reset, the merger cannot tell a size from a colour of the theme and silently drops one of them.

## Examples

```ts title="Avoid"
// src/libs/ui/cn.ts
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
```

```ts title="Prefer"
// src/libs/ui/cn.ts
const merge = extendTailwindMerge({
  extend: {
    theme: {
      color: ['surface', 'surface-muted', 'on-surface', 'primary', 'on-primary'],
      spacing: ['inset-sm', 'inset-md', 'stack-sm', 'stack-md'],
      text: ['body-md', 'label-sm', 'title-md'],
      radius: ['control', 'card'],
    },
  },
});

export const cn = (...inputs: ClassValue[]): string => merge(clsx(inputs));
```
