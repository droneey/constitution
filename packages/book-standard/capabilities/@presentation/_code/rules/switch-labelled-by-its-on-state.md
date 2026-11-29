---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every **control** that is a switch or a checkbox is labelled by what it does when it is on, never by a negation: "Send notifications", never "Disable notifications" or "Don't send notifications".

## Why

A negated label turned off is a double negative, which the person must work out before they dare touch it.

## Examples

```pseudo title="Avoid"
Switch(
  label: "Disable order emails",
  isOn: settings.isOrderEmailsDisabled,
  onChange: setIsOrderEmailsDisabled
)
```

```pseudo title="Prefer"
Switch(
  label: "Send order emails",
  isOn: settings.isOrderEmailsOn,
  onChange: setIsOrderEmailsOn
)
```
