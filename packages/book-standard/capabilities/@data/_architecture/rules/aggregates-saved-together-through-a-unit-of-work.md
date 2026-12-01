---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: command
with: []
tightens: null
---

Every **command** that saves several **aggregates** of its **feature** in one **write** does so through a **unit-of-work port** its **feature** declares.

## Why

Several repositories saved one after another are kept half when the program stops between them, and a transaction opened around them by the use case ties it to the store's mechanism — the unit of work pattern.

## Examples

```pseudo title="Avoid"
# inventory/application/use-cases/commands/move-stock.use-case
function createMoveStock({ stockRepository })
  return function(input, context)
    let source = await stockRepository.find(input.sourceStockId, context)
    let target = await stockRepository.find(input.targetStockId, context)
    let moved = moveStock(source, target, input.quantity)

    await stockRepository.save(moved.source, [moved.event], context)
    await stockRepository.save(moved.target, [], context)  # half kept if the program stops between
```

```pseudo title="Prefer"
# inventory/application/use-cases/commands/move-stock.use-case
function createMoveStock({ stockRepository, inventoryUnitOfWork })
  return function(input, context)
    let source = await stockRepository.find(input.sourceStockId, context)
    let target = await stockRepository.find(input.targetStockId, context)
    let moved = moveStock(source, target, input.quantity)

    await inventoryUnitOfWork.save([moved.source, moved.target], [moved.event], context)
```
