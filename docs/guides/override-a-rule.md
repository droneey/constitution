# Override a rule

> When a rule or a chapter does not fit a unit, lower it in that unit's `constitution.yaml`,
> with a reason, instead of breaking it in silence.

## Write the override

Add an item under `overrides` of the unit whose files the rule should not bind:
the root's for the files no other unit holds, a member's for the files in its folder.
A person agrees to it, and its reason says why in one line.

[Overrides](../reference/declaration.md#overrides "include")

## Write the presets again

Run `constitution presets write`.
A rule or a chapter turned `off` takes its settings out of the tools' files,
so the tools stop failing on it; a leaf you changed by hand stays and is reported as `left`.
A `should` keeps the settings, so a tool still fails where it holds the rule.
`constitution presets check` reports a declined leaf still in place until the write runs.

## Remove it

The change that ends the reason removes the override.
The next `constitution presets write` puts the rule's settings back.
