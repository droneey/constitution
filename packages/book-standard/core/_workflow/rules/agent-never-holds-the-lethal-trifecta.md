---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: agent
with: []
tightens: null
---

Every **agent** holds at most two of **untrusted content**, **private data** and a **way out**, never all three at once.

## Why

Untrusted text that steers the agent, private data and a way out together let whoever wrote the text take the data — the lethal trifecta.

## Examples

```mermaid title="Diagram"
flowchart LR
  U[Untrusted text] --> A[Agent]
  S[Private data] --> A
  A --> O[Unchecked way out]
  O --> T[Data stolen]
```
