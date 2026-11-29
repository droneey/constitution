---
level: should
fact-type: artefact-lies-in-artefact
about: {role: container, concept: statement}
with: []
tightens: null
---

Every **statement**'s **exemptions** sit in its one last sentence, opened by the word Exempt and a colon, and in no other sentence.

## Why

An exception met before the rule is taken for the rule itself, and exceptions spread over the sentences are not found in one place — the exceptions SEI CERT lists after a rule.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Except for a call to a local socket, every **call across a process
boundary** has a **timeout**. It holds for a store or a broker, save
where the client sets one itself.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. It holds
for a store, a broker or another service alike. Exempt: a call to a
local socket, and a client that sets its own.
```
