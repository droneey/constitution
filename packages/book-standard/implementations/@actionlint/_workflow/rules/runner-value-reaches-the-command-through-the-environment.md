---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** a workflow's expression substitutes reaches a step's command only as an **environment variable**. Such **values** include an issue's title and a branch's name. None is written as an expression into the **text** of a `run:` step; the step sets it in its `env:`, and its command reads it from the environment.

## Why

The runner pastes the value into the text before the shell parses it, so a title that holds `$(…)` runs as a command with the pipeline's secrets.

It builds on `outside-input-reaches-interpreters-as-parameters`.

## Examples

```yaml title="Avoid"
- name: Label the change request
  run: ./scripts/label.sh "${{ github.event.pull_request.title }}"
```

```yaml title="Prefer"
- name: Label the change request
  env:
    TITLE: ${{ github.event.pull_request.title }}
  run: ./scripts/label.sh "$TITLE"
```
