---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: lint-rule}
with: []
tightens: null
---

Every hadolint **lint rule** the **configuration** ignores names the active **rule** that forbids what it asks for. This holds for an ignore by an **own setting** and by a **setting** its **chapters** compute alike. It names that **rule** by the key of the **preset** **setting** that holds it, or in a **comment** above it. DL3010 is one: it asks for `ADD`, which an active **rule** forbids.

## Why

A rule ignored in the configuration is silenced for every Dockerfile, so one ignored for any other reason hides each of its findings in files nobody looked at, and an ignore that names no rule cannot be judged once the rule it gives way to is lowered or changed, so it goes on hiding findings that nothing forbids any more.

## Examples

```yaml title="Avoid"
# .hadolint.yaml
failure-threshold: style
ignored:
  - DL3008  # pinning apt packages is tedious
```

```yaml title="Avoid"
# .hadolint.yaml
ignored:
  - DL3010
```

```yaml title="Prefer"
# .hadolint.yaml
failure-threshold: style
ignored:
  # Why: DL3010 asks for ADD, which files-copied-never-added forbids
  - DL3010
```
