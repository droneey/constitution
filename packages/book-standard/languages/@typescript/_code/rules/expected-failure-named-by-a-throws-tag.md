---
level: should
fact-type: code-declares-failure
about: {role: failure, concept: expected-failure}
with: []
tightens: expected-failure-documented-where-no-signature-names-it
---

Every **expected failure** a **function** throws is named in a `@throws` tag of its **JSDoc**. The tag gives the **failure**'s **type** in braces and then its condition: `@throws {<Error>} when <condition>`.

## Why

TypeScript has no checked exceptions, so its signatures name no failure, and a failure named nowhere else is one its caller learns of only when it is thrown; the tag is where the editor shows it to a caller, and its braces name the type the caller recognises it by.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/transitions/order.transitions.ts
/** Cancels an order that has not shipped. */
export const cancel = (order: Order): Order => {
  if (order.status === OrderStatus.Shipped) {
    throw new OrderAlreadyShippedError(order.id);
  }
  return { ...order, status: OrderStatus.Cancelled };
};
```

```ts title="Prefer"
// src/features/orders/domain/order/transitions/order.transitions.ts
/**
 * Cancels an order that has not shipped.
 * @throws {OrderAlreadyShippedError} when the order has shipped
 */
export const cancel = (order: Order): Order => {
  if (order.status === OrderStatus.Shipped) {
    throw new OrderAlreadyShippedError(order.id);
  }
  return { ...order, status: OrderStatus.Cancelled };
};
```
