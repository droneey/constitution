---
level: must
fact-type: function-decides-on-value
about:
  role: function
  concept: operation
with: []
tightens: null
---

Every uploaded file is accepted only when its content shows a kind its **operation** allows,
and its **extension** one it allows too.
Its declared type decides nothing, and its name decides nothing alone.

## Why

A caller gives a script an image's name and declared type,
and a check that trusts either stores and serves the script as an image,
while a file made to show an allowed kind in its content is still served by the kind its extension
names — OWASP File Upload Cheat Sheet.

## Examples

```pseudo title="Avoid"
function uploadAvatar(upload, context)
  if upload.declaredType is not "image/png" then
    throw new AvatarKindRefusedError(upload.declaredType)

  call avatars.save(context.actor.userId, upload.bytes, context)
```

```pseudo title="Prefer"
let avatarExtensions = { png: [".png"], jpeg: [".jpg", ".jpeg"] }

function uploadAvatar(upload, context)
  let kind = detectKindFromContent(upload.bytes)
  let allowed = avatarExtensions[kind] ?? []

  if getExtension(upload.name) is not in allowed then
    throw new AvatarKindRefusedError(kind)

  call avatars.save(context.actor.userId, upload.bytes, context)
```
