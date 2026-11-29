---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: own-variant}
with: []
tightens: own-variants-one-typed-map
---

Every **component**'s **own variants** are one `cva` map, which types its **props** through `VariantProps`. No enum or union declares a **component variant**'s axis again.

## Why

A second declaration of an axis drifts from the map, so the props offer a variant the map no longer styles.

## Examples

```tsx title="Avoid"
type BadgeTone = 'neutral' | 'success' | 'danger';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-surface-muted text-on-surface',
  success: 'bg-success text-on-success',
  danger: 'bg-danger text-on-danger',
};
```

```tsx title="Prefer"
const badgeVariants = cva('inline-flex rounded-full px-inset-sm text-label-sm', {
  variants: {
    tone: {
      neutral: 'bg-surface-muted text-on-surface',
      success: 'bg-success text-on-success',
      danger: 'bg-danger text-on-danger',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;
```
