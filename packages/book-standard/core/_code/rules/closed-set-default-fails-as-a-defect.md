---
level: must
fact-type: branch-covers-member
about: {role: branch, concept: branch}
with: []
tightens: null
---

While neither the **type** checker nor a check the project runs proves a **branch** over a **closed set** exhaustive, its default fails as a **defect**.

## Why

Where nothing proves the branch exhaustive, a default that fails as a defect is all that shows a member added later, which a default that returns a value hides.

## Examples

```pseudo title="Avoid"
match stage
  case Draft then return "Draft"
  case Review then return "Review"
  case Published then return "Published"
  case _ then return "Published"
```

```pseudo title="Prefer"
match stage
  case Draft then return "Draft"
  case Review then return "Review"
  case Published then return "Published"
  case _ then throw new UnhandledStageDefect({ stage })
```
