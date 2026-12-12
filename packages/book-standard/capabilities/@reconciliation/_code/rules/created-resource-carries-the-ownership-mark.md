---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: reconciliation-apply
with: []
tightens: null
---

Everything a **reconciliation apply** creates, or its **user** adopts by an act of its own,
carries the **program**'s **mark of ownership**.

## Why

What the program created or adopted without its mark is left behind by every later reconciliation
run, which no longer recognises it as its own to change or remove.

## Examples

```pseudo title="Avoid"
# sites/infrastructure/storage/bucket-world.adapter
function createBucket(declared, context)
  return storageClient.createBucket({
    name: declared.name,
    region: declared.region
  }, context)
```

```pseudo title="Prefer"
# sites/infrastructure/storage/bucket-world.adapter
function createBucket(declared, context)
  return storageClient.createBucket({
    name: declared.name,
    region: declared.region,
    labels: OWNERSHIP_MARK_LABELS
  }, context)
```
