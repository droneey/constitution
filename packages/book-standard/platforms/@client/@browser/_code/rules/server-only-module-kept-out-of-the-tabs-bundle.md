---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: bundle
with:
- server
tightens: null
---

No **module** that holds a **secret**,
reads the **server**'s **environment variables**
or reaches its **stores** is reached by the **tab**'s **bundle**.

## Why

Shared code runs on both sides by default,
and a server module the tab's graph reaches ships its secrets and its queries to every visitor.

## Examples

```ts title="Avoid"
// src/features/orders/infrastructure/postgres/order-repository.adapter.ts
import type { Sql } from "postgres";   // nothing stops the tab's bundle from reaching this module

export const createOrderRepository = (sql: Sql): OrderRepositoryPort => ({
  find: async (orderId) => restoreOrder(await sql`select * from orders where id = ${orderId}`),
});
```

```ts title="Prefer"
// src/features/orders/infrastructure/postgres/order-repository.adapter.ts
import "server-only";
import type { Sql } from "postgres";

export const createOrderRepository = (sql: Sql): OrderRepositoryPort => ({
  find: async (orderId) => restoreOrder(await sql`select * from orders where id = ${orderId}`),
});
```
