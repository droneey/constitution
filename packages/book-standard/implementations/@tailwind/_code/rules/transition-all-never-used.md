---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: class-list}
with: []
tightens: null
---

No **class list** or `@apply` holds `transition-all`.

## Why

`transition-all` animates every property that changes, so a change nobody meant to animate is animated, layout ones included, while the other transition utilities each name theirs.

It builds on `transition-names-its-properties`.

## Examples

```tsx title="Avoid"
<button className="bg-primary transition-all duration-fast hover:bg-primary-hover">
  {t`Pay`}
</button>
```

```tsx title="Prefer"
<button className="bg-primary transition-colors duration-fast hover:bg-primary-hover">
  {t`Pay`}
</button>
```
