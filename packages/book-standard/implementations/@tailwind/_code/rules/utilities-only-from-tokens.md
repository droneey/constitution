---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: class-list
with: []
tightens: null
---

Every Tailwind theme is wired to the **design tokens** alone, and every **class list** writes only their utilities. An arbitrary **value** is written only where it assigns a token's variable, under a **suppression**. One **theme block** resets every default scale with `--*: initial`, and every other is `inline`. A token whose **name** Tailwind already reads is declared in `@theme inline reference`. Every **custom property** an alias reads is declared on the root. `extendTailwindMerge` is given every namespace the theme defines. `dark:` follows the mode **selector** through `@custom-variant dark`. Every typography token reaches Tailwind as its `--text-<kind>-<step>` composite with its line height, letter spacing and weight, and each kind of **text** has a `--font-<kind>` alias of its family. Every **class list** that sets a **style** of **text** writes `text-<kind>-<step> font-<kind>`. No **class list** holds the important modifier, a viewport-width class such as `w-screen`, or `transition-all`.

## Why

A value outside the tokens follows no theme or mode, a default scale left in place makes stray utilities, a non-inline alias stops following a mode, and the banned classes slip past the stylesheet rules they break — Tailwind CSS v4 theme variables.

## Examples

```css title="Avoid"
@import 'tailwindcss';

@theme {
  --color-*: initial;
  --spacing-*: initial;
}

@theme {
  --spacing-inset-md: var(--space-inset-md);
  --text-body-md: var(--font-body-md-size);
  --leading-body-md: var(--font-body-md-line-height);
}
```

```css title="Prefer"
@import 'tailwindcss';
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));

@theme {
  --*: initial;
}

@theme inline {
  --spacing-inset-md: var(--space-inset-md);
  --text-body-md: var(--font-body-md-size);
  --text-body-md--line-height: var(--font-body-md-line-height);
  --text-body-md--letter-spacing: var(--font-body-md-letter-spacing);
  --text-body-md--font-weight: var(--font-body-md-weight);
  --font-body: var(--font-body-md-family);
}
```

```tsx title="Avoid"
<p className="mt-[13px] w-screen text-[#6b7280] transition-all">{t`Free shipping over $50`}</p>
```

```tsx title="Prefer"
<p className="mt-stack-sm w-full text-body-md font-body text-on-surface-muted">{t`Free shipping over $50`}</p>
```
