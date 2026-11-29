---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: duration}
with: []
tightens: duration-measured-on-a-monotonic-clock
---

Every **duration** the **program** measures is read from one of Python's monotonic clocks. Such clocks include `time.monotonic()`, `time.perf_counter()`, their `_ns` forms and an event loop's `loop.time()`, and a **duration** is never a difference of `time.time()` or of two `datetime.now()`.

## Why

The wall clock jumps when it is corrected, and a duration measured across the jump is wrong or negative.

## Examples

```py title="Avoid"
started = time.time()
receipt = await gateway.charge(payment)
metrics.observe_charge_seconds(time.time() - started)
```

```py title="Prefer"
started = time.monotonic()
receipt = await gateway.charge(payment)
metrics.observe_charge_seconds(time.monotonic() - started)
```
