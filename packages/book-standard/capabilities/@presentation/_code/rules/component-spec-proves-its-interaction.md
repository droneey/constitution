---
level: should
fact-type: spec-proves-boundary
about: {role: spec, concept: spec}
with: []
tightens: spec-proves-one-boundary
---

Every reusable **component**'s **spec** proves how a **person** uses it: the **component variants** that change its **behaviour** or **meaning**, its keyboard use, its focus, and its **accessible name**, role and state.

## Why

A component used on many screens breaks all of them at once, and its spec is where that is caught.

## Examples

```pseudo title="Avoid"
describe "Switch"
  test "should render"
  test "should match its snapshot"
```

```pseudo title="Prefer"
describe "Switch"
  test "should turn on when pressed"
  test "should turn on when Space is pressed while it has focus"
  test "should show its focus when reached by Tab"
  test "should be named by its label"
  test "should expose the switch role and its checked state"
  test "should stay off when disabled"
```
