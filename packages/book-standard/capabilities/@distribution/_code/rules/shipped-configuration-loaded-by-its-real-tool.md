---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: configuration}
with: []
tightens: null
---

Every **configuration** a **distributed package** ships is loaded once in a **spec** by the real **tool** it configures. That load proves the **tool** accepts it.

## Why

A table of settings proves what the configuration says, not that its tool reads it, so a key the tool renamed or a plugin it cannot find ships a configuration that fails on every consumer's first run.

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
