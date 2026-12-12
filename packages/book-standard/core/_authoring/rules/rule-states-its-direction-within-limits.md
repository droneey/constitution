---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: statement
with: []
tightens: null
---

Every **statement** gives the direction and the limits a reviewer checks,
never a list of every case other than the list of a **set** the **rule** depends on whole.
It introduces each **example** it names by "such as".

## Why

A rule that lists every case reads as closed and is broken by the first case it missed,
an example named without "such as" reads as the whole of the rule's scope,
so the case it did not name is taken to be allowed,
and a rule that gives no limits cannot be checked.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every call to a database, a cache, a queue, a mail server or a
payment service has a **timeout**.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**, such as a
call to a store, a broker or another service.
```

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary**, to a store, a broker or
another service, has a **timeout**.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**, such as a
call to a store, a broker or another service.
```
