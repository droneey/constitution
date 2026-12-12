---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: critical-scenario
with: []
tightens: null
---

Every **critical scenario** that changes **state** the **product** keeps is specified in a
**formal model**.
The **formal model** holds that **state**,
each step of the scenario that changes it and whatever can happen between two steps,
such as a crash, a **retry** or another writer,
and its **invariants** state what `PROJECT.md` promises of the scenario.

## Why

A case walks only the order of steps its author wrote, while crashes,
retries and concurrent writers combine into more interleavings than any author lists,
so the defect that breaks what users rely on most hides in a state no case reaches;
a model of the states and the steps lets a tool reach them all within its bounds — model checking,
after Clarke, Emerson and Sifakis.

## Examples

```text title="Avoid"
PROJECT.md: critical scenarios        proven by
1. A clerk refunds an order      →    refund-an-order.e2e.test
```

```text title="Prefer"
PROJECT.md: critical scenarios        proven by
1. A clerk refunds an order      →    refund-an-order.e2e.test
                                      the refunds model
                                        state:     orders, payments, refunds
                                        steps:     request, approve, pay out
                                        between:   a crash, a retry, a second clerk
                                        invariant: no order is refunded more than its total
```
