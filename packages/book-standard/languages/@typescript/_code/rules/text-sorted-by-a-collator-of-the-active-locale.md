---
level: should
fact-type: value-compared-by-value
about: {role: value, concept: value}
with: [localization]
tightens: text-sorted-by-the-locale
---

Every list of **text** **values** a **person** reads is sorted by a collator of the **active locale**. It is sorted by `Intl.Collator` or `localeCompare` given that **locale**, never by the default sort, which orders by code unit.

## Why

The default sort puts `Z` before `a` and every accented letter after `z`, and a collator without a locale takes the runtime's.

## Examples

```ts title="Avoid"
export const sortCategoryNames = (names: readonly string[]): string[] => names.toSorted();
```

```ts title="Prefer"
export const sortCategoryNames = (names: readonly string[], locale: string): string[] =>
  names.toSorted(new Intl.Collator(locale).compare);
```
