---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: tool-server}
with: []
tightens: null
---

Every **tool server**'s instructions change only with a release. They come from the **program**'s **code**, never built from stored data, a caller's input or anything fetched at **run** time.

## Why

A client hands the server's instructions to the language model as guidance it obeys, so instructions built from data let that data steer the model past what was approved.

## Examples

```pseudo title="Avoid"
let server = createToolServer({
  name: "shop",
  instructions: settings.get("tool_server_instructions"),
})
```

```pseudo title="Prefer"
let shopInstructions = "Find an order with orders_search before acting on it. Refunds wait for the person's approval."

let server = createToolServer({
  name: "shop",
  instructions: shopInstructions,
})
```
