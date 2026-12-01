---
level: should
fact-type: program-holds-capability
about:
  role: program
  concept: rendering-server
with:
- browser
tightens: null
---

Every **rendering server** only delivers the **program** it renders. It serves **documents**, files and the **tab**'s **configuration**, and proxies its **user**'s session to the API where the API needs it; it reaches no **store** but the one its sessions live in, and runs no **rule of the business**.

## Why

A web tier with logic of its own is a second backend nobody designed, with its own secrets, failures and copies of the rules.

## Examples

```ts title="Avoid"
// web/src/presentation/bindings/queries/show-orders.ts
export const showOrders = (database: Pool): Handler => async (c) => {
  const orders = await database.query(   // a second backend, with its own queries
    "select id, total, status from orders where customer_id = $1",
    [c.get("session").customerId],
  );

  return c.html(renderOrdersPage(orders.rows));
};
```

```ts title="Prefer"
// web/src/presentation/bindings/queries/show-orders.ts
export const showOrders = (ordersApi: OrdersApi): Handler => async (c) => {
  const orders = await ordersApi.list({ session: c.get("session") });

  return c.html(renderOrdersPage(orders));
};
```
