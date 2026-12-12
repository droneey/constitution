---
level: should
fact-type: spec-proves-boundary
about:
  role: spec
  concept: spec
with: []
tightens: spec-proves-one-boundary
---

Every **screen**'s and reusable **component**'s **spec** proves what a **person** does with it.
For a **screen**, that is each data state, **interaction**, notice and navigation;
for a **component**, its **component variants**, keyboard use, focus, **accessible name**,
role and state.
A **screen spec** replaces only the remote transport, with captured responses.
A **behaviour** that depends on layout,
visibility or real focus is proven on the **platform**'s own rendering **engine**.
Appearance is compared by screenshot only where the look is the contract,
such as a showcase of **component primitives**.
The states it proves include empty, error and long **text**.

## Why

A spec that misses part of what the person does,
fakes more than the transport or runs in a simulated engine passes while that part breaks —
testing what the user does, not how the code does it.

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
