---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: statement
with: []
tightens: null
---

Every **term** a **statement** uses is written in bold, in its preferred **word**.

## Why

A statement's bold words are all that the checker and the delivery read of it, so a term left plain names nothing: the rule is not served where its subject occurs, and its words are not checked against its reach. An admitted word in bold still names its concept, but a reader meets two words for one concept, so the check asks for the preferred one; where the rules would rather write the admitted one, the concept's choice of preferred word is the defect, and the vocabulary changes it.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every call across a process boundary has a timeout.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**.
```
