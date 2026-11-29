---
level: must
fact-type: value-written-in-format
about: {role: value, concept: scalar}
with: []
tightens: null
---

Every **scalar** meant as **text** that any reader resolves to another **type** is quoted. Such **scalars** include `no`, `on`, `null`, `~`, `3.10`, `0755`, `1:20` and `2026-10-11`. Exempt: a key the **file**'s own reader defines, such as the `on` key of a continuous-integration **file**.

## Why

A YAML 1.1 reader turns `no` into false, `0755` into 493, `1:20` into 80 and a date into a timestamp, and every reader turns `3.10` into 3.1, so the value changes with no error.

## Examples

```yaml title="Avoid"
warehouse:
  country: NO
  python: 3.10
  exportMode: 0755
  cutoff: 17:30
```

```yaml title="Prefer"
warehouse:
  country: "NO"
  python: "3.10"
  exportMode: "0755"
  cutoff: "17:30"
```
