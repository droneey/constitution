---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: program
with: []
tightens: null
---

Every Ink **program** renders only on a terminal and prints the same content as plain **text** everywhere else. An **Ink tree** renders only while animation and cursor movement are on for its stream, `CI` is unset and the **run** asks for no plain **output**. Ink is reached only through a dynamic `import()` on the terminal path. A tree that shows progress, a **prompt** or a status renders to **standard error**. Finished lines go through `<Static>`. An app that reads keys sets `exitOnCtrlC` to `false` and ends the **run** with the interrupt's **exit code** on Ctrl-C.

## Why

A pipe or a log otherwise misses the result or gets a spinner in its data, Ink costs every plain run its load time, and Ctrl-C in raw mode would exit as a success — Ink's documentation.

## Examples

```ts title="Avoid"
import { renderSyncReport } from './sync-report.ink';

export const reportSync = async (report: SyncReport, isInteractive: boolean): Promise<void> => {
  if (isInteractive) {
    await renderSyncReport(report);
  }
};
```

```ts title="Prefer"
export const reportSync = async (report: SyncReport, isInteractive: boolean): Promise<void> => {
  if (isInteractive) {
    const { renderSyncReport } = await import('./sync-report.ink');
    await renderSyncReport(report);
    return;
  }

  process.stderr.write(formatSyncReport(report));
};
```

```tsx title="Avoid"
render(<OrderPicker orders={orders} onPick={onPick} />);
```

```tsx title="Prefer"
render(<OrderPicker orders={orders} onPick={onPick} onInterrupt={stop.interrupt} />, {
  stdout: process.stderr,
  exitOnCtrlC: false,
});
```
