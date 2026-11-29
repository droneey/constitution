---
level: must
fact-type: code-uses-value
about: {role: code, concept: class-list}
with: []
tightens: null
---

Every **class list** writes logical sides, never physical ones. The physical-side utilities, such as `ml-`, `pr-`, `left-`, `text-left`, `border-l` and `rounded-l`, give way to the logical ones, such as `ms-`, `pe-`, `start-` and `text-start`. Exempt: a **class list** on numbers, media **controls** and logos, which keep their direction.

## Why

A physical side stays where it is when a language written right to left reverses the line, so the layout breaks there unless a second set of classes undoes it, while a logical side costs nothing in a program whose every language runs left to right.

It builds on `inline-side-written-logically`.

## Examples

```tsx title="Avoid"
<li className="ml-inset-md border-l pl-inset-sm text-left">{item.name}</li>
```

```tsx title="Prefer"
<li className="ms-inset-md border-s ps-inset-sm text-start">{item.name}</li>
```
