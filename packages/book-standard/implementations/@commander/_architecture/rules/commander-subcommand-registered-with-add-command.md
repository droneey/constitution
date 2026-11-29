---
level: must
fact-type: code-registers-code
about: {role: registered, concept: subcommand}
with: []
tightens: null
---

The root registers every **subcommand** it built with `addCommand` on the **program**, never as a stand-alone executable commander searches a **folder** for.

## Why

A subcommand the root did not register is missing from the one list of what the program answers, and a stand-alone executable is found by its file's name beside the entry script, by a search no file lists (commander's readme).

## Examples

```ts title="Avoid"
// src/root/program.ts
program.command('refund', 'Refund a paid order', { executableFile: 'shop-refund' });
```

```ts title="Prefer"
// src/root/program.ts
program.addCommand(createRefundCommand(dependencies).copyInheritedSettings(program));
```
