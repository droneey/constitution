---
level: should
fact-type: value-derived-from-value
about: {role: derived, concept: pending-item}
with: [integrations]
tightens: null
---

Every **pending item** a **person** creates through a **remote system** is shown from the **write**'s input until the system answers the **write**.

## Why

An item shown only once the remote system answers leaves the person's action looking lost until then, and the person may make it again.

## Examples

```pseudo title="Avoid"
function onAddComment(text)
  let comment = postComment({ text })

  setComments(comments => [...comments, comment])
```

```pseudo title="Prefer"
function onAddComment(text)
  let write = pending.add(createLocalId(), { text, author: currentUser, isPending: true })

  try
    let comment = postComment({ text })
    pending.confirm(write, comment)
  catch refusal
    pending.drop(write)
    showError(refusal)
```
