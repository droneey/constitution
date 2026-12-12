---
level: should
fact-type: artefact-has-concern
about:
  role: artefact
  concept: comment
with: []
tightens: null
---

Every **comment** is **documentation** of what a **package** publishes, a **tool's directive**,
a **mark** or **documentation** another **rule** asks for, or a **reason** that gives a constraint,
a workaround, a decision or a **fact** of an **outside system** the **code** cannot carry.
A **comment** of no such kind, a to-do among them, is removed.
A **comment** that stands in for a **name**,
a **type** or an extracted **function** is replaced by it.
A **tool's directive** is written in its **tool**'s own form,
and a **reason comment** opens with the **reason marker**, `${parameter.reason-marker}`.
Exempt: a **comment** in a **generated file**.

## Why

A comment of no known kind cannot be judged where it stands,
so it stays whether or not it still holds;
a directive in a form its tool does not read does nothing while its reader takes it for one
that does, and a reason opened by no marker cannot be told from a comment
that only repeats the code.

## Examples

```pseudo title="Avoid"
# TODO: handle partial refunds later
# loop over the lines
for line in order.lines
  refundLine(line)
```

```pseudo title="Prefer"
# Why: the bank refunds each card charge on its own, never a sum of them
for line in order.lines
  refundLine(line)
```

```pseudo title="Avoid"
# the bank refunds each card charge on its own, never a sum of them
for line in order.lines
  refundLine(line)
```

```pseudo title="Prefer"
# Why: the bank refunds each card charge on its own, never a sum of them
for line in order.lines
  refundLine(line)
```

```pseudo title="Avoid"
# lint: ignore the next line, the cut-off is the bank's
let cutOffHour = 17
```

```pseudo title="Prefer"
# biome-ignore lint/style/noMagicNumbers: the cut-off is the bank's, fixed in its contract
let cutOffHour = 17
```
