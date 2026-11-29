---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: shape}
with: []
tightens: own-shape-parsed-strictly
---

Every **shape** the **program** owns is parsed with `z.strictObject`. Exempt: a **shape** another version of the **program** also writes, such as a stored record or a message between its instances, which is parsed with `z.looseObject`.

## Why

`z.object` drops an unknown key in silence and `z.looseObject` keeps it, so a shape the program owns parsed by either carries a key nobody declared, while a shape two versions write, parsed strictly, breaks the older one on the first field the newer adds.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/commands/place-order.ts
const placeOrderBodySchema = z.object({
  cartId: cartIdSchema,
  couponCode: z.string().optional(),
});
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/commands/place-order.ts
const placeOrderBodySchema = z.strictObject({
  cartId: cartIdSchema,
  couponCode: z.string().optional(),
});
```
