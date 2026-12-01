---
level: should
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: constant
with: []
tightens: null
---

Every **set** of **constants** a reader outside the **code** relies on, such as the codes **users** script against or the **names** another system reads, is proven by one table of its own.

## Why

A constant others rely on changes their behaviour when it changes, and no spec of behaviour notices the change.

## Examples

```pseudo title="Avoid"
# cli/exit-codes.constants
const EXIT_OK = 0
const EXIT_INVALID_INPUT = 2
const EXIT_ORDER_NOT_FOUND = 3
```

```pseudo title="Prefer"
# cli/__tests__/exit-codes.constants.test
for each { name, code } in
  | EXIT_OK              | 0 |
  | EXIT_INVALID_INPUT   | 2 |
  | EXIT_ORDER_NOT_FOUND | 3 |

  test "should keep {name} at {code}"
    # Act
    let actual = exitCodes[name]

    # Assert
    assert actual is code
```
