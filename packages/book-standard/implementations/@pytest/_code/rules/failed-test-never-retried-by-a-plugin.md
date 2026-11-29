---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: pytest-plugin}
with: []
tightens: null
---

No **pytest plugin** that runs a **case** again, such as pytest-rerunfailures or flaky, is installed, and no **case** is marked `flaky`.

## Why

A case run again passes on its second try and hides the race that failed the first.

## Examples

```py title="Avoid"
@pytest.mark.flaky(reruns=3)
def test_should_list_the_orders_when_the_customer_has_some() -> None:
    ...
```

```py title="Prefer"
def test_should_list_the_orders_when_the_customer_has_some() -> None:
    ...
```
