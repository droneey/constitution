---
level: must
fact-type: code-maps-value
about: {role: from, concept: model-output}
with: []
tightens: null
---

No **model output** that fails its **schema** is repaired by guessing what the **language model** meant.

## Why

A repair that guesses passes on data the language model never gave, and the program acts on it as if it had.

## Examples

```pseudo title="Avoid"
function readTriage(text)
  let parsed = ticketTriageSchema.parse(text)

  when parsed
    is Valid then return parsed.value
    is Invalid then return { queue: guessQueue(text), urgent: false }
```

```pseudo title="Prefer"
function readTriage(text)
  let parsed = ticketTriageSchema.parse(text)

  when parsed
    is Valid then return parsed.value
    is Invalid then throw new TriageSchemaError(parsed.problems)
```
