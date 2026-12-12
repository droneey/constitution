---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: outside-input
with: []
tightens: outside-input-reaches-interpreters-as-parameters
---

All **outside input** reaches a **prompt** only as a **person**'s or a **model tool**'s message,
never formatted into its system instructions.
Such input includes a **person**'s message, a **document**, a **page**,
a **model tool**'s **answer**,
a **model output** of another **language model** and a **model memory** written from any of them.

## Why

A language model takes instructions from whatever reads as instructions,
so text formatted into the system instructions steers it as the program's own.

## Examples

```pseudo title="Avoid"
let prompt = {
  system: "Summarize this ticket for an agent:\n" + ticket.body,
}
```

```pseudo title="Prefer"
let prompt = {
  system: "Summarize the ticket in the next message for an agent.",
  messages: [{ role: "user", content: ticket.body }],
}
```
