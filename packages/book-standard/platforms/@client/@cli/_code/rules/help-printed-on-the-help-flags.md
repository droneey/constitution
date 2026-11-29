---
level: must
fact-type: process-receives-value
about: {role: value, concept: flag}
with: []
tightens: null
---

Every **help** **flag**, `-h` or `--help`, prints its **help** on **standard output**, whatever other arguments stand beside it. That **help** is the one of the **subcommand** it is given to, or of the **program** where it is given to none or to an unknown one. Exempt: one that follows `--` or is the **value** of a **flag**.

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
