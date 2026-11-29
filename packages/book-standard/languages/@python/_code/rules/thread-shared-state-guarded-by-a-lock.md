---
level: must
fact-type: function-changes-runtime-entity
about: {role: changed, concept: state}
with: []
tightens: state-shared-by-concurrent-work-owned-or-guarded
---

All **state** that threads share is owned by one thread or guarded by a `threading.Lock`, even where an operation on it looks atomic, and no **code** relies on the global **interpreter** **lock** for it.

## Why

The free-threaded build runs threads truly in parallel, and even under the global interpreter lock a `+=` or a check-then-set is several steps another thread can split, so an update guarded by neither is lost at random.

## Examples

```py title="Avoid"
class CheckoutCounter:
    def __init__(self) -> None:
        self._count = 0

    def record(self) -> None:
        self._count += 1  # two threads can lose an update

    @property
    def count(self) -> int:
        return self._count
```

```py title="Prefer"
class CheckoutCounter:
    def __init__(self) -> None:
        self._count = 0
        self._lock = threading.Lock()

    def record(self) -> None:
        with self._lock:
            self._count += 1

    @property
    def count(self) -> int:
        with self._lock:
            return self._count
```
