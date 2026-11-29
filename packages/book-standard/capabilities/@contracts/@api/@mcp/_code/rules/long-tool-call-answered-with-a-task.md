---
level: should
fact-type: function-returns-value
about: {role: function, concept: mcp-tool}
with: []
tightens: null
---

Where its client supports the protocol's tasks extension, every **MCP tool** **call** that may outlast the client's patience answers with a task.

## Why

A client with no news from a call cuts it at its timeout, while a task lets it follow the work without holding the call open.

## Examples

```pseudo title="Avoid"
function exportOrders(args, context)
  let file = buildOrdersExport(args.range, context)

  return toolResult({ fileUrl: file.url })
```

```pseudo title="Prefer"
function exportOrders(args, context)
  if not context.client.supportsTasks then
    return exportOrdersWithProgress(args, context)

  let task = exportTasks.start(args.range, context)

  return taskResult(task.id)
```
