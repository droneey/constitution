---
level: must
fact-type: name-opens-with-word
about:
  role: name
  concept: case-name
with: []
tightens: case-named-by-its-behaviour-and-condition-words
---

Every **case** is a **function** whose **case name** is `test_should_<behaviour>`, followed by `_when_<condition>` where the **behaviour** depends on one.

## Why

The runner finds a case only by its `test_` prefix, so a case named by core's words alone never runs, and one named otherwise fails without naming its behaviour or its condition.

## Examples

```py title="Avoid"
def test_cancel() -> None:
    # Arrange
    order = create_draft_order()
    # Act
    cancelled = cancel_order(order, reason=CancelReason.CHANGED_MIND)

    # Assert
    assert cancelled.id == order.id
```

```py title="Prefer"
def test_should_cancel_when_the_order_is_a_draft() -> None:
    # Arrange
    order = create_draft_order()
    # Act
    cancelled = cancel_order(order, reason=CancelReason.CHANGED_MIND)

    # Assert
    assert cancelled.id == order.id
```
