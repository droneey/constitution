---
level: must
fact-type: call-carries-value
about: {role: value, concept: call-handle}
with: []
tightens: null
---

Every **call handle** that is expired or unknown is answered as an **expected failure** that says so.

## Why

A caller recovers from an expired handle only if the answer says it expired.

## Examples

```pseudo title="Avoid"
function readExportState(request, context)
  let export = exports.findOwned(request.handle, context.actor.userId, context)

  return { state: export.state, file: export.file }
```

```pseudo title="Prefer"
function readExportState(request, context)
  let export = exports.findOwned(request.handle, context.actor.userId, context)

  when export
    is <absent> then throw new ExportHandleUnknownError(request.handle)
    is ExpiredExport then throw new ExportHandleExpiredError(request.handle)
    is CurrentExport then return { state: export.state, file: export.file }
```
