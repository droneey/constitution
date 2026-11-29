---
level: should
fact-type: code-uses-value
about: {role: code, concept: class-list}
with: []
tightens: null
---

Every **cascading variant** is resolved in **class lists** by a `@custom-variant` or by the `in-data-*` variant.

## Why

A descendant that reads its ancestor's attribute through an arbitrary selector repeats the attribute's spelling in every class list, and the next change of the attribute misses one of them.

It builds on `cascading-variant-by-data-attribute`.

## Examples

```tsx title="Avoid"
<Card data-density={density}>
  <CardTitle className="text-title-md [[data-density=compact]_&]:text-title-sm" />
</Card>
```

```tsx title="Prefer"
<Card data-density={density}>
  <CardTitle className="text-title-md in-data-[density=compact]:text-title-sm" />
</Card>
```
