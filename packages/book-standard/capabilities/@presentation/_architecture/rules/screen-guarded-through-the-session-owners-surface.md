---
level: should
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: screen
with:
- accounts
tightens: null
---

Every **decision** that guards a **screen** is made by a **binding unit** of the **feature** that owns **sessions**, reached through its **surface**. What it decides is whether to admit the **person** and where to send them.

## Why

A guard decided anywhere else repeats the decision wherever a screen needs it and reaches into the session's internals.

It builds on `missing-refused-or-failed-answered-in-the-presentation`.

## Examples

```pseudo title="Avoid"
# root/routes
import { sessionStore } from "features/accounts/infrastructure/sessions/session-store.adapter"

route("/orders", {
  guard: function() sessionStore.readCurrent() is <absent> ? RedirectTo("/sign-in") : Admit,
  screen: OrdersScreen
})
```

```pseudo title="Prefer"
# root/routes
import { guardScreen } from "features/accounts"

route("/orders", {
  guard: guardScreen({ requires: SignedIn }),
  screen: OrdersScreen
})
```
