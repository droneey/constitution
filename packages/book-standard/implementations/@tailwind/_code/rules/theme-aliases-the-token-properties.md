---
level: must
fact-type: artefact-named-after-artefact
about: {role: named, concept: custom-property}
with: [design-system]
tightens: custom-property-spells-its-token
---

Every alias of Tailwind's **theme** sits in Tailwind's own namespace and reads the **custom property** of its **design token** of the **design system**, and that **custom property** keeps the **design token**'s **name**.

## Why

A token renamed for Tailwind has two names, one in its source and one in the browser, and Tailwind reads a token's name in another namespace as its own, as it reads any `--font-*` as a family.

## Examples

```css title="Avoid"
@theme inline {
  --inset-md: var(--space-inset-md);
  --spacing-stack-sm: 0.5rem;
}
```

```css title="Prefer"
@theme inline {
  --spacing-inset-md: var(--space-inset-md);
  --spacing-stack-sm: var(--space-stack-sm);
}
```
