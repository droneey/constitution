---
level: must
fact-type: function-changes-runtime-entity
about: {role: changed, concept: collection}
with: []
tightens: value-immutable-by-default
---

Every **collection** with another holder, one the **code** received or handed on, is changed only into a new **value**, made by `sorted()`, `[*items, item]` or `{**mapping, key: value}`, never by `sort`, `append` or an assignment to an index or a key of that **collection**.

## Why

A collection changed in place changes under its caller, so a sort made for one use reorders the data the caller still holds and reads.

## Examples

```py title="Avoid"
def sort_lines_by_price(lines: list[OrderLine]) -> list[OrderLine]:
    lines.sort(key=lambda line: line.unit_price)  # reorders the caller's list
    return lines
```

```py title="Prefer"
def sort_lines_by_price(lines: Sequence[OrderLine]) -> list[OrderLine]:
    return sorted(lines, key=lambda line: line.unit_price)
```
