---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: configuration}
with: []
tightens: null
---

Every **configuration** a **distributed package** ships has its **settings** asserted by one table in a **spec** that parses the **configuration**.

## Why

A configuration has no behaviour to call, so a setting changed by mistake, such as a rule turned from error to off, passes every check, the real tool's load included, and reaches every consumer unseen.

## Examples

```pseudo title="Avoid"
# __tests__/config.test
test "should export a configuration"
  assert readShippedConfig() is not <absent>
```

```pseudo title="Prefer"
# __tests__/config.test
test "should set each rule to its level"
  # Arrange
  let config = parseConfig(readShippedConfig())

  # Act
  let levels = config.levelsByRule

  # Assert
  assert levels == {
    "unused-names": "error",
    "strict-equality": "error",
    "nesting-depth": "warn"
  }
```
