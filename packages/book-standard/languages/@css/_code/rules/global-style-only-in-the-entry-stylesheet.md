---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: style}
with: [presentation]
tightens: null
---

Every global **style** sits in the **entry stylesheet** or in a **stylesheet** it imports for the whole **program**. Such **stylesheets** include those of the **reset layer**, a base **cascade layer** and the **theme**, and a global **style** is one that styles **elements** by their type outside a **component**'s scope, or the **document** as a whole.

## Why

A global style in a component's stylesheet reaches every screen, and changes whenever that component is or is not loaded.

## Examples

```css title="Avoid"
/* src/features/invoices/presentation/components/invoice-list/invoice-list.css */
@layer components {
  h2 {
    margin-block: 0;
  }

  .invoice-list {
    display: grid;
  }
}
```

```css title="Prefer"
/* src/styles/base.css */
@layer base {
  :where(h2) {
    margin-block: 0;
  }
}

/* src/features/invoices/presentation/components/invoice-list/invoice-list.css */
@layer components {
  .invoice-list {
    display: grid;
  }
}
```
