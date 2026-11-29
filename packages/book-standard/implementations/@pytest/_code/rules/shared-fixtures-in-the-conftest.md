---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: function}
with: []
tightens: null
---

Every pytest fixture that the **specs** of a **folder** share is defined in that **folder**'s `conftest.py`. A pytest fixture is a **function** pytest hands a **spec** by its **parameter**'s **name**; the **factories** of valid **values** the cases **chapter** calls **fixtures** keep their own **files**.

## Why

Pytest reads each folder's `conftest.py` and hands its fixtures to the specs below it, which import nothing to use them, so a shared fixture kept anywhere else is imported into each spec by hand or copied into it.

## Examples

```py title="Avoid"
# tests/features/orders/application/use_cases/commands/test_cancel_order_use_case.py
@pytest.fixture
def orders() -> OrderRepositoryFake:
    return OrderRepositoryFake([create_placed_order()])


# tests/features/orders/application/use_cases/commands/test_pay_order_use_case.py
@pytest.fixture
def orders() -> OrderRepositoryFake:
    return OrderRepositoryFake([create_placed_order()])
```

```py title="Prefer"
# tests/features/orders/application/use_cases/commands/conftest.py
@pytest.fixture
def orders() -> OrderRepositoryFake:
    return OrderRepositoryFake([create_placed_order()])
```
