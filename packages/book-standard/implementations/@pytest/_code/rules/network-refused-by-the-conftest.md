---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: unit-spec}
with: []
tightens: test-runner-refuses-unit-spec-connections
---

Every **unit spec** runs with the **network** refused by an autouse fixture of `${parameter.separate-spec-folder}/conftest.py`, which replaces `socket.getaddrinfo`, `socket.socket.connect` and `connect_ex` with **functions** that raise. Exempt: the **integration specs**, whose `${parameter.separate-spec-folder}/${parameter.integration-spec}/conftest.py` overrides that fixture by its **name**.

## Why

The standard library's clients, and the libraries built on them, open every connection through these calls of `socket`, so a spec that reaches a server past them talks to the world, and a refusal each spec must write is missing from the first spec that forgets it; an autouse fixture holds for every spec under its folder with no line in the spec, the integration specs' included, and a fixture of the same name in a nearer `conftest.py` takes its place for the specs under that folder — fail fast.

## Examples

```py title="Avoid"
# tests/features/payments/application/use_cases/commands/test_charge_card_use_case.py
@pytest.fixture
def no_network(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(socket.socket, "connect", _refuse)


def test_should_charge_the_card_when_it_is_valid(no_network: None) -> None:
    ...
```

```py title="Prefer"
# tests/conftest.py
def _refuse(*args: object, **kwargs: object) -> NoReturn:
    raise NetworkRefusedError


@pytest.fixture(autouse=True)
def refuse_network(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(socket, "getaddrinfo", _refuse)
    monkeypatch.setattr(socket.socket, "connect", _refuse)
    monkeypatch.setattr(socket.socket, "connect_ex", _refuse)
```
