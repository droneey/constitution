---
level: must
fact-type: name-opens-with-word
about: {role: name, concept: css-class}
with: []
tightens: null
---

No **CSS class** opens with a `max-*:` variant. A range is bounded after its minimum, as in `md:max-lg:`.

## Why

A class that opens with `max-*:` undoes a base style for the screens below it, so the styles of two ranges fight each other and the smallest screen is no longer the base the others widen.

It builds on `breakpoints-add-to-the-smallest-screen`.

## Examples

```tsx title="Avoid"
<nav className="flex max-md:flex-col">{links}</nav>
```

```tsx title="Prefer"
<nav className="flex flex-col md:flex-row">{links}</nav>
```
