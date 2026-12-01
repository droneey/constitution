---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: tool
with: []
tightens: null
---

Every **tool** the **repository** pins, and the **code**'s runtime, is installed for the **repository**, never globally. Exempt: the **build tool a package's manifest requires**, which whoever builds the **package** installs.

## Why

A tool installed globally runs in another version on every machine, and its new version changes what the check reports.

## Examples

```text title="Avoid"
README
  Install the formatter 3.4.2 for your user,
  then run the check.
```

```text title="Prefer"
tools file
  formatter  3.4.2

README
  Run the check; it installs the pinned
  tools into the repository first.
```
