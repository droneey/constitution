---
level: must
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: outside-sized-work
with: []
tightens: null
---

All **outside-sized work** grows no faster than `${parameter.max-memory-growth}` in memory.
Exempt: **capped work**.

## Why

A structure that grows faster than its input lets a sender of a modest request exhaust the program's
memory, and the program falls for every user.

## Examples

```pseudo title="Avoid"
let minimaByWindow = [request.prices]

for each level in 1 .. log2(request.prices.length)
  minimaByWindow.add(computePairwiseMinima(minimaByWindow[level - 1], 2 ** (level - 1)))
```

```pseudo title="Prefer"
let minima = SegmentTree.create(request.prices, min)
```
