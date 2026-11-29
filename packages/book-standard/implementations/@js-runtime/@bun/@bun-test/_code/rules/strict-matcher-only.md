---
level: must
fact-type: assertion-compares-by
about: {role: assertion, concept: assertion}
with: []
tightens: case-asserts-by-strict-equality
---

Every **case** compares two **values** by `toStrictEqual` or `toBe`, never by an **assertion** with a loose matcher. It never uses one such as `toEqual`, `toMatchObject`, `expect.objectContaining`, `expect.arrayContaining`, `toBeTruthy` or `toBeFalsy`.

## Why

These pass on a partial or loose match (`toEqual` ignores undefined fields and class types, the others whole parts of the outcome) so a case passes on an outcome that differs.

## Examples

```ts title="Avoid"
expect(placeOrder(cart)).toMatchObject({ status: 'placed' });
```

```ts title="Prefer"
expect(placeOrder(cart)).toStrictEqual({ orderId: 'order-1', status: 'placed', total: 1200 });
```
