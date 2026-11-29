---
level: must
fact-type: code-makes-call
about: {role: code, concept: function}
with: []
tightens: null
---

No `async def` **function** makes a **blocking call**: one it needs runs in a thread, through `asyncio.to_thread` or its **framework**'s own.

## Why

One blocking call in a coroutine stalls everything else the event loop runs.

## Examples

```py title="Avoid"
async def load_price_list(path: Path) -> str:
    return path.read_text(encoding="utf-8")
```

```py title="Prefer"
async def load_price_list(path: Path) -> str:
    return await asyncio.to_thread(path.read_text, encoding="utf-8")
```
