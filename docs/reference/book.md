# Book format

> How a book is laid out: its terms, its folders, its records and the fields each record holds.

The model in [`packages/model`](../../packages/model) reads any book in this form,
with every book it requires, and checks it.
How a record is written well is each book's own concern:
[Write a book](../guides/write-a-book.md) says where the standard book keeps its rules on it.

## Terms

### Book

[Book](../../packages/book-standard/core/_authoring/vocabulary.yaml#book "include")

### Layer

[Layer](../../packages/book-standard/core/_authoring/vocabulary.yaml#book-layer "include")

### Chapter

[Chapter](../../packages/book-standard/core/vocabulary.yaml#chapter "include")

### Chapter level

[Chapter level](../../packages/book-standard/core/_authoring/vocabulary.yaml#chapter-level "include")

### Slice

[Slice](../../packages/book-standard/core/_authoring/vocabulary.yaml#slice "include")

### Rule

[Rule](../../packages/book-standard/core/vocabulary.yaml#rule "include")

### Level

[Level](../../packages/book-standard/core/vocabulary.yaml#level "include")

### Rule parameter

[Rule parameter](../../packages/book-standard/core/_authoring/vocabulary.yaml#rule-parameter "include")

### Marker

[Marker](../../packages/book-standard/core/_authoring/vocabulary.yaml#marker "include")

### Preset

[Preset](../../packages/book-standard/core/vocabulary.yaml#preset "include")

### Preset entry

[Preset entry](../../packages/book-standard/core/_authoring/vocabulary.yaml#preset-entry "include")

### Override

[Override](../../packages/book-standard/core/_workflow/vocabulary.yaml#override "include")

## The tree

```text
<book>/
├── book.yaml                    the book's id and what it requires
├── core/                        the layer every project holds, with no @ folder in it
│   ├── chapter.yaml             what the layer requires and sets
│   ├── vocabulary.yaml          its terms, fact types and rule parameters
│   ├── markers.yaml             where its concepts are found
│   ├── presets/                 its tools' bases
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
  A layer has none.
- **A book's top.**
  `book.yaml` and the layers are the book's.
  Any other file or folder there is its package's and no part of the book: `package.json`,
  `README.md`, `LICENSE`, `dist/`.
- **Folders.**
  Core's folder and every chapter's hold `chapter.yaml`, `vocabulary.yaml` and `markers.yaml`,
  and every slice folder its `vocabulary.yaml` and `markers.yaml`.
  The files directly in core's or a chapter's folder are its chapter level,
  its own `presets/` among them.
  `rules/` and `presets/` exist only where they hold something.
  Test code beside the plugins in `presets/` is no part of the book.
- **Slices.**
  `book.yaml` does not list a book's slices: they are its `_` folders.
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
| `requires` | the books and slices it builds on: `<book>` lets this book use what lies at the other's chapter levels, and `<book>:<slice>` what lies in that slice too, named without its folder's `_` |

A book has no version of its own: its package's manifest holds it.
It has no introduction either: what a reader needs first is in its records.

## Ids across books

An id is its book's.
In its own book it is written bare; in any other book, and in a declaration,
it is written `<book>/<id>`, in every form that names one: a field, a `sets` key,
a preset's rule key, `${parameter.<book>/<id>}` and `${marker.<book>/<concept>}`.
A bold term is a word, not an id, and is written as the word.

A chapter's id names one thing in every book and is written bare,
save in a declaration's `overrides`, where `<book>/<chapter>` says whose part of it is lowered.
A book adds to a chapter of a book it requires in a folder of the same id.
A book can add rules and tighten them, and has no way to remove or loosen another book's:
only a project's [override](declaration.md#overrides) lowers one.

## chapter.yaml

```yaml
requires:
  - typescript
sets:
  max-positional-parameters:
    value: 2
    in:
      - typed-file
```

| Field | Holds |
|---|---|
| `requires` | the chapters every project holding this one also holds; a declaration that misses one is a finding |
| `sets` | a parameter's value, and the concepts in whose places it holds; `in: []` holds it in the whole unit |

The chapter's layer and its parent come from its folder.

## vocabulary.yaml

`vocabulary.yaml` holds three lists:

| List | Record | Fields |
|---|---|---|
| `concepts` | concept | `id`, `preferred`, `admitted`, `kind-of`, `part-of`, `with`, `definition` |
| `fact-types` | fact type | `id`, `roles`, `reading`, `with` |
| `parameters` | rule parameter | `id`, `type`, `default`, `tighten` |

A rule parameter's `type` is `number`, `list` or `text`,
and its `tighten` is the direction in which its value gets stricter:
`lower` or `higher` for a number, `subset` or `superset` for a list,
and `null` where values have no order, so a more specific setter replaces them.
A parameter that names something, a folder or a word of a file name, holds the bare name.
How a preset writes a list's values is in [Presets](presets.md#a-list-parameter).

## markers.yaml

`markers.yaml` is a list of markers:

| Field | Holds |
|---|---|
| `id` | the marker's id |
| `concept` | the concept it finds |
| `with` | the other chapters it holds only with; left out for none |
| `host` | the concept whose files a content marker, `regex` or `tree-sitter`, reads, or `null` for any file |
| `pos`, `neg` | samples it finds and samples it does not, at least one of each; none for an event's |

The samples run whenever the model checks the book.

### Forms

Beside those fields a marker holds exactly one form:

| Form | Reads | Example |
|---|---|---|
| `glob` | paths, by a list of globs; `!` excludes and the last match wins | `['**/${parameter.shared-folder}/**']` |
| `regex` | a file's text, in the constructs the common regex engines share | `(?i:^\s*(//\|#)\s*act\b)` |
| `tree-sitter` | a file's syntax, by a query over the grammars it lists | `{grammars: [typescript, tsx], query: '…'}` |
| `event` | an event, by the name of the tool that raises it, in that tool's chapter | `Stop` |

A glob item may be a whole `${marker.<concept>}` or `'!${marker.<concept>}'`, that concept's place,
so a whole or a complement is written once, by reference to its parts.

**Scopes are positive.**
A marker brings its concept's rules, and its genera's, to what it marks,
and never keeps a rule away; what no marker marks is held against no rule.
So a book names the place a rule governs, instead of carving exceptions out of a wider one.
A file that no concept claims is under none of these rules.

## rules/

A rule is the file `rules/<id>.md` of its slice, its id the file's name: front matter, a blank line,
the statement, `## Why`, then `## Examples`.
[`expected-failure-carries-a-stable-code`](../../packages/book-standard/core/_code/rules/expected-failure-carries-a-stable-code.md)
is one.

| Field | Holds |
|---|---|
| `level` | `must` or `should` |
| `fact-type` | the fact type the statement states |
| `about` | the role and the concept the rule is about |
| `with` | the other chapters the rule holds only with; `[]` for none |
| `tightens` | the one rule it narrows, or `null` |

A bold term of the statement names a concept the rule sees, by its preferred word;
the model reports any other.
`${parameter.<id>}` is filled with the value in force where the rule is read.
A parameter is read only inside a code span, with the characters of its token,
as in `` `${parameter.source-folder}/` ``; one written outside a code span is a finding.
A rule is active in each unit whose declaration holds its slice,
its chapter and its `with` chapters and does not turn it off.
There its concept's markers bring it to the files it governs.

## presets/

The files of `presets/` hold the tools' settings, in the form [Presets](presets.md#in-a-book) gives.
