---
level: should
fact-type: code-performs-effect
about: {role: code, concept: mcp-tool}
with: []
tightens: null
---

Where an **API request** asks for progress and its client supports no task, every long **MCP tool** **call** sends progress notifications. It sends them on its response stream, and a **call** is long when it may outlast the client's patience.

## Why

A client with no news from a call it cannot follow as a task cuts it at its timeout, and progress is the one news the protocol then carries.

## Examples

```pseudo title="Avoid"
function exportOrdersWithProgress(args, context)
  for month in args.months
    call writeMonth(month, context)

  return toolResult({ fileUrl: buildExportUrl(args) })
```

```pseudo title="Prefer"
function exportOrdersWithProgress(args, context)
  for (month, index) in args.months
    call writeMonth(month, context)
    if context.progressToken is not <absent> then
      call context.notify("notifications/progress", {
        progressToken: context.progressToken,
        progress: index + 1,
        total: args.months.length,
      })

  return toolResult({ fileUrl: buildExportUrl(args) })
```
