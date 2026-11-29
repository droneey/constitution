---
level: must
fact-type: code-runs-work
about: {role: work, concept: work}
with: []
tightens: async-work-awaited-or-held-by-a-scope
---

All **work** started to run concurrently as an asynchronous task starts in a **task group**, `asyncio.TaskGroup` or the one of the async **library** the project uses, and none starts by a bare `asyncio.create_task`, `ensure_future` or `gather`.

## Why

A bare task is dropped or fails unseen, while a task group waits for its tasks, cancels the rest on the first failure and raises every failure together — structured concurrency.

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
