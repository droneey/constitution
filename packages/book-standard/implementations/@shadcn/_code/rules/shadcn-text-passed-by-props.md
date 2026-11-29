---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: text}
with: []
tightens: null
---

All the **text** **shadcn source** ships is replaced by a **prop** when the **source** arrives. Each **string** it ships — a screen reader's "Close" among them — is removed on arrival, and the **component** takes it by a **prop**.

## Why

The shipped strings are English and fixed, so a primitive that keeps them speaks one language whatever the program's locale.

It builds on `primitives-take-text-by-props`.

## Examples

```tsx title="Avoid"
<DialogPrimitive.Close data-slot="dialog-close" className="absolute end-inset-sm top-inset-sm">
  <XIcon aria-hidden />
  <span className="sr-only">Close</span>
</DialogPrimitive.Close>
```

```tsx title="Prefer"
<DialogPrimitive.Close data-slot="dialog-close" className="absolute end-inset-sm top-inset-sm">
  <XIcon aria-hidden />
  <span className="sr-only">{closeLabel}</span>
</DialogPrimitive.Close>
```
