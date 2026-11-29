---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: log-record}
with: []
tightens: null
---

Every **log record** of a **failure** carries the **failure**'s code, its chain of causes and its stack as fields, each of them that the **failure** carries. A **failure** may carry no code, as a **defect** the runtime raised, or no stack, as a **failure** returned as a **value**.

## Why

An operator counts failures by their code and finds the bug from the cause and the stack, and a failure logged by its message alone gives neither.

## Examples

```pseudo title="Avoid"
logger.error("payment failed", { message: failure.message })
```

```pseudo title="Prefer"
logger.error("payment failed", {
  code: failure.code,
  causes: getCauseChain(failure),
  stack: failure.stack
})
```
