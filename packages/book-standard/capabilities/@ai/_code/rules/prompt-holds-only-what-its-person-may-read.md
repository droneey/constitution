---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: model-prompt
with: []
tightens: null
---

Every **prompt** holds only what the **person** the **language model** answers may read.
Nothing that **person** may not read,
such as another **person**'s record or an internal **address**, is added to it.
No **prompt** holds a **secret**, such as a key, a **password** or a connection string.

## Why

A language model can be made to repeat its prompt, so whatever the prompt holds,
the person talking to it can read.

## Examples

```pseudo title="Avoid"
let prompt = buildSupportPrompt({
  order: order,   # carries its fraud score and staff notes
  question,
})
```

```pseudo title="Prefer"
let prompt = buildSupportPrompt({
  order: {
    number: order.number,
    status: order.status,
    lines: order.lines,
  },
  question,
})
```
