---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: state}
with: []
tightens: state-never-global-and-mutable
---

No **state** held by a **module** or a **class** changes after import: no **name** of a **module** and no **class** attribute holds a **value** that **code** changes after import, such as a list it appends to, an object whose attributes it sets or a cache of `functools.cache` or `lru_cache`. No **code** uses the `global` statement. Exempt: the **state** of the **diagnostic handles**, and that of a **spec**'s setup made anew for each **case** by the **test runner**'s setup **functions** or **fixtures**, a `global` statement that rebinds either included.

## Why

A module is imported once per process, so its state, a name a `global` statement rebinds from inside a function included, is shared by every caller and leaks from one test into the next.

## Examples

```py title="Avoid"
_issued_numbers: list[str] = []


def compute_next_invoice_number(year: int) -> str:
    number = f"INV-{year}-{len(_issued_numbers) + 1:05d}"
    _issued_numbers.append(number)

    return number
```

```py title="Prefer"
def compute_next_invoice_number(year: int, issued_count: int) -> str:
    return f"INV-{year}-{issued_count + 1:05d}"
```

```py title="Avoid"
_issued_count = 0


def compute_next_invoice_number(year: int) -> str:
    global _issued_count
    _issued_count += 1
    return f"INV-{year}-{_issued_count:05d}"
```
