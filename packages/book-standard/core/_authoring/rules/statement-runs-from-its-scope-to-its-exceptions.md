---
level: should
fact-type: artefact-lies-in-artefact
about: {role: container, concept: statement}
with: []
tightens: null
---

Every **statement** runs in one order: its scope or condition first where it has one, then its subject and **obligation** with the prohibition of the contrary, then its limits.

## Why

An exception met before the rule is taken for the rule itself, and a slogan that opens with what not to do is followed less reliably by people and language models alike — the EARS templates.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Never let a call across a process boundary wait without end: every
one has a **timeout**.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. It holds
for a store, a broker or another service alike.
```
