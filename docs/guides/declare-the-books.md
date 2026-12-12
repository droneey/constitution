# Declare the books

> Install the books, list the slices and the chapters each unit follows,
> and leave out what is not the unit's.

## Install the books

A book is a package.
Add it as a development dependency of each unit that follows it,
so the unit's own package manager installs it inside the unit's folder,
as bun's isolated linker does.
A book of the unit's own lives in its `.droneey/constitution/books/<id>/`
([Write a book](write-a-book.md)).

## List the slices

A unit takes a book's rules by naming its slices, by path or by id:

[Books](../reference/declaration.md#books "include")

To see which slices a book has, look at its `_` folders, and name each without its `_`,
`_code` as `code`: book-standard's are under [`core/`](../../packages/book-standard/core).
Leave a slice out when the project does the thing it governs another way,
an architecture or a workflow of its own, say.

## List the chapters

List every chapter the unit holds: its capabilities, the platforms it runs on,
the languages its files are written in, and each library, tool and service it installs,
runs or reaches.
A chapter brings nothing by itself, so a chapter that requires another,
as a tool requires its language, needs that one listed too;
`constitution presets write` refuses a declaration that misses one, and names it.
Book-standard's chapters are the `@` folders of its five [layers](../../packages/book-standard).

## Leave out what is not the unit's

List under `exclude` the paths no rule should bind: data, fixtures, and code others own.
The tools the presets configure skip them too, so a vendored folder fails no lint.
A member of a workspace that keeps its own rules is a unit of its own,
with its own `constitution.yaml` beside its manifest; the root's file does not reach into it.

## Check it

Run `constitution presets write`.
A declaration it cannot read, a book it cannot find,
or a requirement unmet stops the write before anything is written, each named with its unit.
[Wire the tools](wire-the-tools.md) goes on from there.
