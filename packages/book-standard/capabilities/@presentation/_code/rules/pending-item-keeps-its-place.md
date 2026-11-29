---
level: should
fact-type: value-compared-by-value
about: {role: value, concept: pending-item}
with: [integrations]
tightens: null
---

Every **pending item** a **screen** shows while it waits for the **identifier** the **remote system** assigns keeps its place when that **identifier** arrives.

## Why

An item that jumps when the remote system names it reads as a new item, and the person loses sight of the one they made.

## Examples

```pseudo title="Avoid"
List(
  items: shownComments,
  key: function(comment) comment.id,  # changes when the server names it
  renderItem: CommentRow
)
```

```pseudo title="Prefer"
List(
  items: shownComments,
  key: function(comment) comment.localId,
  renderItem: CommentRow
)
```
