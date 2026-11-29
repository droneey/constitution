---
level: must
fact-type: code-holds-resource
about: {role: holder, concept: subcommand}
with: []
tightens: null
---

Every **subcommand** added with `addCommand` takes the **program**'s settings first. It calls `copyInheritedSettings(program)`, so its **output**, its **exit** override and its **help** are the **program**'s.

## Why

`addCommand` copies none of the settings `command()` copies, so a subcommand added bare writes its errors to the process's streams and exits on its own (commander's readme).

## Examples

```ts title="Avoid"
// src/root/program.ts
program.addCommand(createRefundCommand(dependencies));
```

```ts title="Prefer"
// src/root/program.ts
program.addCommand(createRefundCommand(dependencies).copyInheritedSettings(program));
```
