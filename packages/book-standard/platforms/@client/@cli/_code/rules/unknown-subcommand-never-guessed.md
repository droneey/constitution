---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: subcommand}
with: []
tightens: null
---

Every unknown **subcommand** or **flag** is a usage **error**, never guessed and run in place of what was typed. Exempt: one given beside a **help** **flag**, `-h` or `--help`, that neither follows `--` nor is the **value** of a **flag**.

## Why

A guess run in place of what was typed may be the destructive subcommand, and the person or the script that typed it never learns of the typo.

## Examples

```ts title="Avoid"
const command = commands.get(name) ?? findClosestCommand(name, commands); // "purg" runs purge

return command.run(rest, context);
```

```ts title="Prefer"
const command = commands.get(name);

if (command === undefined) {
  throw new UnknownSubcommandError(name, findClosestCommand(name, commands)?.name);
}

return command.run(rest, context);
```
