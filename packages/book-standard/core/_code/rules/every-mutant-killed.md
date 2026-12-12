---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: mutant
with: []
tightens: null
---

While a mutation **tool** exists for its **language**,
every **mutant** of the **logic under coverage** that a **change** touches,
its changed lines and its new **files**, is killed by the **specs** the coverage **gate** counts.
A **mutant** left alive is left out by the mutation **tool**'s **configuration**
or marked in the **code** with its **reason**.
Exempt: from the first sentence, a **mutant** no **behaviour** can tell apart,
and one in **code** no caller relies on,
such as a log **call** or **text** that a **person** reads and no **code** does.

## Why

Specs that let mutants live are weaker than their coverage says,
and a case written only to kill a mutant no caller would notice proves no plausible bug
and binds the spec to the code's wording — mutation testing.

## Examples

```pseudo title="Avoid"
# the mutant of `total >= 100` into `total > 100` survives
for each { total } in
  | 150 |

  test "should give a discount of 10 when the total is {total}"
    # Act
    let discount = computeDiscount(total)

    # Assert
    assert discount is 10
```

```pseudo title="Prefer"
for each { total } in
  | 100 |
  | 150 |

  test "should give a discount of 10 when the total is {total}"
    # Act
    let discount = computeDiscount(total)

    # Assert
    assert discount is 10
```
