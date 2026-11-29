---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: catch-handles-only-what-it-recognises
---

Every **failure** out of a **task group** that the **code** catches is caught by an `except*` clause that names the **types** it handles, and the rest of the group propagates.

## Why

A task group raises an `ExceptionGroup`, which a plain `except` of a member type never matches, so the failure passes unhandled or is swallowed by a broad clause.

## Examples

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
