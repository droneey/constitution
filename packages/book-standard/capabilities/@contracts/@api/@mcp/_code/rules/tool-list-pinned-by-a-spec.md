---
level: should
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: spec
with: []
tightens: null
---

Every **tool server**'s **list of tools** is pinned by a **spec**. The list it pins holds the **MCP tools**' **names**, descriptions, **schemas** and annotations.

## Why

A description is the prompt every client sends, so a change to it that no diff shows changes how every language model calls the tool, unreviewed, while a pinned list shows every change to what language models read as a diff.

## Examples

```pseudo title="Avoid"
test "should serve the shop's tools"
  # Arrange
  let client = connect(createShopToolServer(fakeAdapters))
  # Act
  let tools = client.listTools()

  # Assert
  assert tools.length is 6
```

```pseudo title="Prefer"
test "should serve the shop's tools"
  # Arrange
  let client = connect(createShopToolServer(fakeAdapters))
  # Act
  let tools = client.listTools()

  # Assert
  assert tools matches snapshot "shop-tools.json"
```
