---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: mutant}
with: []
tightens: surviving-mutant-left-out-with-its-reason
---

mutmut's **configuration** keeps **text** only a **person** reads out of its **mutants**, where a line or a **file** holds nothing else. It leaves out the **calls** of the **module**'s `logger`, the **name** the **standard library**'s logging guide gives it, by `do_not_mutate_patterns`, and the **modules** of messages by `do_not_mutate`.

## Why

A log call's level and text, and a module of messages, which holds text and the templates that fill it with no branch, are no behaviour a caller relies on, so their mutants live unless a case pins wording; mutmut leaves out no kind of mutant narrower than a file or a line.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.mutmut]
source_paths = ["src"]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.mutmut]
source_paths = ["src"]
do_not_mutate = ["*_messages.py"]
do_not_mutate_patterns = ['^\s*logger\.(debug|info|warning|error|exception|critical)\(']
```
