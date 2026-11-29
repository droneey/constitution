---
level: must
fact-type: code-performs-effect
about: {role: code, concept: program}
with: []
tightens: null
---

While Ink does not render, such as into a pipe, a file, CI or a commit **hook**, every **program** prints the same content as plain **text**, without Ink.

## Why

A program that shows its content only through Ink leaves a pipe or a log without what a person at a terminal sees, so whoever reads it misses the result.

## Examples

```ts title="Avoid"
export const reportSync = async (report: SyncReport, isInteractive: boolean): Promise<void> => {
  if (isInteractive) {
    await renderSyncReport(report);
  }
};
```

```ts title="Prefer"
export const reportSync = async (report: SyncReport, isInteractive: boolean): Promise<void> => {
  if (isInteractive) {
    await renderSyncReport(report);

    return;
  }

  process.stderr.write(formatSyncReport(report));
};
```
