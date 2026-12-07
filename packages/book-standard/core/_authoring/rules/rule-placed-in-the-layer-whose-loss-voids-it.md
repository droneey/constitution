---
level: must
fact-type: rule-lies-in-artefact
about:
  role: rule
  concept: rule
with: []
tightens: null
---

Every **rule** lies in the **layer** whose loss voids it. A **rule** nothing voids, such as one on what every project it binds has or on the model of a pattern any project may build, as domain-driven design's are, lies in **core**. A **rule** on an aspect a **product** may lack or a subject a project takes on by choice, such as a **user** **interface**, a **store** of its own, a connection across a **network** or a **format** it declares as a **contract**, lies in that capability's **chapter**, even where a **rule** scoped to it would demand nothing of a project without it. A **rule** on a **format** on the wire or a protocol lies in the **chapter** of the capability it serves. A **rule** on a **platform** or a **language** lies in that **platform**'s or **language**'s **chapter**, and one on a **library**, a **tool** or a vendor's service the project installs, runs or reaches lies in its **chapter** of the implementations **layer**. A **rule** whose **obligation** binds a kind of **value** or **work** any **code** may meet, such as a **time**, a **secret**, input from outside or **work** run concurrently, stays in **core** even where its usual case is a subject taken on by choice.

## Why

A rule above its layer binds projects that lack its subject, and a core rule on a subject a project opts into, such as a store or a network, is read and weighed by every project that never took it on, so core fills with what most of its readers never meet, while a rule on what any code may meet, such as a time or a secret, moved into a capability is missed by every project that meets it without holding that capability, and a rule below its layer is missed by projects that have the subject but not the library.

## Examples

```text title="Avoid"
core/_code/rules/object-schema-strict.md
  Every object schema is a z.strictObject.
```

```text title="Prefer"
implementations/@schema/@zod/_code/rules/object-schema-strict.md
  Every object schema is a z.strictObject.
```
