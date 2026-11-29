---
level: must
fact-type: failure-carried-by-value
about: {role: carrier, concept: exit-code}
with: []
tightens: null
---

Every outcome a caller branches on takes an **exit code** of its own in the **program**'s map.

## Why

A caller that cannot tell two outcomes apart by the code alone reads them from the program's messages, which change at the first rewording, or treats both alike.

## Examples

```ts title="Avoid"
const plan = await planRepricing(input, context);
stdout.write(renderRepricingPlan(plan));

return ExitCode.Success; // a script reads the text to learn whether prices change
```

```ts title="Prefer"
const plan = await planRepricing(input, context);
stdout.write(renderRepricingPlan(plan));

return plan.changes.length > 0 ? ExitCode.ChangesFound : ExitCode.Success;
```
