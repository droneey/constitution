---
level: must
fact-type: code-makes-decision
about: {role: code, concept: composition-root}
with: []
tightens: composition-root-decides-nothing
---

The **composition root** implements the **logging facade** over the **pino instance** or its child, handing each **call** on as it is.

## Why

A facade that reshapes a call before pino sees it decides how records look in the root, where no case proves it, and hides from the mask and the `mixin` what it changed — the dependency inversion principle.

## Examples

```ts title="Avoid"
// src/root/logging.ts
export const createLog = (logger: pino.Logger): Log => ({
  info: (message, fields) =>
    logger.info({ ...fields, at: new Date().toISOString() }, message.toUpperCase()),
  error: (message, fields) => logger.error(fields, message),
});
```

```ts title="Prefer"
// src/root/logging.ts
export const createLog = (logger: pino.Logger): Log => ({
  info: (message, fields) => logger.info(fields, message),
  error: (message, fields) => logger.error(fields, message),
});
```
