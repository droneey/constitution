---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: declaration
with: []
tightens: dependency-named-only-by-its-wrapper
---

No **declaration** that a **package** publishes from a **published entry** names a **dependency** its **manifest** installs with it. A type of a wrapped **dependency** stays in the **folder module** that wraps it, and the **surface** shows the **package**'s own type in its place. Exempt: a **dependency** declared as a peer, which every caller installs itself, and a **declaration** of a **generated file**.

## Why

A published prop, type or enum that names a dependency the package installs makes every caller compile against that dependency, a copy it never chose, so swapping or upgrading the dependency breaks the callers' code instead of one module of the package — information hiding (Parnas, 1972).

## Examples

```pseudo title="Avoid"
# ui-kit/popover/index
import type { PositionerProps } from "float-kit"

export type PopoverProps = {
  collision: PositionerProps["collision"],
}
```

```pseudo title="Prefer"
# ui-kit/popover/index
export enum PopoverCollision {
  Flip = "flip",
  KeepAxis = "keep-axis",
}

export type PopoverProps = {
  collision: PopoverCollision,
}
```
