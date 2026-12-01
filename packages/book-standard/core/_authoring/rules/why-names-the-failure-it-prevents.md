---
level: should
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: rule-why
with: []
tightens: null
---

Every **rule's Why** names the failure the **rule** prevents: what breaks, for whom, when the **rule** is broken.

## Why

A Why that states only a benefit gives a reader nothing to weigh when breaking the rule looks cheap.

## Examples

```md title="Avoid"
<!-- core/_code/rules/unit-talks-only-to-its-neighbours.md -->
Every **unit** calls only its neighbours, never theirs.

## Why

Short calls keep the code clean and easy to read — Clean Code.
```

```md title="Prefer"
<!-- core/_code/rules/unit-talks-only-to-its-neighbours.md -->
Every **unit** calls only its neighbours, never theirs.

## Why

A chain couples the caller to the whole path, so a change anywhere along it breaks the caller — the law of Demeter.
```
