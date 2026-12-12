---
level: must
fact-type: setting-lies-in-file
about:
  role: setting
  concept: own-setting
with: []
tightens: null
---

Every **own setting** adds to what the project's **chapters** compute: a further **setting**,
a stricter value, or a value that names the same thing for the project,
such as its own **path** to the same **program** or its own **files** a **rule**'s **term** covers
or leaves out.
None removes a **setting** that holds a **rule** or makes it reach less than the **rule** asks.
Exempt: an **own setting** that carries out an override lowering the **rule** its **setting** holds.

## Why

An own setting that loosens a computed one weakens a rule unseen,
where an override would have named the rule and its reason.

## Examples

```text title="Avoid"
computed  max-function-lines: 100
own       max-function-lines: 200
```

```text title="Prefer"
computed  max-function-lines: 100
own       max-function-lines: 60
own       generated: src/api.gen/
```
