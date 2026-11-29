---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: suppression}
with: []
tightens: suppression-names-the-rule-it-silences
---

Every ast-grep **suppression** names one **lint rule**, as `ast-grep-ignore: <slug>@<language>` in a **comment** of the line it silences or of the line above. It is never the bare `ast-grep-ignore`.

## Why

A bare `ast-grep-ignore` silences every rule on its line, those that hold other obligations among them, and a comment that names several rules silences findings nobody meant to.

## Examples

```ts title="Avoid"
export const nightlyReport: Job = {
  // Why: the scheduler calls a job's `run`, the name its Job contract imposes.
  // ast-grep-ignore
  async run() {
    await reports.sendNightly();
  },
};
```

```ts title="Prefer"
export const nightlyReport: Job = {
  // Why: the scheduler calls a job's `run`, the name its Job contract imposes.
  // ast-grep-ignore: ast-grep-refuses-empty-verbs@typescript
  async run() {
    await reports.sendNightly();
  },
};
```
