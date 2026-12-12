---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: rule
with: []
tightens: null
---

Every **rule** opens with its **slogan**,
which states the core of the **rule**'s demand on its own in at most `${parameter.max-slogan-words}`
words.
Every later sentence of its **statement** narrows the **slogan** and never contradicts it.

## Why

A rule whose first sentence carries its lists and exceptions, or runs too long to hold in mind,
is misremembered by the reader who stops there,
and a later sentence that contradicts it is lost on that reader — the inverted pyramid.

## Examples

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Where it reaches a store, a broker or another service, a
**call across a process boundary** has a **timeout**.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. It holds
for a store, a broker or another service alike.
```

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary**, whether to a store, a broker,
a cache, a mail server or another service, has a **timeout** its caller
sets and passes on.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**.
```

```md title="Avoid"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. A call to
a store needs none.
```

```md title="Prefer"
<!-- core/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**. It holds
for a store, a broker or another service alike.
```
