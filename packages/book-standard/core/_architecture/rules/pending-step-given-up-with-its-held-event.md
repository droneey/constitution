---
level: must
fact-type: occurrence-causes-occurrence
about: {role: cause, concept: give-up}
with: []
tightens: null
---

When a **give-up** by its **operator** gives up a **pending** step or **compensation** whose **event** its **edge worker** holds, the same one **command** gives up that **event**.

## Why

The held event holds back every later event of its saga, the give-up's own among them, so a give-up that leaves it held never makes due the compensations it calls for.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/give-up-step.use-case
return function(input, context)
  let saga = call checkoutSagaRepository.find(input.checkoutId, context)
  let given = CheckoutSaga.giveUp(saga, input.step)

  call checkoutSagaRepository.save(given.saga, given.events, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/give-up-step.use-case
return function(input, context)
  let saga = call checkoutSagaRepository.find(input.checkoutId, context)
  let given = CheckoutSaga.giveUp(saga, input.step)

  call checkoutSagaRepository.saveGivingUpHeld(given.saga, given.events, {
    heldEventOf: { checkoutId: input.checkoutId, step: input.step },
  }, context)
```
