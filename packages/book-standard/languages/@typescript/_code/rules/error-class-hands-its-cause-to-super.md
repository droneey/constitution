---
level: must
fact-type: value-holds-value
about: {role: whole, concept: error}
with: []
tightens: error-keeps-its-cause
---

Every **error** **class** whose constructor takes the `cause` option hands that option on to `super`.

## Why

A class that takes the option and keeps it from `super` drops the cause its caller passed, so the chain ends at the new error though every call site passed the old one.

## Examples

```ts title="Avoid"
// src/features/orders/application/contracts/order-already-exists.error.ts
export class OrderAlreadyExistsError extends AppError {
  constructor(
    readonly orderId: OrderId,
    options?: ErrorOptions,
  ) {
    super(`order ${orderId} already exists`);
  }
}
```

```ts title="Prefer"
// src/features/orders/application/contracts/order-already-exists.error.ts
export class OrderAlreadyExistsError extends AppError {
  constructor(
    readonly orderId: OrderId,
    options?: ErrorOptions,
  ) {
    super(`order ${orderId} already exists`, options);
  }
}
```
