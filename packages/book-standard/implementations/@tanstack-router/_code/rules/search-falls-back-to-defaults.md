---
level: must
fact-type: code-uses-value
about: {role: code, concept: route}
with: []
tightens: null
---

Every **route** whose search fails its **schema** opens with all of its search defaults, never with the parameters that did parse.

## Why

A search filled from the parameters that parsed beside defaults for the rest is a state no link asked for, while one that fails as a whole opens the screen as a fresh visit would.

It builds on `unparsable-address-opens-a-fallback`.

## Examples

```ts title="Avoid"
const ordersSearchSchema = z.strictObject({
  page: z.int().positive().catch(1),
  status: z.enum(OrderStatus).catch('open'),
});

export const Route = createFileRoute('/orders/')({ validateSearch: ordersSearchSchema });
```

```ts title="Prefer"
const ordersSearchDefaults: OrdersSearch = { page: 1, status: 'open' };

export const Route = createFileRoute('/orders/')({
  validateSearch: (search): OrdersSearch => {
    const result = ordersSearchSchema.safeParse(search);

    return result.success ? result.data : ordersSearchDefaults;
  },
});
```
