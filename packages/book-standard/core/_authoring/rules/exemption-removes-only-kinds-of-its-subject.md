---
level: must
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: exemption
with: []
tightens: null
---

Every **exemption** names only a kind of its **rule**'s subject, of a **concept** the subject is a kind of or of the **concept** its role takes, or an occurrence of its fact, and demands nothing of it.

## Why

An exemption is read as the place a rule stops, so a demand put there is missed by every reader who looks for demands before it and is lowered with a rule it never belonged to, while an exemption of something other than the subject, such as another rule or a technology, is a second rule in hiding.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. Exempt: a
call to a local socket, which must still end with its process.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. Exempt: a
call to a local socket.
```
