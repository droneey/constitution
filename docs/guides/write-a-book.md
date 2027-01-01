# Write a book

> Give a library with no chapter, or a rule only your projects share, a book of your own.

## Shape it

Lay a folder out in [the book format](../reference/book.md): a `book.yaml`, and the layers you need.
Name the books and slices it builds on in `requires`:

```yaml
id: acme
requires:
  - book-standard:code
```

Your rules may use the terms of what you require:
`book-standard` alone gives those of its chapter levels, such as rule and chapter,
and a slice its own too, as `book-standard:authoring` gives slice and marker.
A project gets the rules of your book, and of the one it requires, only by listing their slices:
`acme:code`, never `acme` alone.

Where a book of the project's own lies says how its unit lists it:

- in `.droneey/constitution/books/<id>/`, by its id alone: `acme:code`;
- anywhere else in the unit, by its path: `./rules/acme:code`.

A book several units share is a package of its own, which each unit installs,
listing its slices by its path,
as this repository's [`book-stryker-bun`](../../packages/book-stryker-bun) is.

## Add to a chapter, or make one

To add to a chapter of another book, such as the standard book's `react`,
give yours a folder [of the same id](../reference/book.md#ids-across-books),
`implementations/@react/`, with slices of its own:
a unit that declares `react` and lists your slice takes its rules,
each [by its own conditions](../reference/book.md#rules).
A library no book covers gets a chapter of its own, in the layer that keeps its subject.

The rules on writing rules are the standard book's
[authoring slice](../../packages/book-standard/core/_authoring/rules): list
`book-standard:authoring` in the unit that holds the book to follow them.
Name a rule of another book by its qualified id, `book-standard/<id>`,
in `tightens` and preset keys.

## What it may do

- It adds rules, and tightens those of the books it requires
  ([Ids across books](../reference/book.md#ids-across-books)).
- Its presets join the required books' in every unit that lists it,
  written by the same `constitution write`.
- It may replace a chapter of another book for the units that want it:
  they turn that book's chapter `off` and keep the chapter listed,
  so its rules and presets come from your book alone.

## Check it

`constitution check` checks each [book of the project's own](../reference/command-line.md#own-books)
by every law of the format, read with the books it requires: each term a rule marks is defined, each
marker finds its samples, each preset entry holds a rule or its tool's wiring.
It names each finding with its book and its record.

It finds the book wherever git sees it in the project,
in a unit's `.droneey/constitution/books/` or in a package of its own.
A repository that holds only a book is a project like any other:
give it a `constitution.yaml` and run the same command.

`constitution write` does not wait for a sound book.
Of a book's faults it stops on those a unit's declaration and its books cannot settle between them,
such as two entries that set one leaf apart.

## Bring a grammar

A [`tree-sitter` marker](../reference/book.md#forms) is checked by reading its samples with the
language's parser, which a book brings in [`grammars/`](../reference/book.md#grammars).
For TypeScript, TSX, CSS, Bash, Python and HTML, name the standard book's:
`tree-sitter: {grammars: [book-standard/typescript], query: '…'}`.
For any other language, bring one:

1. Take the `.wasm` file from the grammar's npm package, such as `tree-sitter-go`,
   which most of them hold, or build it from the grammar's source with `tree-sitter build --wasm`.
2. Put it in the book as `grammars/go.wasm`, and commit it.
3. Name it in the marker: `tree-sitter: {grammars: [go], query: '…'}`.
4. Say in the package's `README.md` where it comes from, its version and its licence,
   as [the standard book's](../../packages/book-standard/README.md#grammars) does.
