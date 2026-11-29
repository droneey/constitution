---
level: must
fact-type: failure-handled-by-code
about: {role: code, concept: catch-clause}
with: []
tightens: null
---

Every **catch clause** that catches `asyncio.CancelledError`, the **cancellation** **exception** of the async **library** the project uses or a base **class** of either raises it again once its cleanup is done.

## Why

A swallowed cancellation leaves the task running after its scope gave up on it, and the scope's timeout and task group stop working.

## Examples

```py title="Avoid"
async def relay_outbox(outbox: Outbox) -> None:
    try:
        await outbox.relay_forever()
    except asyncio.CancelledError:
        await outbox.flush()
```

```py title="Prefer"
async def relay_outbox(outbox: Outbox) -> None:
    try:
        await outbox.relay_forever()
    except asyncio.CancelledError:
        await outbox.flush()
        raise
```
