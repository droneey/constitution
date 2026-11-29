---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: counterexample}
with: []
tightens: property-counterexample-kept-as-a-fixed-case
---

Every **counterexample** Hypothesis finds is kept as an `@example(...)` on the **property case** that found it.

## Why

Hypothesis remembers a failing input only in its own folder, which CI never reads and no other machine has, so a counterexample not written as an explicit example is lost once the strategies draw elsewhere.

## Examples

```py title="Avoid"
@given(amount=st.integers(min_value=0, max_value=10_000_000).map(Cents))
def test_should_keep_the_total_when_split(amount: Cents) -> None:
    # Act
    parts = split_evenly(amount, ways=3)
    # Assert
    assert sum(parts) == amount
```

```py title="Prefer"
@given(amount=st.integers(min_value=0, max_value=10_000_000).map(Cents))
@example(amount=Cents(1))
def test_should_keep_the_total_when_split(amount: Cents) -> None:
    # Act
    parts = split_evenly(amount, ways=3)
    # Assert
    assert sum(parts) == amount
```
