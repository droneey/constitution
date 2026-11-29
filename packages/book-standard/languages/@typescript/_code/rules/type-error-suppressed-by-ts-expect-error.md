---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every type error kept on purpose is silenced by a `@ts-expect-error` **suppression**, never by a `@ts-ignore` or `@ts-nocheck` one.

## Why

`@ts-expect-error` fails once the error it silences is gone, so it never outlives its reason, while `@ts-ignore` silences whatever error later lands on its line and `@ts-nocheck` a whole file.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/value-objects/order-id.value-object.test-d.ts
test('should refuse an order id as an order number', () => {
  // Act
  const orderId = OrderId.create('ord_1');

  // Assert
  // @ts-ignore an OrderId is never an OrderNumber
  expectTypeOf(orderId).toEqualTypeOf<OrderNumber>();
});
```

```ts title="Prefer"
// src/features/orders/domain/order/value-objects/order-id.value-object.test-d.ts
test('should refuse an order id as an order number', () => {
  // Act
  const orderId = OrderId.create('ord_1');

  // Assert
  // @ts-expect-error an OrderId is never an OrderNumber
  expectTypeOf(orderId).toEqualTypeOf<OrderNumber>();
});
```
