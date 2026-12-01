---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reached
  concept: control
with:
- people
tightens: null
---

Wherever the **product** asks for **processing consent**, a **control** that changes it is reachable from every **screen**.

## Why

A choice changed only from one place is out of reach wherever the person is, so withdrawing becomes harder than giving was.

## Examples

```pseudo title="Avoid"
# presentation/screens/privacy-screen
Button(label: "Change cookie choices", onPress: openConsentPanel)
```

```pseudo title="Prefer"
# presentation/components/app-shell
Footer(
  Link(label: "Privacy", to: "/privacy"),
  Button(label: "Change cookie choices", onPress: openConsentPanel)
)
```
