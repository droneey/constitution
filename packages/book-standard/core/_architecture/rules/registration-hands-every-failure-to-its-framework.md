---
level: must
fact-type: failure-reaches-code
about:
  role: code
  concept: registration
with: []
tightens: null
---

Every **registration** of a **delivery unit** hands its **calling framework** the outcome of the
**unit**'s **work**, a **failure** included, in the form the **calling framework**'s **contract**
receives.
In that form a **failure** reaches the **interface**'s **handler of last resort**.
It never discards a result still to come.

## Why

A failure a registration drops past its framework's contract bypasses the handler of last resort,
so a defect in a new route crashes the process or hangs its caller,
while the registration reads as one that decides nothing and is copied as it is.

## Examples

```pseudo title="Avoid"
# root/routes
router.post("/orders/:id/cancel", function(request, reply)
  cancelOrderBinding(request, reply)    # its outcome, a failure too, is dropped
)
```

```pseudo title="Prefer"
# root/routes
router.post("/orders/:id/cancel", function(request, reply)
  return cancelOrderBinding(request, reply)
)
```
