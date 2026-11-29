---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: document}
with: [localization]
tightens: null
---

Every **document**'s root `dir` follows the **active locale**'s direction, a change of **locale** made without a reload included.

## Why

The browser lays out the page by the declared direction, so a stale `dir` draws a right-to-left locale backwards.

## Examples

```ts title="Avoid"
export const switchLocale = async (locale: Locale): Promise<void> => {
  await loadCatalogue(locale.tag);
  document.documentElement.lang = locale.tag;
}; // Arabic drawn left to right
```

```ts title="Prefer"
export const switchLocale = async (locale: Locale): Promise<void> => {
  await loadCatalogue(locale.tag);
  document.documentElement.lang = locale.tag;
  document.documentElement.dir = locale.direction;
};
```
