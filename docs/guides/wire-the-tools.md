# Wire the tools

> Write the settings the declared books give into the project's own tools, and keep them current.

## Write the presets

From the project's root:

```bash
constitution write
```

It writes every unit at once: each unit's `.droneey/constitution/presets.gen/`,
and the books' leaves in the unit's own root files, the import line among them.
Commit what it writes, as a lockfile is committed.
Run it again whenever a declaration, a book or its version changes.

A unit whose files its own formatter or fixer should tidy afterwards names that command
as its [`presets-written` hook](../reference/declaration.md#hooks).

## Keep your own keys beside them

The project's own keys stay in its root files, next to the import line and the books' leaves,
and every write leaves them as they are.
Which leaves are the books', and what a write does to a list they share with the project,
is in [In a project's own files](../reference/presets.md#in-a-projects-own-files).

To take a rule's settings out, [override the rule](override-a-rule.md) and write again.

## Check them in the project's check

Make `constitution check` a part of the project's own check: add a script that runs it,
as [Run the check in CI](check-in-ci.md#the-projects-check) shows.
It names each difference and [exits](../reference/command-line.md#exit-codes) non-zero,
so a stale write or a hand edit fails the check like any other breach,
and it checks the project's own books beside them.
