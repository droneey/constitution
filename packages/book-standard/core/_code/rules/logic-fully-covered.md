---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: logic-under-coverage
with: []
tightens: null
---

All **logic under coverage** is covered in full by the **specs** of its **boundaries**. Coverage is every line and every **function**, and every **branch** where the **test runner** measures them, counted over the **unit specs** together with the **integration specs** of an **implementation** over an **outside system** whose **engine** runs in the **sandbox**; **end-to-end specs** count toward no coverage. Exempt: the **code** of a **generated file**, of an **entry file** while it decides nothing and of **test code**, and **code** a project leaves out of coverage explicitly, by **name** in the coverage **tool**'s **configuration** or by a **mark** in the **code**, each with its **reason**.

## Why

A line no spec reaches is a missing case, where a bug waits unseen, or dead code, and code over a real engine that only its unit specs could cover is reached through a driver faked for its lines, which passes the gate while its mismatches with the engine ship.

## Examples

```text title="Avoid"
coverage   lines 91%
           branches 84%
threshold  80%: passed
```

```text title="Prefer"
coverage   lines 100%
           functions 100%
           branches 100%
left out   the entry files, root/
           and *.gen, which decide
           nothing
threshold  100%: passed
```
