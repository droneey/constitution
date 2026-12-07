---
level: must
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: formal-model
with: []
tightens: null
---

Every **formal model** is held to the **code** it describes by a **spec** that replays sequences of **states** a **tool** draws from the **formal model** against that **code**, step by step. At each **state** the **spec** compares the **code**'s answer with the **formal model**'s and fails on the first that differs.

## Why

A model checked apart from the code proves a design the code may no longer follow: each change to the code that the model does not get, and each change to the model that the code does not, opens a gap every check passes over — model-based testing.

## Examples

```pseudo title="Avoid"
# the refunds model is explored by its tool,
# and the refunds code is tested by hand-written cases only
```

```pseudo title="Prefer"
test "should answer as the refunds model on every drawn state"
  # Arrange
  let states = drawStates("refunds model", seed)
  # Act
  let mismatches = findMismatches(states, refund)

  # Assert
  assert mismatches is []
```
