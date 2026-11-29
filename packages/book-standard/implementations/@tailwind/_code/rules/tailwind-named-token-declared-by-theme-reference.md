---
level: must
fact-type: artefact-named-after-artefact
about: {role: named, concept: custom-property}
with: [design-system]
tightens: custom-property-spells-its-token
---

Every **design token** of the **design system** whose **name** already is one Tailwind reads is named as itself, as a **custom property**, in a **theme block** written `@theme inline reference`.

## Why

An alias of a name Tailwind already reads would read itself, a cycle that voids the value; Tailwind's parser accepts the `reference` option of `@theme` though its documentation lists only `inline` and `static` (tailwindcss, `parseThemeOptions` in `src/index.ts`), so the form is checked again at each major release.

## Examples

```css title="Avoid"
@theme inline {
  --color-surface: var(--color-surface);
  --color-on-surface: var(--color-on-surface);
}
```

```css title="Prefer"
@theme inline reference {
  --color-surface: var(--color-surface);
  --color-on-surface: var(--color-on-surface);
}
```
