---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: mutant
with: []
tightens: null
---

Where a mutation **tool** supports the **language**,
**specs** the coverage **gate** counts kill every **mutant** in the **files** of
**logic under coverage**.
A **mutant** left alive is left out by the mutation **tool**'s **configuration**
or marked in the **code** with its **reason**.
Exempt: from the first sentence, a **mutant** no **behaviour** can tell apart,
and one in **code** no caller relies on,
such as a log **call** or **text** that a **person** reads and no **code** does.

## Why

A run of only the mutants a change touches misses what the change does to the code it leaves alone,
such as a spec's helper that no longer lets a spec kill a mutant in another file.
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
