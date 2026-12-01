---
level: must
fact-type: text-contains-word
about:
  role: word
  concept: agent-attribution
with: []
tightens: null
---

Every **submission** made under a **person**'s name answers to that **person** alone and carries no **agent attribution** anywhere, such as in a **change**, its author, its **description**, a **document** or a label: no **agent** or **language model** that helped write it is named, and no note says the work is an **agent**'s.

## Why

An attribution names an agent as answerable where only the person is, and readers then weigh the change by its agent instead of by its review. A co-author line in a change is also read by tools: the service that keeps the changes lists the agent as a contributor, and a contributor-agreement check there blocks a change whose co-author cannot sign.

## Examples

```text title="Avoid"
fix: Refund a paid order once

The refund ran twice on a retry.

Generated with an AI assistant
Co-Authored-By: An AI <ai@example.com>
```

```text title="Prefer"
fix: Refund a paid order once

The refund ran twice on a retry.
```
