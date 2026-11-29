---
level: must
fact-type: value-has-measure
about: {role: value, concept: time-limit}
with: [accounts]
tightens: null
---

Every **time limit** of a **session**, the absolute one included, warns its **person** before it ends.

## Why

A session that ends without warning loses the work on the screen — WCAG 2.2, Timing Adjustable.

## Examples

```pseudo title="Avoid"
onSessionEnded(function()
  navigation.open(SignInScreen))
```

```pseudo title="Prefer"
onSessionEndsIn(SESSION_WARNING_LEAD, function(session)
  showDialog(
    title: "Your session ends in " + formatDuration(session.remaining),
    actions: session.isExtendable
      ? [Button(label: "Stay signed in", onPress: session.extend)]
      : [Button(label: "Close", onPress: closeDialog)]
  ))

onSessionEnded(function()
  navigation.open(SignInScreen))
```
