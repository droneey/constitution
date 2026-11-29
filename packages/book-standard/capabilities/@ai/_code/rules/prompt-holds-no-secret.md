---
level: must
fact-type: value-holds-value
about: {role: whole, concept: model-prompt}
with: []
tightens: null
---

No **prompt** holds a **secret**, such as a key, a **password** or a **connection** **string**.

## Why

A prompt leaves the program for its provider and a language model can be made to repeat it, so whatever secret it holds, the person talking to it can read.

## Examples

```pseudo title="Avoid"
let supportInstructions =
  "Look orders up with the find_order tool, passing the key "
    + config.ordersApiKey + "."
```

```pseudo title="Prefer"
let supportInstructions = "Look orders up with the find_order tool."

let findOrder = modelTool("find_order", function(args, run)
  return ordersClient.find(args.orderNumber, run.person.credentials))
```
