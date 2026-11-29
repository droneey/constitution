---
level: must
fact-type: call-carries-value
about: {role: call, concept: call}
with: [localization]
tightens: null
---

Every **call** that formats **text** for a **person** is given the **active locale**, never `undefined` in its place. These **calls** are every `toLocaleString`, `toLocaleDateString` and `toLocaleTimeString` **call** and every `Intl` formatter.

## Why

Without a locale these calls take the runtime's own, the server's or the device's, so a value is shown in a locale the user never chose.

## Examples

```ts title="Avoid"
export const formatPrice = (price: Money): string =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: price.currency }).format(
    Money.convertToDecimal(price),
  );
```

```ts title="Prefer"
export const formatPrice = (price: Money, locale: string): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: price.currency }).format(
    Money.convertToDecimal(price),
  );
```
