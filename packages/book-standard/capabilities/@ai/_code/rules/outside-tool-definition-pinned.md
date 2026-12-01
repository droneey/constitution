---
level: must
fact-type: code-offers-code
about:
  role: offered
  concept: model-tool
with: []
tightens: null
---

Every **model tool** offered to a **language model** has the definition the **program** last reviewed. No definition that arrived with the **request** is offered.

## Why

A model tool's description is a prompt its author can write or rewrite at any time, so a definition sent with the request or changed on its server since its review turns the language model against its own program.

## Examples

```pseudo title="Avoid"
function selectToolsForRun(request, catalogServer)
  return request.tools + catalogServer.listTools()
```

```pseudo title="Prefer"
let reviewedTools = {
  trackShipment: "sha256:9f2c41e07b",
  findOrderByNumber: "sha256:31d8a6c2f0",
}

function selectToolsForRun(catalogServer)
  let definitions = catalogServer.listTools()

  for definition in definitions
    if hash(definition) is not reviewedTools[definition.name] then
      throw new ToolDefinitionChangedError(definition.name)

  return definitions
```
