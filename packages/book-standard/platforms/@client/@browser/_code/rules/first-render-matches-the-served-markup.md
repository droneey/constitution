---
level: should
fact-type: code-performs-effect
about: {role: code, concept: tab}
with: [presentation]
tightens: null
---

Every **tab**'s first render of prerendered markup, markup that a server or a build rendered before the **tab** ran, matches that markup. Until the **tab** has taken over the markup, nothing the render draws depends on what its prerender could not know or what changes between renders, such as the clock, chance, the **tab**'s **locale**, its time zone or its storage. Exempt: an attribute of the **document**'s root that a script sets before the first paint, such as the **theme mode** its **user** chose.

## Why

A first render that differs from the prerendered markup is thrown away and redrawn, which costs the speed rendering ahead was for and flashes content under its user.

## Examples

```tsx title="Avoid"
export const PlacedAt = ({ placedAt, locale }: PlacedAtProps): ReactElement => (
  <time dateTime={placedAt.toString()}>{placedAt.toLocaleString(locale)}</time> // the server's time zone, then the tab's
);
```

```tsx title="Prefer"
export const PlacedAt = ({ placedAt, locale, timeZone }: PlacedAtProps): ReactElement => (
  <time dateTime={placedAt.toString()}>{placedAt.toLocaleString(locale, { timeZone })}</time>
);
```
