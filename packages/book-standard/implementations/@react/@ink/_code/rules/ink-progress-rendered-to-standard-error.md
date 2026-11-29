---
level: must
fact-type: code-performs-effect
about: {role: code, concept: ink-tree}
with: []
tightens: null
---

Every **Ink tree** that shows progress, a **prompt** or a status renders to **standard error**, through `render`'s `stdout` option set to **standard error**. Only a tree that is the command's result renders to **standard output**.

## Why

Ink writes to standard output unless told otherwise, so a spinner left at the default lands in the pipe that carries the result and corrupts what the next program reads.

It builds on `standard-output-holds-only-data`.

## Examples

```tsx title="Avoid"
const app = render(<ExportProgress events={events} />);
```

```tsx title="Prefer"
const app = render(<ExportProgress events={events} />, { stdout: process.stderr });
```
