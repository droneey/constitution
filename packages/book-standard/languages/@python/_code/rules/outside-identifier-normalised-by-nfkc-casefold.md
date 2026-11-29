---
level: must
fact-type: value-derived-from-value
about: {role: origin, concept: access-identifier}
with: []
tightens: outside-identifier-takes-one-normal-form
---

While no standard fixes its form, every **access identifier** in **outside input** is normalised as `unicodedata.normalize('NFKC', unicodedata.normalize('NFKC', value).casefold())`, its case never folded by `lower()`.

## Why

Two spellings of one identifier, another Unicode form or another case, otherwise pass a check made on one of them, `casefold()` can undo the NFKC form made before it, and `lower()` misses what `casefold()` folds — the Unicode Standard, section 3.13, and Unicode Standard Annexes #15 and #31.

## Examples

```py title="Avoid"
def check_is_administrator(username: str) -> bool:
    return username.lower() in _ADMINISTRATORS
```

```py title="Prefer"
def check_is_administrator(username: str) -> bool:
    return _normalise(username) in _ADMINISTRATORS


def _normalise(identifier: str) -> str:
    return unicodedata.normalize(
        "NFKC",
        unicodedata.normalize("NFKC", identifier).casefold(),
    )
```
