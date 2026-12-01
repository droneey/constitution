---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

Every piece of shell **code** another **file** holds is one **shell command** or **shell commands** joined by `&&`. It holds no **branch**, **loop**, **function**, trap, pipeline, command substitution or `||`. Such **code** includes a **manifest**'s script, an **automation** step's and a **hook**'s, and **code** that needs more moves into a **script** that **code** runs. Exempt: a pipeline in **code** whose **file** sets its shell with `-o pipefail`, such as a `RUN` under such a `SHELL`.

## Why

Shell code embedded in another file runs under the `set` flags its runner chose and reaches a shell linter only through that file, or not at all, so a branch, a loop or a pipeline there can fail unseen, while commands joined by `&&` stop at the first that fails, whatever flags the runner chose.

## Examples

```yaml title="Avoid"
# .github/workflows/release.yml
steps:
  - name: Publish the invoice renderer
    run: |
      version="$(jq -r .version package.json)"
      if git rev-parse --verify --quiet "v$version" > /dev/null; then
        echo "v$version is already released" >&2
        exit 0
      fi
      npm run build
      tar -czf "renderer-$version.tgz" -C dist .
      gh release create "v$version" "renderer-$version.tgz"
```

```yaml title="Prefer"
# .github/workflows/release.yml
steps:
  - name: Publish the invoice renderer
    run: ./scripts/release.sh
```
