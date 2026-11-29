---
level: should
fact-type: artefact-has-concern
about: {role: artefact, concept: rule}
with: []
tightens: null
---

Every two **rules** of one **level** that no case breaks one at a time are joined into one under the older **slug**. The joined part follows the **slogan**.

## Why

One obligation spread over two rules is lowered in one and kept in the other, so neither rule says what is demanded, while two obligations joined into one are lowered together by one override, and a joined part written into the slogan buries its demand — the singular requirement.

## Examples

```md title="Avoid"
<!-- core/_code/rules/secret-read-from-the-environment.md -->
Every **secret** the **program** uses is read from its environment.

<!-- core/_code/rules/secret-never-written-into-the-code.md -->
No **secret** is written into the **code**.
```

```md title="Prefer"
<!-- core/_code/rules/secret-read-from-the-environment.md -->
Every **secret** the **program** uses is read from its environment.
It is never written into the **code**.
```

```md title="Avoid"
<!-- platforms/@client/@cli/_code/rules/closed-output-ends-the-run-quietly.md -->
Every **run** whose standard output is closed early ends quietly,
exiting with the code its map of exit codes gives a closed pipe.
```

```md title="Prefer"
<!-- platforms/@client/@cli/_code/rules/closed-output-ends-the-run-quietly.md -->
Every **run** whose standard output is closed early ends quietly.

<!-- platforms/@client/@cli/_code/rules/closed-output-exits-with-the-closed-pipe-code.md -->
Every **run** whose standard output is closed early exits with the
code its map of exit codes gives a closed pipe.
```
