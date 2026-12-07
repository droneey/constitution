---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: theme-block
with: []
tightens: null
---

Every **theme block** gives each utility of the **design tokens** its token's variable alone, and every one but the reset of the default scales is `inline`. A token whose **name** Tailwind already reads is declared in `@theme inline reference`. Every **custom property** an alias reads is declared on the root. `extendTailwindMerge` is given every namespace the theme defines. `dark:` follows the mode **selector** through `@custom-variant dark`. Every typography token reaches Tailwind as its `--text-<kind>-<step>` composite with its line height, letter spacing and weight, and each kind of **text** has a `--font-<kind>` alias of its family.

## Why

A utility given a value outside the tokens follows no theme or mode, a non-inline alias stops following a mode, and a namespace the merge does not know lets two classes of one property fight by their order in the stylesheet — Tailwind CSS v4 theme variables.

## Examples

```css title="Avoid"
@import 'tailwindcss';

@theme {
  --spacing-inset-md: var(--space-inset-md);
  --text-body-md: var(--font-body-md-size);
  --leading-body-md: var(--font-body-md-line-height);
}
```

```css title="Prefer"
@import 'tailwindcss';
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));

@theme inline {
  --spacing-inset-md: var(--space-inset-md);
  --text-body-md: var(--font-body-md-size);
  --text-body-md--line-height: var(--font-body-md-line-height);
  --text-body-md--letter-spacing: var(--font-body-md-letter-spacing);
  --text-body-md--font-weight: var(--font-body-md-weight);
  --font-body: var(--font-body-md-family);
}
```
