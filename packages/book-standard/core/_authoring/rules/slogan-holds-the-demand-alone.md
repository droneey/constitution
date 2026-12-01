---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: slogan
with: []
tightens: null
---

Every **slogan** states its **rule**'s demand alone, with no **exemption**, no **reason** and no second demand.

## Why

The slogan is the rule's catalogue line, read without the rest of its statement, so an exemption or a reason there is taken for part of the demand, and a second demand there is served and lowered as one with the first — the inverted pyramid.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**, except a
call to a local socket, because a call that waits without end holds its caller.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. Exempt: a
call to a local socket.
```
