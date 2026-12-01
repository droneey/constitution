---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: rights-request
with: []
tightens: null
---

Every **request about a person's data** is answered only once the requester is shown to be that **person**: by their sign-in where they have an account, otherwise by a check proportionate to the data.

## Why

An export sent to an impostor is a breach, and an erasure on a stranger's word destroys a person's data.

## Examples

```pseudo title="Avoid"
# composition/data-rights/presentation/bindings/commands/request-export
function onRequestExport(request, requestExport, context)
  await requestExport({ email: request.body.email }, context)  # anyone may name anyone's address

  return accepted()
```

```pseudo title="Prefer"
# composition/data-rights/presentation/bindings/commands/request-export
function onRequestExport(request, requestExport, context)
  if context.session is <absent> then
    return unauthenticated()

  await requestExport({ personId: context.session.personId }, context)

  return accepted()
```
