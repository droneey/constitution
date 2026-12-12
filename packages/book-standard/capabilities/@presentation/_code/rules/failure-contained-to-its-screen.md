---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** a **screen**'s **code** leaves unhandled while it loads
or renders shows in the place the **screen** renders in.
The rest of the **program** stays usable.
An **expected failure** an **interaction** meets is handled by the **code** that handles
that **interaction**, never left to fail the **screen**.

## Why

A failure that blanks the whole program puts the parts that still work out of the user's reach,
though only one screen failed.

## Examples

```pseudo title="Avoid"
component AppShell()
  return Shell(
    navigation: MainNavigation(),
    content: CurrentScreen()  # a throw here blanks the whole program
  )
```

```pseudo title="Prefer"
component AppShell()
  return Shell(
    navigation: MainNavigation(),
    content: FailureBoundary(
      fallback: ScreenFailed(onRetry: reloadScreen),
      child: CurrentScreen()
    )
  )
```
