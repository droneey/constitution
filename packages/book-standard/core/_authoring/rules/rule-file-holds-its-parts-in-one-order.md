---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: rule
with: []
tightens: null
---

Every **rule**'s **file** holds its front matter, one blank line, its **statement**,
its `## Why` and its `## Examples`, in that order, and nothing else.

## Why

A file laid out its own way must be learned before it is read,
and a tool that reads a rule's statement,
Why and examples by their place misses a part put elsewhere, or reads a section of another kind,
such as a check, as part of the rule.

## Examples

```md title="Avoid"
---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: call-across-a-process-boundary
with: []
tightens: null
---
## Why

A call that waits without end holds its caller's resources.

Every **call across a process boundary** has a **timeout**.

## Check

grep for fetch without a signal
```

```md title="Prefer"
---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: call-across-a-process-boundary
with: []
tightens: null
---

Every **call across a process boundary** has a **timeout**.

## Why

A call that waits without end holds its caller's resources.

## Examples

...
```
