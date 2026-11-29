---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: component-primitive}
with: []
tightens: null
---

Every **component primitive** built from **shadcn source** marks itself and each of its parts with `data-slot`, named after the part.

## Why

A part with no slot is reached by a class written for it or by its place in the markup, which breaks when the markup changes.

## Examples

```tsx title="Avoid"
export const CardHeader = ({ className, ...props }: ComponentProps<'div'>): ReactElement => (
  <div className={cn('grid gap-stack-sm', className)} {...props} />
);
```

```tsx title="Prefer"
export const CardHeader = ({ className, ...props }: ComponentProps<'div'>): ReactElement => (
  <div data-slot="card-header" className={cn('grid gap-stack-sm', className)} {...props} />
);
```
