---
level: should
fact-type: code-imports-dependency
about: {role: importer, concept: module}
with: []
tightens: null
---

Ink, and every **module** that imports it, is reached only through a dynamic `import()` on the **path** that renders to a terminal, and no **module** the plain **path** loads imports it.

## Why

Ink and React take tens of milliseconds and megabytes to load, which a program a tool runs as its hook on every event, or a command in a pipe, pays on each run for output it never draws.

## Examples

```ts title="Avoid"
import { renderSyncReport } from './sync-report.ink';

export const reportSync = async (report: SyncReport, isInteractive: boolean): Promise<void> => {
  if (isInteractive) {
    await renderSyncReport(report);

    return;
  }

  process.stderr.write(formatSyncReport(report));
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
