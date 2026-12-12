---
level: should
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** ignored on purpose is ignored by `contextlib.suppress`.

## Why

An `except` clause whose body is `pass` reads as a handler left unfinished, while `suppress` names,
in one line, the one failure it ignores.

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
