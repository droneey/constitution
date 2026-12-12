# Run the check in CI

> The project runs its own check, in CI and in its git hooks;
> the presets make the tools in it hold the rules,
> and `constitution presets check` proves the presets are current.

## The project's check

The Constitution runs no check of a project: that is the project's,
as [what it does not do](../../PROJECT.md#boundaries--what-it-does-not-do) says.
What it gives is the tools' settings,
and in a unit's manifest each tool's commands as scripts named by their group, `check:…`,
`fix:…` and `test:…`, as book-standard writes them.
The group scripts are the project's own, so a script of its own, `check:docs` say,
joins by its name:

```json
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "check:presets": "constitution presets check"
  }
}
```

`check:presets` fails when a declaration,
a book or a hand edit has left the presets behind what a write would write
([Wire the tools](wire-the-tools.md)).

## Run it on every pull request

CI installs the same pinned toolchain and runs the same scripts,
the root's and each unit's in its folder:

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
      - run: bun install --frozen-lockfile
      - run: bun run check
      - run: bun run --sequential --filter './apps/*' --filter './packages/*' check
```

## Run the fast part on every commit

With book-standard's `lefthook` chapter,
the generated `presets.gen/lefthook/lefthook.yaml` holds the commit hooks,
and the project's root `lefthook.yaml` extends it with an import line the books own.
Add `lefthook install` to the project's install, as this repository's `mise.toml` does,
so every clone runs them.
