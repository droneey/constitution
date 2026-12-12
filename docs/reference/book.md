# Book

> How a book is laid out: its folders, its records and the fields each record holds.

A book is everything one author ships: [`book-standard`](../../packages/book-standard),
a company's book, or a book a project keeps for itself.
The model in [`packages/model`](../../packages/model) reads a book in this form,
with every book it requires, and checks it.
How a record is written well is the book's own concern:
the rules of book-standard's [authoring slice](../../packages/book-standard/core/_authoring/rules).
The words used here, such as slice, chapter level and marker,
are defined in its [vocabulary](../../packages/book-standard/core/_authoring/vocabulary.yaml),
and [Terms](terms.md) lists every concept of the book.

## The tree

```text
<book>/
├── book.yaml                    the book's id and what it requires
├── core/                        the chapter every project holds; it has no @ folder
│   ├── chapter.yaml             the chapter level: records two or more slices use,
│   ├── vocabulary.yaml          and a tool's base
│   ├── markers.yaml
│   ├── presets/
│   └── _<slice>/                a slice
│       ├── vocabulary.yaml
│       ├── markers.yaml
│       ├── rules/<id>.md
│       └── presets/<name>.yaml
└── capabilities/, platforms/, languages/, implementations/
    └── @<chapter>/              chapter.yaml, vocabulary.yaml, markers.yaml, [presets/]
        ├── _<slice>/            the same as core's slices
        └── @<sub-chapter>/      a chapter of its own, laid out the same way
```

- **Prefixes.**
  `@` marks a chapter and `_` a slice.
  A layer has none: only the five layers hold chapters at a book's top.
  From the general to the specific, they are `core`, `capabilities`, `platforms`,
  `languages` and `implementations`.
- **A book's top.**
  `book.yaml` and the layers are the book's.
  Any other file or folder there is its package's and is not read: `package.json`, `README.md`,
  `LICENSE`, `dist/`.
- **Folders.**
  Every chapter folder, core's included, holds `chapter.yaml`, `vocabulary.yaml` and `markers.yaml`,
  and every slice folder its `vocabulary.yaml` and `markers.yaml`.
  `rules/` and `presets/` exist only where they hold something.
  Test code beside the plugins in `presets/`, which the book's own markers of `test-code` find,
  is not read.
- **Slices.**
  A book's slices are its `_` folders, and `book.yaml` does not list them.
  Every rule, and every preset entry keyed by a rule, lies in a slice,
  so a project brings rules only by naming slices.
  A slice sees its own records and the chapter levels, never another slice of its book.

## book.yaml

```yaml
id: stryker-bun
requires:
  - book-standard:code
```

| Field | Holds |
|---|---|
| `id` | the book's id, which other books and declarations name it by |
| `requires` | the books and slices it builds on, each `<book>` or `<book>:<slice>`, the slice named without its folder's `_`; a bare book brings its chapter levels only, its words, markers and parameters, never a rule |

A book has no version of its own: its package's manifest holds it.
It has no introduction either: what a reader needs first is in its records.

## Ids across books

An id is its book's.
In its own book it is written bare; in any other book, and in a declaration,
it is written `<book>/<id>`, in every form that names one: a field, a `sets` key,
a preset's rule key, `${parameter.<book>/<id>}` and `${marker.<book>/<concept>}`.
A bold term is a word, not an id, and is written as the word.

A chapter's id names one thing in every book and is always bare.
A book adds to a chapter of a book it requires in a folder of the same id.
A book adds rules and tightens them; it never removes or loosens another book's rule.
Only a project's [override](declaration.md#overrides) does that.

## chapter.yaml

```yaml
requires:
  - javascript
sets:
  max-positional-parameters:
    value: 2
    in:
      - typed-file
```

| Field | Holds |
|---|---|
| `requires` | the chapters every project holding this one also holds; a declaration that misses one is an error |
| `sets` | a parameter's value, and the concepts in whose places it holds; `in: []` holds it in the whole unit |

The chapter's layer and its parent come from its folder.

## vocabulary.yaml

`vocabulary.yaml` holds three lists: `concepts`, `fact-types` and `parameters`.

| Record | Fields |
|---|---|
| concept | `id`, `preferred`, `admitted`, `kind-of`, `part-of`, `with`, `definition` |
| fact type | `id`, `roles`, `reading`, `with` |
| parameter | `id`, `type` (`number`, `list` or `text`), `default`, `tighten` |

A parameter's `tighten` is the direction in which its value gets stricter:
`lower` or `higher` for a number, `subset` or `superset` for a list,
and `null` where values have no order, so a more specific setter replaces them.
A parameter that names something, a folder or a word of a file name, holds the bare name.
How a preset writes a list's values is in [Presets](presets.md#a-list-parameter).

## markers.yaml

A marker says where its concept is found, in exactly one form:

| Form | Reads | Example |
|---|---|---|
| `glob` | paths, by a list of globs; `!` excludes and the last match wins | `['**/${parameter.shared-folder}/**']` |
| `regex` | a file's text, in the constructs the common regex engines share | `(?i:^\s*(//\|#)\s*act\b)` |
| `tree-sitter` | a file's syntax, by a query over the grammars it lists | `{grammars: [typescript, tsx], query: '…'}` |
| `event` | an event, by the name of the tool that raises it, in that tool's chapter | `Stop` |

A content marker, `regex` or `tree-sitter`, names its `host`, the concept whose files it reads.
Every marker but an event's carries its fixtures, `pos` and `neg`,
which run whenever the model checks the book.
A glob item may be a whole `${marker.<concept>}` or `'!${marker.<concept>}'`, that concept's place,
so a whole or a complement is written once, by reference to its parts.

**Scopes are positive.**
A marker brings its concept's rules, and its genera's, to what it marks,
and never keeps a rule away; what no marker marks is held against no rule.
So a book names the place a rule governs,
as book-standard's `production-code` marker in
[core's markers](../../packages/book-standard/core/markers.yaml) does, instead of carving exceptions
out of a wider one.
A file that no concept claims is under none of these rules.

## A rule

A rule is the file `<layer>/@<chapter>/_<slice>/rules/<id>.md`, its id the file's name:
front matter, a blank line, the statement, `## Why`, then `## Examples`.
[`expected-failure-carries-a-stable-code`](../../packages/book-standard/core/_code/rules/expected-failure-carries-a-stable-code.md)
is one.

| Field | Holds |
|---|---|
| `level` | `must` or `should` |
| `fact-type` | the fact type the statement states |
| `about` | the role and the concept the rule is about |
| `with` | the other chapters the rule holds only with; `[]` for none |
| `tightens` | the one rule it narrows, or `null` |

In the statement, every concept it names is in bold, and a value the rule demands is a parameter,
`${parameter.<id>}`, filled with the value in force where the rule is read.
A parameter is read only inside a code span, with the characters of its token,
as in `` `${parameter.source-folder}/` ``; one written outside a code span is a defect.
A rule binds in each unit whose declaration holds its slice,
its chapter and its `with` chapters and does not turn it off, on every file of the unit;
its concept's markers bring it to what they mark.

## Presets

A tool's settings lie in the preset files of the chapter of the tool that reads them,
in the slice of the rule each entry holds.
[Presets](presets.md#in-a-book) gives their form.
