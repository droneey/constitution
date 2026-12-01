---
level: must
fact-type: suppression-silences-finding
about:
  role: suppression
  concept: suppression
with: []
tightens: suppression-silences-one-finding
---

Every ShellCheck **suppression** is a `# shellcheck disable=SC<code>` directive on the line above the **shell command** it silences. It is never written before a **file**'s first **shell command**, where it covers the whole **file**, nor in `.shellcheckrc`, where it covers every **script**. A **finding** on the first **shell command** that does work is silenced by a `:` line placed before the directive.

## Why

ShellCheck never reports a directive that silences nothing, so only its place bounds what it hides, and one placed wider than its shell command hides every later finding there.

## Examples

```bash title="Avoid"
#!/usr/bin/env bash
# Why: DOCKER_FLAGS holds several flags, each one word.
# shellcheck disable=SC2086
set -euo pipefail

docker run $DOCKER_FLAGS shop-api:base
```

```bash title="Prefer"
#!/usr/bin/env bash
set -euo pipefail

# Why: DOCKER_FLAGS holds several flags, each one word.
# shellcheck disable=SC2086
docker run $DOCKER_FLAGS shop-api:base
```
