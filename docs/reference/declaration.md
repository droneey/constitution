# Declaration

> Every key of a unit's `constitution.yaml`.

```yaml
books:
  - book-standard:code
  - book-standard:workflow
  - ./node_modules/@acme/constitution-book:code
chapters:
  - typescript
  - js-runtime
  - bun
  - biome
exclude:
  - 'tests/fixtures/**'
hooks:
  presets-written: bun run fix
overrides:
  - rule: book-standard/deprecated-form-never-used
    level: should
    reason: The old SDK goes in the next release.
```

| Key | Holds | Empty |
|---|---|---|
| `books` | the books and slices the unit follows | `[]` |
| `chapters` | every chapter the unit holds | `[]` |
| `exclude` | the paths the Constitution leaves out | `[]` |
| `hooks` | the command run once the unit's presets are written | left out |
| `overrides` | the rules and chapters the unit lowers | `[]` |

Every key but `hooks` is written, `[]` where empty; a key missing, or one the model does not know,
is a finding.
[Book format](book.md#terms) says what a book, a slice and a chapter are.

## Units

The project's root is always a [unit](../../PROJECT.md#glossary).
A unit holds the units in the folders below it, at any depth.
Each unit is declared by its own file alone: nothing passes from one file to another,
so a unit lists every book and chapter it follows, the root's among them.

Units are decided from the outermost in, and only a unit's `exclude` counts:
a `constitution.yaml` under the `exclude` of a unit that holds it declares no unit.
The command line reads the `constitution.yaml` files git tracks or does not ignore,
and knows units from these files only, never from a tool's workspace file.
Where git lists a `constitution.yaml` and a link or a folder lies in its place, it is refused,
unless a unit's `exclude` covers it.
A write refuses to set a tool's own file under `.droneey/`,
so a book that needs a unit of its own lies elsewhere.

## Books

Each item names a book, or a slice of it, in one of two ways:

- **By path**, starting `./`: the folder where the book lies,
  one of the project's own or one its package manager installed,
  inside the unit and relative to its folder, with an optional `:<slice>` after it,
  as `./node_modules/@acme/constitution-book:code`, or a `./.venv/…` path under uv.
  A unit whose own folder is a book lists that book's slice as `.:code`.
  The Constitution knows the path alone and names no package manager.
  A path never climbs out of its unit with `..`,
  so a unit never reaches a sibling's or the root's books.
- **By id**, a bare name in a book's `requires` form, as `docs` or `book-standard:code`:
  found in the unit's own `.droneey/constitution/books/<id>/`,
  where a book of its own needs no path,
  then among the books the release of the Constitution ships beside its program.
  There is no other search and no other precedence,
  so a copy of a shipped book in that folder is the one the unit follows.

A slice brings its rules with the chapter levels of its book.
A bare book brings what lies at its chapter levels, outside every slice: its terms, its markers,
the values it gives parameters and its tools' [bases](presets.md#in-a-book).
It never brings a rule, so a book that only sets values is listed bare.
A book's own `requires` needs no item of the unit's: the program follows it from the listed books,
and finds a required book the unit does not list by its id, as above.
What it brings that way is never a rule, since a rule binds only by a slice the unit lists.
One book found at two folders of a unit is a finding that names both.

## Chapters

Every chapter the unit holds is listed, save core, which every unit holds;
nothing is turned on by another chapter.
A chapter needs the chapters above it in the tree and those its `requires` names in the list too:
`bun` lies in `js-runtime`, so a unit with the first lists both.
A declaration that misses one is a finding.

## Exclude

The globs of the paths the Constitution leaves out: data, fixtures, and code others own.
They are no units, and no rule binds them.
A tool skips them where an active preset hands it
[`${unit.exclude}`](presets.md#what-an-entry-reads): most of the standard book's do so in its
`workflow` slice.
A glob holds no leading `!`, no `{a,b}` and no `${marker.…}`.

## Hooks

```yaml
hooks:
  presets-written: bun run fix
```

`presets-written` is the one event.
Once `constitution write` has written every file, it runs the command of every unit,
in that unit's folder: its words split at whitespace, with no shell.
It runs on every write, whatever the write changed, even nothing,
so whether a hook runs never depends on the files a write found:
a file written in one unit can change what another unit's tools demand,
as a root's settings its units' tools read do,
and a unit that stands alone keeps its own files in order by its own command.
A write that changed nothing still changes nothing,
since a fix changes nothing on files it already fixed.
A write that is refused, or that holds a change back, writes nothing and runs none.
A command that fails is reported with its unit, its exit code and its output,
and the write exits 1 with its files written.
The order and the format of a unit's files are its own tools' business,
so this is where its fix runs.

## Overrides

```yaml
overrides:
  - rule: book-standard/deprecated-form-never-used
    level: should
    reason: The old SDK goes in the next release.
  - chapter: book-standard/biome
    level: 'off'
    reason: The project formats with its own book's biome chapter.
```

Each item names one rule, `rule: <book>/<rule id>`, or one book's chapter,
`chapter: <book>/<chapter>`, never both, with its `level` and its `reason`.
An override is the only way a project removes or lowers what its books give.

| Level | On a rule | On a chapter |
|---|---|---|
| `should` | a MUST rule binds as SHOULD, its preset settings kept | each of its MUST rules binds as SHOULD, its presets kept |
| `off` | the rule binds nowhere, and the settings its entries wrote are removed | the chapter is not active: its rules never bind, and its entries and its base are never written |

- A chapter is named by the book whose part of it the override lowers,
  so `book-standard/biome` leaves another book's records of `biome` as they are.
  Its terms, markers and parameter values stay, since other chapters read them.
- An `off` chapter may stay in `chapters` or leave it.
  Listed, it still meets a chapter that requires it, and another book's records of it still apply.
- A `should` on a rule that is already SHOULD, any other level, a bare name,
  a name the declared books do not hold,
  and an override of a rule whose chapter the declaration turns `off` are findings.

What `off` removes from a project's own files, and what it leaves,
is in [Presets](presets.md#in-a-projects-own-files).
