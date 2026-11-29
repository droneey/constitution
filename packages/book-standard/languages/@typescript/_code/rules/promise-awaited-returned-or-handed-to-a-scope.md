---
level: must
fact-type: code-uses-value
about: {role: value, concept: promise}
with: []
tightens: null
---

Every **promise** is awaited, returned or handed to a scope that awaits it. No `void` discards one.

## Why

A promise nobody awaits fails where nobody sees it, and the work it stands for outlives the code that started it.

## Examples

```ts title="Avoid"
export const createPlaceOrder =
  ({ orderRepository, mailer }: PlaceOrderDependencies) =>
  async (input: PlaceOrderInput, context: Context): Promise<OrderId> => {
    const order = place(input);
    await orderRepository.add(order, context);
    void mailer.send(composeConfirmationMail(order), context);
    return order.id;
  };
```

```ts title="Prefer"
export const createPlaceOrder =
  ({ orderRepository, mailer }: PlaceOrderDependencies) =>
  async (input: PlaceOrderInput, context: Context): Promise<OrderId> => {
    const order = place(input);
    await orderRepository.add(order, context);
    await mailer.send(composeConfirmationMail(order), context);
    return order.id;
  };
```
