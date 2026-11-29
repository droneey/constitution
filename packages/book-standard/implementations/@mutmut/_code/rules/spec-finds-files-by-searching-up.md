---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: spec}
with: []
tightens: null
---

Every **spec** finds a **file** outside ${parameter.separate-spec-folder}/ by searching up from `Path(__file__)`, never by counting `Path(__file__).parents` to a fixed depth.

## Why

Mutmut copies `src/` and `tests/` into `mutants/` and runs the specs there, a folder deeper, so a fixed count misses the file and the specs fail before any mutant runs.

## Examples

```py title="Avoid"
_FIXTURES: Final = Path(__file__).parents[2] / "fixtures" / "invoices"
```

```py title="Prefer"
def _find_up(name: str) -> Path:
    for folder in Path(__file__).parents:
        if (folder / name).exists():
            return folder / name
    raise FileNotFoundError(name)


_FIXTURES: Final = _find_up("fixtures") / "invoices"
```
