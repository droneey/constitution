# Write a book

> A library with no chapter, or a rule only your projects share, goes into a book of your own,
> beside book-standard.

## Shape it

A book is a folder in [the book format](../reference/book.md): its `book.yaml`,
then the layers that hold its chapters.
It names the books and slices it builds on in `requires`:

```yaml
id: acme
requires:
  - book-standard:code
```

A book one unit needs lives in that unit, in `.droneey/constitution/books/<id>/`,
and the unit lists it by its id.
A book several units share is a package of its own, which each unit installs and lists by its path,
as this repository's [`book-stryker-bun`](../../packages/book-stryker-bun) is.

## Add to a chapter, or make one

A chapter's id names one thing in every book,
so a book adds to book-standard's `react` in a folder `implementations/@react/` of its own,
with its own slices, and its rules hold wherever a unit declares `react`.
A library book-standard does not cover gets a chapter of its own,
in the layer that keeps its subject.

Each rule is written by the rules of book-standard's
[authoring slice](../../packages/book-standard/core/_authoring/rules), which say where it lies and
how it is written.
A rule of another book is named by its qualified id, `book-standard/<id>`, in `tightens`,
`with` and preset keys.

## What it may do

- It adds rules and tightens the rules of the books it requires, never loosening one:
  only a project's [override](../reference/declaration.md#overrides) lowers a rule.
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
