---
level: must
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: suppression
with: []
tightens: suppression-states-its-reason
---

Every **suppression** by a fingerprint in `.betterleaksignore` has its **reason** in a `#`
**comment** line above it, never after it on its line.

## Why

Betterleaks reads the words after a fingerprint as part of it,
so a reason written there voids the allowance, the finding stays reported,
and the reason is dropped to make the allowance work.

## Examples

```text title="Avoid"
# .betterleaksignore
ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad  the sample key of the docs
```

```text title="Prefer"
# .betterleaksignore
# Why: the provider's published sample key, shown in the docs
ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
```
