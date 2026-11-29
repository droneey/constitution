---
level: must
fact-type: value-written-in-format
about: {role: value, concept: semantic-token}
with: []
tightens: null
---

Every `motion` **semantic token** is one composite of the W3C **Design Tokens** `transition` type. Its `duration` and `delay` each refer to a **primitive token** of `motion.duration`, and its `timingFunction` to one of `motion.easing`.

## Why

A motion read from several tokens changes in one and not in the others, so an entrance takes a new duration with its old curve — the W3C Design Tokens format.

## Examples

```pseudo title="Avoid"
motion.enter.standard.duration = {motion.duration.200}
motion.enter.standard.easing = {motion.easing.out}
```

```pseudo title="Prefer"
motion.enter.standard = transition {
  duration: {motion.duration.200},
  timingFunction: {motion.easing.out},
  delay: {motion.duration.0}
}
```
