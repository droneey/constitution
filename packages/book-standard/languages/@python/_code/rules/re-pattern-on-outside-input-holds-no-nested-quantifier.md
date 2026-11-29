---
level: must
fact-type: value-has-measure
about: {role: value, concept: matching-pattern}
with: []
tightens: outside-input-matched-in-linear-time
---

No **pattern** that `re` matches against **outside input** holds a nested or overlapping quantifier, one inside an atomic group or made possessive included.

## Why

`re` backtracks and sets no time limit, so it is never the matcher that never backtracks core allows, and a nested or overlapping quantifier, whose safe forms a reader cannot tell at a glance from the ones that explode, can run on a crafted input for minutes and hold the worker.

## Examples

```py title="Avoid"
_SKU: Final = re.compile(r"([A-Z0-9]+-?)+")


def matches_sku(text: str) -> bool:
    return _SKU.fullmatch(text) is not None
```

```py title="Prefer"
_SKU: Final = re.compile(r"[A-Z0-9][A-Z0-9-]{0,31}")


def matches_sku(text: str) -> bool:
    return _SKU.fullmatch(text) is not None
```
