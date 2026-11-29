---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: scoped-resource-released-by-the-scoped-form
---

Every **resource** whose life is one block of **code**, a file, a connection, a **lock** or a **client**, is acquired by `with` or `async with`. Exempt: a **resource** among a number its block of **code** acquires, known only at **run** time.

## Why

A resource released by a call written after its use leaks when a failure or a cancellation leaves the block first, while the block's exit releases it however the block is left.

## Examples

```py title="Avoid"
async def reserve_stock(pool: asyncpg.Pool, order_id: OrderId) -> None:
    connection = await pool.acquire()
    await connection.execute(_RESERVE_STOCK, order_id)
    await pool.release(connection)  # skipped when execute fails
```

```py title="Prefer"
async def reserve_stock(pool: asyncpg.Pool, order_id: OrderId) -> None:
    async with pool.acquire() as connection:
        await connection.execute(_RESERVE_STOCK, order_id)
```
