---
level: must
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: null
---

Every ARIA attribute's **name** in JSX is written hyphenated, as the DOM spells it, never in camelCase.

## Why

A camelCase ARIA prop is no attribute the browser knows, so assistive technology never sees the state it was meant to carry — WAI-ARIA.

It builds on `wcag-aa-conformance`.

## Examples

```tsx title="Avoid"
<button ariaExpanded={isOpen} ariaControls={menuId} onClick={toggle}>
  {t`Account`}
</button>
```

```tsx title="Prefer"
<button aria-expanded={isOpen} aria-controls={menuId} onClick={toggle}>
  {t`Account`}
</button>
```
