---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: component-primitive}
with: []
tightens: primitive-passes-its-element-through
---

Every **component primitive** merges its **class list** with the caller's through `cn()`, the caller's last.

## Why

Classes joined without the merge both stay, so the caller's utility and the primitive's fight by their order in the stylesheet and the caller's may lose; the merge keeps the last of two classes of one group.

## Examples

```tsx title="Avoid"
export const Card = ({ className, ...props }: ComponentProps<'div'>): ReactElement => (
  <div className={`${className} rounded-lg bg-surface p-inset-md`} {...props} />
);
```

```tsx title="Prefer"
export const Card = ({ className, ...props }: ComponentProps<'div'>): ReactElement => (
  <div className={cn('rounded-lg bg-surface p-inset-md', className)} {...props} />
);
```
