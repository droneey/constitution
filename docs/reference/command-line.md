# Command line

> The commands of `constitution`, their options, output and exit codes.

The program is [`apps/cli`](../../apps/cli), whose command is `constitution`.
It reads the declared books of each unit from [where the unit finds them](declaration.md#books)
and writes or checks every unit of the project at once.

```bash
constitution init  [--project <dir>] [--force] [--json]
constitution write [--project <dir>] [--force] [--json]
constitution check [--project <dir>] [--json]
```

| Option | Does |
|---|---|
| `--project <dir>` | the project's root; the working folder by default |
| `--force` | `init` and `write` only: writes what git cannot restore too, without asking |
| `--json` | prints the result as one JSON document on the standard output, and nothing there for a wrong command line |

## Init

`init` starts the Constitution in a project, once and by hand.
It writes a `constitution.yaml` at the project's root that lists the standard book's `code` slice
and holds every key the [declaration](declaration.md) asks for, no chapter yet,
and then does what `write` does.
It changes nothing and exits 1 where the root holds a `constitution.yaml` or git would ignore one,
where a link or a file lies on the way to `.droneey/constitution/presets.gen/.tmp/`,
where the standard book, or one it requires,
is found neither in the project's `.droneey/constitution/books/` nor beside the program,
or where the standard book found there has no `code` slice.

The declaration stays where the write after it is refused or held back: mend what it names,
then run `write`.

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

`check` changes nothing, and one run tells all it finds:

1. **The declarations.**
   Each unit's declaration against its books, as a write checks it.
   A failing finding, a book a unit lacks,
   or a link or a folder in the place of a declaration below the root refuses the comparison of the
   files, and the books are still checked.
2. **The project's own books**, each by every law of the [book format](book.md).
3. **The files.**
   What lies on the disk against what a write would write.
   What would refuse a write, such as a tool's file that does not parse, refuses the comparison.

### Own books

A book is the project's own where git sees its `book.yaml`, tracked or not ignored,
and no unit's [`exclude`](declaration.md#exclude) covers it.
An installed book, which git ignores, is its author's to check,
and here the declaration is checked against it, and it gives what the project's own books require.
A file named `book.yaml` that is no book of rules goes under `exclude`.

A book that an own one requires is looked for as the nearest unit that holds it finds its books,
then among the project's other own books, of two with one id the first by its path.
One found nowhere, or a file too large to read, is told with the book it belongs to,
and the others are still checked.

A finding is an author's to mend, so a project with one exits 1,
whether or not its files differ too.
A note never fails a book: the report counts a book's notes, and `--json` lists them.

### Differences

`check` generates in memory and reports each difference with its path and leaves: `changed`,
`missing` and `extra` for generated files, `missing`, `overwrite`,
`order` and `declined` for owned leaves, and `shadowed`.
It then says to run `constitution write` when a write would repair any of them.
A shadowed key is the project's own to mend.

## Exit codes

| Code | `init` and `write` | `check` |
|---|---|---|
| 0 | written, or nothing to do | no finding and no difference |
| 1 | refused, held, or a hook failed | refused as a write would be, or an own book refused or with a finding |
| 2 | usage, not a project, or not a git repository | the same |
| 3 | — | differences alone |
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
`init --json` prints `{declaration, presets}`: the file it wrote, and what the write after it gave.
`check --json` prints `{books, presets}`: for each own book its path, its findings, its notes and,
where it could not be read or a book it requires was found nowhere, a `refusal`;
then the differences with the notes on the declarations,
or `{failure}` where a write would be refused.
Where [`init`](#init) starts no project, or the project cannot be read,
`{failure}` is printed alone: it lies outside git, no `constitution.yaml` file lies at its root,
or that of some unit is too large.
