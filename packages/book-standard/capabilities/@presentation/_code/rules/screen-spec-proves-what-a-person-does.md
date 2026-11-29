---
level: should
fact-type: spec-proves-boundary
about: {role: spec, concept: spec}
with: []
tightens: spec-proves-one-boundary
---

Every **screen**'s **spec** proves what a **person** does with the **screen**: each data state, each **interaction** that changes something, each notice or **error** the **person** is shown and each navigation.

## Why

A screen spec that misses a state, an interaction, a notice or a navigation passes while that part of the person's experience breaks.

## Examples

```pseudo title="Avoid"
describe "orders screen"
  test "should show the orders when they load"
```

```pseudo title="Prefer"
describe "orders screen"
  test "should show the orders when they load"
  test "should offer to create an order when there are none"
  test "should show the failure and retry when the load fails"
  test "should cancel an order when the person confirms"
  test "should tell the person when a cancel is refused"
  test "should open the order when its row is pressed"
```
