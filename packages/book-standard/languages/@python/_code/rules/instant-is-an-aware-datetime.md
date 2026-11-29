---
level: must
fact-type: value-has-type
about: {role: value, concept: time}
with: []
tightens: null
---

Every **time** held in a `datetime` carries its zone: `now` and `fromtimestamp` are given a `tz`, the constructor a `tzinfo` and `strptime` a `%z`. No **code** calls `datetime.utcnow`, `datetime.utcfromtimestamp`, `datetime.today` or `date.today`.

## Why

A naive `datetime` is read in the machine's zone by one function and in UTC by the next, and the two compare as if they were the same instant.

## Examples

```py title="Avoid"
class SystemClockAdapter:
    def read_time(self) -> datetime:
        return datetime.utcnow()
```

```py title="Prefer"
class SystemClockAdapter:
    def read_time(self) -> datetime:
        return datetime.now(UTC)
```
