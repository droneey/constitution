---
level: should
fact-type: change-includes-artefact
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every new **dependency**, an **extension of an agent** included, is vetted before it is added.
It is checked against the signs of a malicious **package**,
such as a **name** one typo from a popular one, a recent first **release** or change of owner,
few **downloads**, no published **source** or obfuscated **code**.
Its **name** is confirmed in the **registry** as the intended project,
rather than taken from generated **code**.

## Why

A dependency runs with the project's rights, so one added unvetted,
as a name generated code invented, runs its author's code in every build.

## Examples

```text title="Avoid"
Generated code imports
iso8601-duraton; installed it.
```

```text title="Prefer"
Need: parse ISO 8601 durations,
  ~200 lines of edge cases of
  our own
Name: iso8601-duration, the
  intended project on the
  registry
First release 2019, one owner,
  2.1M downloads a week
Source repository linked, code
  readable
```
