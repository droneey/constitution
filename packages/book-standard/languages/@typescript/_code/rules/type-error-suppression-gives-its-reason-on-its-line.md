---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: suppression}
with: []
tightens: suppression-states-its-reason
---

Every `@ts-expect-error` **suppression** states its **reason** on the **suppression**'s line, after it.

## Why

A reason on a line apart from the directive is not read where the directive is, and stays behind, or is lost, when the directive moves or goes.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/value-objects/order-id.value-object.test-d.ts
test('should refuse an order id as an order number', () => {
  // Act
  const orderId = OrderId.create('ord_1');

  // Assert
  // An OrderId is never an OrderNumber.
  // @ts-expect-error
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
