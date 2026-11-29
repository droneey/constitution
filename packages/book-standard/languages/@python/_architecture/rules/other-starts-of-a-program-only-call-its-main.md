---
level: should
fact-type: code-calls-code
about: {role: caller, concept: file}
with: []
tightens: null
---

Every `__main__.py` **file**, and every script that `[project.scripts]` names, only calls its **program**'s `main()`.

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
