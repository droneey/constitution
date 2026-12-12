# Wire the tools

> `constitution presets write` puts into each tool's settings what the declared books give,
> so the tool holds their rules, and `constitution presets check` proves it still does.

## Write the presets

From the project's root:

```bash
constitution presets write
```

It writes every unit at once: each unit's `.droneey/constitution/presets.gen/`,
and the books' leaves in the unit's own root files, the import line among them.
Commit what it writes, as a lockfile is committed.
Run it again whenever a declaration, a book or its version changes.

A unit whose files its own formatter or fixer should tidy afterwards names that command
as its [`presets-written` hook](../reference/declaration.md#hooks).

## Keep your own keys beside them

The project's own keys stay in its root files, next to the import line and the books' leaves,
and every write leaves them as they are:

[In a project's own files](../reference/presets.md#in-a-projects-own-files "include")

A setting that holds a rule is never loosened to make the check pass:
lower the rule itself with an [override](override-a-rule.md),
and the next write takes its settings out.

## Check them in the project's check

Add `constitution presets check` to the project's own check,
as this repository's root `check:presets` script does.
It exits 3 on any difference and names each one,
so a stale write or a hand edit fails the check like any other breach.
