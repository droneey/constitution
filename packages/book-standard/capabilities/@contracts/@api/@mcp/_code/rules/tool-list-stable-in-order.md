---
level: should
fact-type: value-derived-from-value
about: {role: derived, concept: list-of-tools}
with: []
tightens: null
---

Every **tool server**'s **list of tools** stays the same, in the same order, while its **code** and its caller's grants are unchanged.

## Why

Clients cache the list, and a reordered list misses the language model's prompt cache on every call.

## Examples

```pseudo title="Avoid"
function listTools(context)
  return registeredTools
    .filter(tool => context.grants.allow(tool.name))
    .sortBy(tool => toolUsage.countCallsToday(tool.name))
```

```pseudo title="Prefer"
function listTools(context)
  return registeredTools
    .filter(tool => context.grants.allow(tool.name))
    .sortBy(tool => tool.name)
```
