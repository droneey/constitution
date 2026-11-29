---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: subcommand}
with: []
tightens: null
---

No **subcommand** answers to a prefix of its **name**. Exempt: an alias the **program** declares and keeps.

## Why

A prefix that works today runs another subcommand once a new one shares its start, and the scripts that typed it go wrong without a word.

## Examples

```ts title="Avoid"
const command = [...commands.values()].find((candidate) => candidate.name.startsWith(name)); // "exp" runs export until expire ships
```

```ts title="Prefer"
const aliases = new Map<string, Subcommand>([["ls", listOrdersCommand]]);

const command = commands.get(name) ?? aliases.get(name);
```
