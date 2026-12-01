---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: api-request
with: []
tightens: null
---

Every **API request** sets only the fields its **operation**'s declared **shape** lets a caller set, and the **identifier** a caller makes for what it creates, checked for its form. It never sets a field the **program** decides other than that **identifier**. Such fields include an owner, a role, a status and an **identifier**.

## Why

A caller who adds a field the program decides to a body otherwise sets it, granting itself a role or taking over another's record.

## Examples

```pseudo title="Avoid"
function updateProfile(request, context)
  call profiles.update(context.actor.userId, request.body, context)  # "role": "admin" is bound too
```

```pseudo title="Prefer"
let updateProfileInput = closed {
  displayName: optional string,
  locale: optional Locale,
}

function updateProfile(request, context)
  let changes = updateProfileInput.parse(request.body)

  call profiles.update(context.actor.userId, changes, context)
```
