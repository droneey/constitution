---
level: must
fact-type: code-performs-effect
about: {role: effect, concept: exit}
with: []
tightens: null
---

Every **help** **flag**, `-h` or `--help`, ends the **run** by an **exit** with **exit code** 0, whatever other arguments stand beside it. Exempt: one that follows `--` or is the **value** of a **flag**.

## Why

Help is how a person or an agent discovers a program, and help that needs every other argument right first cannot be reached when they are wrong.

## Examples

```ts title="Avoid"
const { values } = parseArgs({ args, options }); // a bad flag throws before --help is read

if (values.help === true) {
  stdout.write(exportOrdersHelp);
  return ExitCode.Success;
}
```

```ts title="Prefer"
const loose = parseArgs({ args, options, strict: false });

if (loose.values.help === true) {
  stdout.write(exportOrdersHelp);
  return ExitCode.Success;
}

const { values } = parseArgs({ args, options });
```
