---
level: must
fact-type: code-runs-work
about:
  role: work
  concept: work
with: []
tightens: async-work-awaited-or-held-by-a-scope
---

All concurrent **work** follows structured concurrency: it starts in a **task group**, never by a bare `create_task`, `ensure_future` or `gather`. A **catch clause** that catches the **cancellation** **exception** raises it again after its cleanup. A **failure** out of a **task group** is caught by `except*` naming the **types** it handles.

## Why

A bare task fails unseen, a swallowed cancellation breaks the scope's timeout, and a plain `except` never matches an `ExceptionGroup` — structured concurrency.

## Examples

```py title="Avoid"
async def confirm_order(order: PaidOrder) -> None:
    asyncio.create_task(send_receipt(order))  # its failure goes unseen
    await reserve_stock(order)
```

```py title="Prefer"
async def confirm_order(order: PaidOrder) -> None:
    async with asyncio.TaskGroup() as group:
        group.create_task(send_receipt(order))
        group.create_task(reserve_stock(order))
```

```py title="Avoid"
try:
    async with asyncio.TaskGroup() as group:
        group.create_task(send_receipt(order))
        group.create_task(notify_warehouse(order))
except WarehouseUnavailableError:  # never matches the ExceptionGroup
    await outbox.defer_warehouse_notice(order.id)
```

```py title="Prefer"
try:
    async with asyncio.TaskGroup() as group:
        group.create_task(send_receipt(order))
        group.create_task(notify_warehouse(order))
except* WarehouseUnavailableError:
    await outbox.defer_warehouse_notice(order.id)
```
