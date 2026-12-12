# Declaration

> A unit's `constitution.yaml`: the books and chapters it follows, the paths it leaves out,
> the rules and chapters it lowers, and what runs once its presets are written.

```yaml
books:
  - ./node_modules/@droneey/constitution-book-standard:code
  - ./node_modules/@droneey/constitution-book-standard:workflow
  - docs
chapters:
  - typescript
  - bun
  - biome
exclude:
  - 'tests/fixtures/**'
hooks:
  presets-written: bun run fix
overrides:
  - rule: book-standard/function-length-bounded
    level: should
    reason: A legacy module, split in the next release.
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
[The book format](book.md) says what a book, a slice and a chapter are.

## Units

A unit is a folder that holds a `constitution.yaml`, and the project's root is always one.
A unit holds the units in the folders below it, at any depth.
Each unit is declared by its own file alone: nothing passes from one file to another,
so a unit lists every book and chapter it follows, the root's among them.

Units are decided from the outermost in, and only a unit's `exclude` counts:
a `constitution.yaml` under the `exclude` of a unit that holds it declares no unit.
The command line reads the `constitution.yaml` files git does not ignore,
and knows units from these files only, never from a tool's workspace file.

## Books

Each item names a book, or a slice of it, in one of two ways:

- **By path**, starting `./`: the folder where the project's own package manager installed the book,
  inside the unit and relative to its folder, with an optional `:<slice>` after it,
  as `./node_modules/@droneey/constitution-book-standard:code`, or a `./.venv/…` path under uv;
  `.:code` names a slice of a book at the unit's own folder.
  The Constitution knows the path alone and names no package manager.
  A path never climbs out of its unit with `..`,
  so a unit never reaches a sibling's or the root's books.
- **By id**, a bare name in a book's `requires` form, as `docs` or `book-standard:code`:
  found in the unit's own `.droneey/constitution/books/<id>/`,
  then in its `.droneey/constitution/vendor/books/<id>/`.
  There is no other search and no other precedence.

A slice brings its rules with the chapter levels of its book.
A bare book brings only its chapter levels, its words, markers and parameter values, never a rule,
so a book that only sets values is listed bare.
A book's own `requires` must be met by the books the unit lists.
One book found at two folders of a unit is a finding that names both.

## Chapters

Every chapter the unit holds is listed, the technology chapters included;
nothing is turned on by another chapter.
A chapter's `requires` must be met by the list, or the declaration is an error.

## Exclude

The globs of the paths the Constitution leaves out: data, fixtures, and code others own.
They are no units, no rule binds them, and the tools the presets configure skip them too,
through `${unit.exclude}` ([Presets](presets.md#what-an-entry-reads)).
A glob never starts with `!`: what it would take back is left out of the glob instead.

## Hooks

```yaml
hooks:
  presets-written: bun run fix
```

`presets-written` is the one event.
Once `presets write` has written every file, it runs the command of every unit,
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
  - rule: book-standard/function-length-bounded
    level: should
    reason: A legacy module, split in the next release.
  - chapter: book-standard/biome
    level: 'off'
    reason: The project formats with its own book's biome chapter.
```

Each item names one rule, `rule: <book>/<rule id>`, or one book's chapter,
`chapter: <book>/<chapter>`, never both, with its `level` and its `reason`.
It is written only with a person's consent, and goes with the change that ends its reason.
An override is the only way a project removes or lowers what its books give.

| Level | On a rule | On a chapter |
|---|---|---|
| `should` | a `MUST` rule binds as `SHOULD`, its preset settings kept | each of its `MUST` rules binds as `SHOULD`, its presets kept |
| `off` | the rule binds nowhere, and the settings its entries wrote are removed | the chapter is not active: its rules never bind, and its entries and its base are never written |

- A chapter is named by the book whose part of it the override lowers,
  so `book-standard/biome` leaves another book's records of `biome` as they are.
  Its words, markers and parameter values stay, since other chapters read them.
- An `off` chapter may stay in `chapters` or leave it.
  Listed, it still meets a chapter that requires it, and another book's records of it still apply.
- A `should` on a rule that is already `SHOULD`, any other level, a bare name,
  a name the declared books do not hold,
  and an override of a rule whose chapter the declaration turns `off` are findings.

What `off` removes from a project's own files, and what it leaves,
is in [Presets](presets.md#in-a-projects-own-files).
