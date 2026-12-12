---
level: must
fact-type: code-makes-call
about:
  role: code
  concept: function
with: []
tightens: null
---

No `async def` **function** blocks the event loop.
A synchronous input or output **call** it needs,
such as `Path.read_text` or one of a synchronous database driver,
and its heavy **work** run in a thread, through `asyncio.to_thread` or its **framework**'s own.

## Why

One blocking call in a coroutine stalls the event loop, and every request it serves waits behind it.

## Examples

```py title="Avoid"
async def load_price_list(path: Path) -> str:
  return path.read_text(encoding='utf-8')
```

```py title="Prefer"
async def load_price_list(path: Path) -> str:
  return await asyncio.to_thread(path.read_text, encoding='utf-8')
```
