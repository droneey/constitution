---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: rule
with: []
tightens: null
---

Every **rule** is about a **concept** its **statement** uses before its **exemption**, itself or through a kind of it.

## Why

A rule reaches the files where its subject occurs through its `about` concept's markers, so an `about` the statement never speaks of serves the rule where its subject is absent and hides it where its subject is present.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md
about:
  role: artefact
  concept: file
-->
Every **call across a process boundary** has a **timeout**.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md
about:
  role: call
  concept: call-across-a-process-boundary
-->
Every **call across a process boundary** has a **timeout**.
```
