---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: failure-never-dropped-unread
---

No **failure** is caught by a **catch clause** whose **body** is only `pass`, `...` or `continue`: one ignored on purpose is ignored by `contextlib.suppress`, with its **reason** in a **comment** beside it.

## Why

Such a body swallows every failure its clause catches, unseen and with no reason given, while `suppress` names the one it ignores and carries the reason where a reader sees it.

## Examples

```py title="Avoid"
try:
    os.kill(worker_pid, signal.SIGTERM)
except ProcessLookupError:
    pass
```

```py title="Prefer"
# Why: the worker may have exited on its own before the stop reached it.
with suppress(ProcessLookupError):
    os.kill(worker_pid, signal.SIGTERM)
```
