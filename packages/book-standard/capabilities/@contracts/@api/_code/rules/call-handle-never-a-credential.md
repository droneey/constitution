---
level: must
fact-type: function-decides-on-value
about:
  role: value
  concept: call-handle
with: []
tightens: null
---

No **call handle** ever authenticates its caller by itself. Every **call handle** comes from a cryptographic random source.

## Why

A handle that stands in for a credential lets whoever holds it, from a log or a shared link, act as the caller who got it.

## Examples

```pseudo title="Avoid"
function downloadExport(request, context)
  let export = exports.find(request.handle, context)

  return export.file
```

```pseudo title="Prefer"
function downloadExport(request, context)
  let export = exports.find(request.handle, context)

  if export is <absent> or export.ownerId is not context.actor.userId then
    throw new ExportNotFoundError(request.handle)

  return export.file
```
