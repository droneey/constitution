---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: set-member}
with: []
tightens: outside-code-written-out-on-its-member
---

No **member** of an `enum.IntEnum` of another system's numbers has its number left to `auto()`.

## Why

A number left to `auto()` follows the member's place in the list, so a member added or moved drifts from the number the other system sends.

## Examples

```py title="Avoid"
@unique
class DeclineCode(IntEnum):
    INSUFFICIENT_FUNDS = auto()
    CARD_EXPIRED = auto()
```

```py title="Prefer"
@unique
class DeclineCode(IntEnum):
    INSUFFICIENT_FUNDS = 51
    CARD_EXPIRED = 54
```
