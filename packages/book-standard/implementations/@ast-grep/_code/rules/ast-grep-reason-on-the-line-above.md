---
level: must
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: suppression
with: []
tightens: suppression-states-its-reason
---

Every ast-grep **suppression**'s **reason** stands in a **comment** of its own on the line above it.
It is never written inside the **suppression**'s **comment**.

## Why

ast-grep reads the words after `ast-grep-ignore:` as rule ids,
so a reason written there is read as a rule,
and a change to how it reads them can turn the suppression off or widen it.

## Examples

```py title="Avoid"
# ast-grep-ignore: function-within-its-limits@python  the standard prints it as one listing
def compute_checksum(block: bytes) -> int:
```

```py title="Prefer"
# Why: the standard prints the algorithm as one listing, and it is read beside it.
# ast-grep-ignore: function-within-its-limits@python
def compute_checksum(block: bytes) -> int:
```
