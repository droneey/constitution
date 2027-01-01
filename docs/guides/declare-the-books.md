# Declare the books

> List the books, slices and chapters each unit follows.

`constitution init` writes the root's first `constitution.yaml`
([Quick start](../quick-start.md)); this guide goes on from it.

## Install the books

The standard book comes with [the release](../quick-start.md) and is listed by its id.
Add the package of any other shared book as a development dependency of each unit that follows it,
so the unit's own package manager installs it inside the unit's folder,
as bun's isolated linker does.
A book of the unit's own lives in its `.droneey/constitution/books/<id>/`
([Write a book](write-a-book.md)).

## List the slices

A unit takes a book's rules by naming its slices, by path or by id:

[Books](../reference/declaration.md#books "include")

To see which slices a book has, look at its `_` folders, and name each without its `_`,
`_code` as `code`: the standard book's are under [`core/`](../../packages/book-standard/core).
Leave a slice out when the project does the thing it governs another way,
an architecture or a workflow of its own, say.

## List the chapters

List every chapter the unit holds: its capabilities, the platforms it runs on,
the languages its files are written in, and each library, tool and service it installs,
runs or reaches.
The standard book's are the `@` folders of its [layers](../../packages/book-standard).
A chapter needs [those above it and those it requires](../reference/declaration.md#chapters) listed
too, as a tool requires its language: `constitution write` refuses a declaration that misses one,
and names it.

## Leave out what is not the unit's

List under [`exclude`](../reference/declaration.md#exclude) the paths no rule should bind,
such as a vendored folder.
Give a member of a workspace a `constitution.yaml` of its own beside its manifest to make it a
[unit](../reference/declaration.md#units) of its own.

## Check it

Run `constitution write`.
A declaration it cannot read, a book it cannot find,
or a requirement unmet stops the write before anything is written, each named with its unit.
[Wire the tools](wire-the-tools.md) goes on from there.
