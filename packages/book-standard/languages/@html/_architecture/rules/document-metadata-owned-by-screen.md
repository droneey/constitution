---
level: should
fact-type: code-declares-declaration
about:
  role: code
  concept: screen
with:
- presentation
tightens: null
---

Every piece of a **document**'s metadata, such as its description and its links,
is declared by the **screen** that owns it.

## Why

Metadata declared in a central file is left stale when its screen changes,
and that file must know every screen.

## Examples

```ts title="Avoid"
// src/presentation/document-metadata.ts
export const documentMetadata = {
  '/orders': { title: 'Orders', description: 'Every order you placed.' },
  '/invoices': { title: 'Invoices', description: 'Invoices to download.' },
} as const; // knows every screen, changes with none of them
```

```tsx title="Prefer"
// src/presentation/screens/orders-screen/orders-screen.tsx
export const OrdersScreen = (): ReactElement => (
  <>
    <title>Orders</title>
    <meta name="description" content="Every order you placed." />
    <OrderList />
  </>
);
```
