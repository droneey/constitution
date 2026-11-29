---
level: must
fact-type: code-runs-work
about: {role: work, concept: work}
with: []
tightens: async-work-awaited-or-held-by-a-scope
---

Every **Ink app**'s **work** is awaited through its `waitUntilExit()` before the **program** sets its **exit code**.

## Why

An exit code set while an app still runs ends the run before the app has drawn its last frame or taken its last key, and reports an outcome the app has not reached.

## Examples

```tsx title="Avoid"
export const runSync = (command: SyncCommand): void => {
  render(<SyncProgress command={command} />, { stdout: process.stderr });
  process.exitCode = ExitCode.Success;
};
```

```tsx title="Prefer"
export const runSync = async (command: SyncCommand): Promise<void> => {
  const app = render(<SyncProgress command={command} />, { stdout: process.stderr });

  await app.waitUntilExit();
  process.exitCode = ExitCode.Success;
};
```
