---
level: should
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: configuration
with: []
tightens: null
---

Every **configuration** a **distributed package** ships is proven by a **spec**. The **spec** loads it once with the real **tool** it configures. It asserts its **settings** in one table.

## Why

A configuration has no behaviour to call, so a setting changed by mistake passes every check, while only the real tool's load shows that a renamed key or a missing plugin fails on every consumer's first run.

## Examples

```pseudo title="Avoid"
# __tests__/config.test
test "should set each rule to its level"
  let config = parseConfig(readShippedConfig())

  assert config.levelsByRule == expectedLevels
```

```pseudo title="Prefer"
# __tests__/config.integration.test
test "should be accepted by the lint tool"
  # Arrange
  let tool = new LintTool({ config: readShippedConfig() })

  # Act
  let result = await tool.lint(fixture("clean-module"))

  # Assert
  assert result.configurationProblems is empty
```
