# Override a rule

> Lower a rule or a chapter that does not fit a unit, with a reason.

## Write the override

Add an item under `overrides` of the unit whose files the rule should not bind:
the root's for the files no other unit holds, a member's for the files in its folder.

[Overrides](../reference/declaration.md#overrides "include")

## Write the presets again

Run [`constitution presets write`](../reference/command-line.md#write).
The tools stop failing on a rule turned `off`; one lowered to `should` they still hold.

## Remove it

Delete the item, and the next `constitution presets write` puts the rule's settings back.
