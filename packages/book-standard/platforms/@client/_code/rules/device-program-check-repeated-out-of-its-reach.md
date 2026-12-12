---
level: must
fact-type: code-makes-decision
about:
  role: decision
  concept: decision
with: []
tightens: null
---

Every check, a **decision**, that a **device program** makes and another party relies on is repeated
where the **device program** cannot reach it.
Such a check is of any kind, such as a validation, a **permission**, a limit or a price.

## Why

A device program's check is for the user's convenience, and a modified device program skips it,
so a server or another party that trusts it acts on whatever the user chose to send.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
export const createPlaceOrder =
  ({ orderRepository }: PlaceOrderDependencies) =>
  async (input: PlaceOrderInput, context: Context): Promise<void> => {
    await orderRepository.add(place({ lines: input.lines }), context);  // lines priced by the app
  };
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
export const createPlaceOrder =
  ({ orderRepository, catalog }: PlaceOrderDependencies) =>
  async (input: PlaceOrderInput, context: Context): Promise<void> => {
    const lines = await catalog.price(input.lines, context);
    await orderRepository.add(place({ lines }), context);
  };
```
