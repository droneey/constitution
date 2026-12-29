# Command line

> The commands of `constitution`, their options, output and exit codes.

The program is [`apps/cli`](../../apps/cli), whose command is `constitution`.
It reads the declared books of each unit from that unit's folder and writes
or checks every unit of the project at once.

```bash
constitution presets write [--project <dir>] [--force] [--json]
constitution presets check [--project <dir>] [--json]
```

| Option | Does |
|---|---|
| `--project <dir>` | the project's root; the working folder by default |
| `--force` | `write` only: writes what git cannot restore too, without asking |
| `--json` | prints the result as one JSON document on the standard output |

## Write

`write` writes each unit's generated files
and the [owned leaves](presets.md#in-a-projects-own-files) of its root files,
then runs every unit's [`presets-written` hook](declaration.md#hooks), whatever it changed.
A failing finding in any unit, a book a unit lacks,
or a path it may not write refuses the whole write: nothing is written and no hook runs.

It holds back what git cannot restore: removing a file of `presets.gen/` it does not generate,
or overwriting an owned leaf, in a file that is untracked, ignored or changed since its last commit.
It lists each with what would be lost, then asks on a terminal and exits 1 elsewhere,
naming `--force`; a write held back writes nothing and runs no hook.
Everything else it writes without asking, a hand edit inside a generated file included.

A file that changes while the write runs stops it there, and what it wrote before stays.

A second `write` changes nothing: it writes no file,
and the hooks it runs again are the project's fixes,
which change nothing on files they already fixed.

## Check

`check` changes nothing.
It generates in memory and reports each difference with its path and leaves: `changed`,
`missing` and `extra` for generated files, `missing`, `overwrite`,
`order` and `declined` for owned leaves, and `shadowed`.
It then says to run `constitution presets write` when a write would repair any of them.
A shadowed key is the project's own to mend.

## Exit codes

| Code | `write` | `check` |
|---|---|---|
| 0 | written, or nothing to do | no difference |
| 1 | refused, held, or a hook failed | refused |
| 2 | usage, not a project, or not a git repository | the same |
| 3 | — | differences |
| 70 | a defect | a defect |
| 141 | the standard output closed | the same |

## Output

The standard output holds only the result; notes, hints, held lists,
prompts and failures go to the standard error.

Each line of the result leads with a glyph for its status, `✓` written or removed,
`⚠` overwritten or differing, `•` left, and each failure with `✗` and its next step after `→`;
`@droneey/design-cli` draws them.
On a terminal each stream is coloured on its own: a done step in the success tone,
a difference in the warning tone, a refusal, a held write or a failed hook in the danger tone,
a note in the info tone, and paths in the repository's accent, `@droneey/constitution-brand`.
In a pipe, in CI, with `NO_COLOR` set or with `FORCE_COLOR` at `0` or `false`,
the words are the same with no escape codes; another `FORCE_COLOR` forces colour,
and what `--json` prints has none.

A leaf is printed as the dotted path of its keys, such as `rules.max-params`;
a key that is not a plain word goes in brackets and quotes, `overrides["**/*.ts"]`,
an item known by its key field as `[<field>=<value>]`, such as `pre-commit.jobs[name=secrets]`,
and an item known by its whole value as `[=<value>]` in JSON.
`--json` gives each leaf as its list of steps.
