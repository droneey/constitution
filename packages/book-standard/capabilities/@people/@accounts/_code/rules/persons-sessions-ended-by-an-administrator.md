---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: session}
with: []
tightens: null
---

Every **person**'s **sessions** can be ended by an administrator.

## Why

A person who can neither reach nor recover their account otherwise has no one who can shut out the session that holds it.

## Examples

```text title="Avoid"
Operations on sessions     Caller
  list-own-sessions        the person
  end-own-session          the person
```

```text title="Prefer"
Operations on sessions     Caller
  list-own-sessions        the person
  end-own-session          the person
  end-persons-sessions     an administrator
```
