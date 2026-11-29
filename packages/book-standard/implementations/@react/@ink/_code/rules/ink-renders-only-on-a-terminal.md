---
level: must
fact-type: code-performs-effect
about: {role: code, concept: ink-tree}
with: []
tightens: null
---

Every **Ink tree** renders only while animation and cursor movement are on for its stream, `CI` is unset and the **run** asks for no plain **output**.

## Why

Ink's frames carry cursor movement and colour, which fill a pipe or a log with escape codes, and even its non-interactive mode writes a last frame laid out for a terminal width the reader of a log never has.

It builds on `styling-only-on-a-terminal`.

## Examples

```ts title="Avoid"
const isInteractive = process.stderr.isTTY;
```

```ts title="Prefer"
const isInteractive =
  supportsStyling(process.stderr, process.env) && process.env.CI === undefined && !options.isPlain;
```
