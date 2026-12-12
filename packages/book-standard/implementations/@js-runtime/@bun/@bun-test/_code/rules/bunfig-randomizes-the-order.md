---
level: must
fact-type: run-executes-artefact
about:
  role: run
  concept: run
with: []
tightens: null
---

Every `bunfig` test **run** shuffles with `randomize = true`
and retries no **case** of its **specs**.
No **case** passes a `retry` option, no `bunfig` sets `[test] retry` and no script passes `--retry`.
The **run** of the **unit specs** leaves the **integration specs**,
the **end-to-end specs** and the **folder of specs apart from the source** out by
`pathIgnorePatterns`.
Exempt: from the shuffle, a **run** of the mutation **tool**.

## Why

A fixed order hides dependent cases, a retry hides the race that failed,
and unignored integration specs run in a sandbox that refuses their engines — bun test.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
preload = [
  "./.droneey/constitution/presets.gen/bun-test/test-runs-in-a-sandbox.ts",
]
retry = 3
```

```toml title="Prefer"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
preload = [
  "./.droneey/constitution/presets.gen/bun-test/test-runs-in-a-sandbox.ts",
]
pathIgnorePatterns = [
  "tests/**",
  "**/*.integration.test.*",
]
randomize = true
```
