---
level: must
fact-type: rule-lies-in-artefact
about:
  role: rule
  concept: rule
with: []
tightens: null
---

Every **rule** lies in the **layer** whose loss voids it. Nothing voids it: **core**. An aspect a **product** may lack, such as a **user** **interface**, an API or a **store** of its own: that capability's **chapter**. A **platform** or a **language**, its own specification included: that **platform**'s or that **language**'s **chapter**; a **format** on the wire, such as the body of an API's **answer**, is the **chapter**'s of the **contract** that carries it. A **library**, a **tool** or a vendor's service the project installs, runs or reaches: its **chapter** in the implementations **layer**. **Core** speaks of what every project it binds has, and of what **code** of any kind may meet without the project taking anything on: a **rule** of the **code slice** of what every project has, such as a command-line tool, a **library**, a static site, a backend, a mobile app or a data script, or of a kind of **value** or **work** any **code** may hold, such as a **time**, an **exact quantity**, an identity, a **secret**, a cryptographic key, a part the **user** can do without, input from outside, **work** run concurrently or repeated, or the **run** and the stop of a **program**; a **rule** of the **architecture slice**, the **workflow slice** or the **authoring slice** of what every project that keeps that **slice** has, or of the model of a pattern any of them may build, as domain-driven design's are, an **event** among them. A subject a project takes on by choice, such as a **store** of its own, a connection across a **network**, the logs it keeps for its **operators**, a **setting** read from its environment, **texts** kept apart for translation or a **format** it declares to others as a **contract**, belongs to the **chapter** of its capability, an existing one or a new one, even where a **rule** scoped to it would demand nothing of a project without it; a protocol, or a specification of what **programs** exchange, belongs to the **chapter** of the capability it serves. A **rule** whose **obligation** binds a kind of **value** or **work** any **code** may meet stays in **core**, even where its usual case is a subject taken on by choice, and one whose **obligation** exists only because of that subject goes to that subject's **chapter**.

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
