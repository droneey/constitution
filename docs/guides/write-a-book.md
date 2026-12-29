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

A book one unit needs lives in that unit, in `.droneey/constitution/books/<id>/`,
and the unit lists its slices by its id, as `acme:code`.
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
`book-standard:authoring` in the book's own unit to follow them.
Name a rule of another book by its qualified id, `book-standard/<id>`,
in `tightens` and preset keys.

## What it may do

- It adds rules, and tightens those of the books it requires
  ([Ids across books](../reference/book.md#ids-across-books)).
- Its presets join the required books' in every unit that lists it,
  written by the same `constitution presets write`.
- It may replace a chapter of another book for the units that want it:
  they turn that book's chapter `off` and keep the chapter listed,
  so its rules and presets come from your book alone.

## Check it

A unit that lists the book reads it with every book it requires.
`constitution presets write` and `check` stop on a failing finding of a unit's declaration against
its books, or of the settings they merge, each named with its record.
The model's full check of a book's own laws has no command of its own yet.
