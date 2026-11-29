---
level: should
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: run}
with: []
tightens: null
---

Every **run** that changes many things at once, or anything it cannot restore, offers `--dry-run`. Such **runs** include one over every **file** a **pattern** matches and a migration that rewrites every record. Given it, the **run** shows what it would do and changes nothing.

## Why

A pattern or a flag such as `--all` reaches far more than its user pictured, and a deploy or a migration that destroys nothing it cannot restore, and nothing its arguments do not name, is never held back for a confirmation, so its user learns its reach from the damage, while a script or an agent that must see what an irreversible run would do has no way to ask but to start the run and refuse its confirmation.

## Examples

```ts title="Avoid"
const plan = await planRepricing(input, context);

await applyRepricing(plan, context); // its reach is learnt from the damage
return ExitCode.Success;
```

```ts title="Prefer"
const plan = await planRepricing(input, context);

if (values["dry-run"] === true) {
  stdout.write(renderRepricingPlan(plan));
  return ExitCode.Success;
}

await applyRepricing(plan, context);
return ExitCode.Success;
```
