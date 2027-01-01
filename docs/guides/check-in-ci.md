# Run the check in CI

> Run the project's check on every pull request and commit, the Constitution's own included.

## The project's check

The check is [the project's own](../../PROJECT.md#boundaries--what-it-does-not-do).
The Constitution gives it the tools' settings,
and the standard book writes each tool's commands into a unit's manifest
as scripts named by their group, `check:…`, `fix:…` and `test:…`.
The group scripts are the project's own, so a script of its own, `check:docs` say,
joins by its name:

```json
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "check:constitution": "constitution check"
  }
}
```

`check:constitution` fails when a declaration does not fit its books,
when [a book of the project's own](write-a-book.md#check-it) breaks a law of the format,
and when a declaration, a book or a hand edit has left the presets behind what a write would write
([Wire the tools](wire-the-tools.md)).

## Run it on every pull request

CI installs the pinned toolchain of the root and of each unit, and runs the root's check,
then each unit's in its folder with its own tools:

```yaml
name: Check

on:
  pull_request:
    branches:
      - main

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: jdx/mise-action@82a612c5ab8bcda7cc5db6b7e81a8e7584c3dc6e # v5.2.3
      - run: |
          for unit in apps/web packages/core; do
            mise --cd "$unit" install
          done
      - run: bun install --frozen-lockfile
      - run: bun run check
      - run: |
          for unit in apps/web packages/core; do
            mise --cd "$unit" exec -- bun run check
          done
```

## Run the fast part on every commit

With the standard book's `lefthook` chapter,
the generated `.droneey/constitution/presets.gen/lefthook/lefthook.yaml` holds the commit hooks,
and the project's root `lefthook.yaml` extends it with an import line the books own.
Add `lefthook install` to the project's install, as this repository's `mise.toml` does,
so every clone runs them.
