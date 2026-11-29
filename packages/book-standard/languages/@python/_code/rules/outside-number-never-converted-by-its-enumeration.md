---
level: must
fact-type: code-maps-value
about: {role: from, concept: outside-code}
with: []
tightens: unknown-outside-value-mapped-to-its-own-member
---

Every **outside code** that is a number stays an `int` until its **total table** maps it, never converted by calling its **enumeration**.

## Why

Calling the enumeration raises on the first number the other system adds, while a lookup in the table can map it to the program's member for the unknown.

## Examples

```py title="Avoid"
_DECLINE_REASONS: Final[Mapping[DeclineCode, DeclineReason]] = {
    DeclineCode.INSUFFICIENT_FUNDS: DeclineReason.NO_FUNDS,
    DeclineCode.CARD_EXPIRED: DeclineReason.CARD_EXPIRED,
}


def decline_reason(code: int) -> DeclineReason:
    return _DECLINE_REASONS[DeclineCode(code)]  # raises on a code the issuer adds
```

```py title="Prefer"
_DECLINE_REASONS: Final[Mapping[int, DeclineReason]] = {
    DeclineCode.INSUFFICIENT_FUNDS: DeclineReason.NO_FUNDS,
    DeclineCode.CARD_EXPIRED: DeclineReason.CARD_EXPIRED,
}


def decline_reason(code: int) -> DeclineReason:
    return _DECLINE_REASONS.get(code, DeclineReason.UNKNOWN)
```
