---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: set-member}
with: []
tightens: outside-code-written-out-on-its-member
---

In a **typed file**, every **member** of a numeric `enum` of another party's numbers has its number written. No **member** takes the number the compiler counts on from the **member** before it.

## Why

A member left without its number takes the one after its neighbour's, so a member added or moved in the list stands for a code its party gives another meaning, and the compiler passes it.

## Examples

```ts title="Avoid"
export enum ExitCode {
  Ok = 0,
  Failure,
  Usage,
}
```

```ts title="Prefer"
export enum ExitCode {
  Ok = 0,
  Failure = 1,
  Usage = 2,
}
```
