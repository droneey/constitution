---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: document}
with: [localization]
tightens: null
---

Every **document**'s root `lang` follows the **active locale**, a change of **locale** made without a reload included.

## Why

Assistive technology pronounces the text by the declared language, so a stale `lang` reads the new locale with the old one's rules.

## Examples

```ts title="Avoid"
export const switchLocale = async (locale: Locale): Promise<void> => {
  await loadCatalogue(locale.tag);
  document.documentElement.dir = locale.direction;
}; // <html lang> still names the old locale
```

```ts title="Prefer"
export const switchLocale = async (locale: Locale): Promise<void> => {
  await loadCatalogue(locale.tag);
  document.documentElement.lang = locale.tag;
  document.documentElement.dir = locale.direction;
};
```
