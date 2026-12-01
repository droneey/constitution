---
level: should
fact-type: run-executes-artefact
about:
  role: run
  concept: run
with: []
tightens: null
---

Every **run** under `CI` uses Hypothesis's own profile `ci`. That profile sets, among others, `derandomize=True` and `database=None`, and the project registers no profile of that **name** and loads no other.

## Why

A CI run that draws new inputs, or reads a database kept from an earlier run, can go red once and green on a rerun of the same code, and the failure is waved through as flaky; Hypothesis's own `ci` profile draws the same inputs on every run of the same code.

## Examples

```py title="Avoid"
# tests/conftest.py
settings.register_profile("ci", max_examples=500, deadline=None)

if os.environ.get("CI"):
    settings.load_profile("ci")
```

```py title="Prefer"
# tests/conftest.py
settings.register_profile("local", deadline=None)

if not os.environ.get("CI"):
    settings.load_profile("local")
```
