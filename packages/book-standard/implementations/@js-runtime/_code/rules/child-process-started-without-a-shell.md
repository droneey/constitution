---
level: must
fact-type: process-receives-value
about:
  role: process
  concept: process
with:
- typescript
tightens: null
---

No **process** is started through a shell. Its arguments go as an **array**, through `execFile`, `spawn` and the runtime's own forms of them, never through `exec`, `execSync` or the option `shell: true`.

## Why

A command line handed to a shell is parsed again, and a `;` or a `$(…)` in its input runs as a command of its own.

## Examples

```ts title="Avoid"
await exec(`pdf-render ${invoicePath} ${outputPath}`, { env: renderEnv });
```

```ts title="Prefer"
await execFile('pdf-render', [invoicePath, outputPath], { env: renderEnv });
```
