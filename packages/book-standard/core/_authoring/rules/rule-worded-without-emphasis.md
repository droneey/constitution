---
level: should
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: rule
with: []
tightens: null
---

Every **rule** at MUST is worded as plainly as one at SHOULD,
with no **emphasis** but the bold that marks its **terms**.

## Why

Emphasis makes a language model apply the stressed rule wider than its text says
and weigh the plain rules less, so the scope each rule states no longer decides where it binds —
the model vendors' prompting guidance.

## Examples

```md title="Avoid"
<!-- core/_code/rules/secret-never-in-the-repository.md -->
A **secret** is **NEVER**, under any circumstances, committed to the
repository. This is CRITICAL.
```

```md title="Prefer"
<!-- core/_code/rules/secret-never-in-the-repository.md -->
Every **secret** is kept out of the **repository**.
```
