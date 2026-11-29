---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: property-case}
with: []
tightens: null
---

Every **property case** is a `@given` **case** of its **unit**'s **spec**. Its inputs are drawn by strategies, narrowed by the **invariant** it proves.

## Why

A property kept apart from its unit's cases does not run and fail with them, and a strategy drawn without the invariant spends its draws on inputs that cannot break it.

## Examples

```py title="Avoid"
# tests/kernel/value_objects/test_money_value_object.py
def test_should_keep_the_total_when_split() -> None:
    for cents in random.sample(range(-10_000, 10_000), 50):
        # Arrange
        amount = Cents(cents)
        # Act
        parts = split_evenly(amount, ways=3)
        # Assert
        assert sum(parts) == amount
```

```py title="Prefer"
# tests/kernel/value_objects/test_money_value_object.py
@given(amount=st.integers(min_value=0, max_value=10_000_000).map(Cents))
def test_should_keep_the_total_when_split(amount: Cents) -> None:
    # Act
    parts = split_evenly(amount, ways=3)
    # Assert
    assert sum(parts) == amount
```
