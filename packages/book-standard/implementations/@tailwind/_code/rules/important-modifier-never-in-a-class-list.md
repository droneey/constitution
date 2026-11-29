---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: class-list}
with: []
tightens: null
---

No **class list** uses the important modifier, `px-0!` or `!px-0`.

## Why

The modifier writes an `!important` declaration the stylesheet rule never sees, so a class list overrides the cascade while the rule against `!important` passes.

It builds on `declaration-never-important`.

## Examples

```tsx title="Avoid"
<Button className="px-0! text-on-surface-muted">{t`Skip`}</Button>
```

```tsx title="Prefer"
<Button variant="ghost" size="compact">{t`Skip`}</Button>
```
