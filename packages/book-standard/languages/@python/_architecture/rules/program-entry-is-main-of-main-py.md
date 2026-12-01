---
level: should
fact-type: code-lies-in-artefact
about:
  role: container
  concept: entry-file
with: []
tightens: null
---

Every **program**'s entry is the **function** `main()` of its **entry file** at the top of its **import package**.

## Why

A program started its own way by its script, by `python -m` and by its host runs a different start in each, and a fix made to one misses the others.

## Examples

```py title="Avoid"
# src/shop/__main__.py
from shop.root import run_program

run_program()

# src/shop/cli.py
from shop.root import run_program


def start() -> None:
    run_program(workers=4)  # a start of its own
```

```py title="Prefer"
# src/shop/main.py
from shop.root import run_program


def main() -> None:
    run_program()

# src/shop/__main__.py
from shop.main import main

main()
```
