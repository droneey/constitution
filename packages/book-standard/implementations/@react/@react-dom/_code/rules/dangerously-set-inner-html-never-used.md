---
level: must
fact-type: code-uses-value
about: {role: code, concept: code}
with: []
tightens: null
---

No **code** sets `dangerouslySetInnerHTML`.

## Why

It writes a string into the DOM as markup, past React's escaping, so a script hidden in the string runs in the user's page.

It builds on `raw-html-never-reaches-the-dom`.

## Examples

```tsx title="Avoid"
<div dangerouslySetInnerHTML={{ __html: product.description }} />
```

```tsx title="Prefer"
<Markdown>{product.description}</Markdown>
```
