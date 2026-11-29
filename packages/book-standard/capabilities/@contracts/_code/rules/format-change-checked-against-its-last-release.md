---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: shared-format}
with: []
tightens: null
---

Every change to a **shared format** is checked against its last release. The check fails on every change that breaks a reader or a writer of that release, such as a removal, a rename, a narrowed **type** or a new required part. Exempt: a change to the **format** of a **store** whose readers all stop while that **format** changes, and the removal of an old form its readers and writers have all left or were told would go on a date now past.

## Why

A breaking change reads like any other in review, so one that no check compares with what was released ships and breaks every reader and writer still on the old form.

## Examples

```text title="Avoid"
$ check
specs        214 passed
```

```text title="Prefer"
$ check
specs        214 passed
contracts    order-placed.schema.json against release 3.4.0
             breaking: field "total" renamed to "amount"
             failed
```
