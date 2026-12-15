# Presets

> How a book gives a tool its settings, how they land in a project,
> and how `constitution presets write` and `check` keep them.

A preset holds a rule where a tool can: each setting is keyed by the rule it holds,
so the rule's override takes it out.
[Wire the tools](../guides/wire-the-tools.md) shows a project taking them.

## In a book

A preset file is `presets/<name>.yaml` in the chapter of the tool that reads the setting,
on any layer: biome's for `biome.jsonc`, ruff's for `[tool.ruff]` in `pyproject.toml`.

- **In a slice**, every key is a rule id, and the entries under it lie in that rule's slice:
  book-standard's
  [biome `_code` presets](../../packages/book-standard/implementations/@biome/_code/presets/biome.yaml).
- **At the chapter level**, the one key is `'*'`, the tool's **base**:
  [biome's](../../packages/book-standard/implementations/@biome/presets/biome.yaml).
  It holds only wiring, the root file's import line among it, options no rule decides,
  and the vendor's catalogue taken by the vendor's own selector, such as `recommended`.
  It reads no parameter, marker or place.
  A setting is a rule's, never the base's, wherever another value of it would break an active rule.
- **Any other file** in `presets/` is one an entry copies, or test code beside the plugins it tests,
  which the book's own markers of `test-code` find and the model does not read.

```yaml
<rule id>:
  - with:
      - typescript
    whole: true
    ${constitution.presets}/biome/biome.jsonc:
      <the settings, in the tool's own shape>
```

A rule id maps to a list of entries.
An entry holds:

| Field | Holds |
|---|---|
| `with` | the chapters it applies with, beside its preset's chapter and its rule's; the only condition |
| `whole` | `true` where it holds its rule whole; left out, it holds it in part |
| a file key | the file it writes, from the folder of the unit being written, and that file's settings |

A setting key is the tool's own key, or `<list>[<field>=<value>]`,
the item of a list of maps whose field holds that value.
A file key may start with `${unit.top}/`, the file in the outermost of the entry's units,
or `${unit.leaf}/`, the file in each of them that holds no other.

## What an entry reads

| Form | Becomes |
|---|---|
| `${parameter.<id>}` | the value in force of a parameter the rule's statement names; a list as [below](#a-list-parameter) |
| `${marker.<concept>}` | the concept's place, as the globs of its glob markers and its kinds' in the declared chapters |
| `${marker.<concept>.include}`, `.exclude` | a place's positive globs and its negated ones, for a tool that reads two lists; each a whole list item |
| `${marker.<concept>.module}` | the place as Python module names, for a tool that reads modules: a whole list item, and a place of no `!` whose globs are each `**/` and whole names, a folder giving `**.<names>` and `**.<names>.**`, a `.py` file `**.<names>` |
| `!regex '${marker.<concept>}'` | the place as one regular expression, for a tool that reads paths as regex |
| `${constitution.presets}` | the generated folder, `.droneey/constitution/presets.gen` |
| `${constitution.path}` | the program's folder, for its own tools |
| `${unit.members}` | the folders of every unit this unit holds, one list item each |
| `${unit.exclude}` | the globs of the unit's [`exclude`](declaration.md#exclude), one list item each; `!regex '${unit.exclude}'` gives one regex for each |
| `!copy <path>` | a file of the book, named from the preset file, copied as it is |
| `!json`, `!ini` | the format of a file whose name has no extension |

Any other `${…}` is the tool's own text, written as it stands.
A file's format comes from its extension: JSON, JSONC, YAML, TOML, INI or Markdown (`.md`);
a list under a name of none of them is lines.

### A list parameter

A list fits where the setting holds a list, and is an alternation where it holds one text:

| Where `${parameter.<list>}` stands | Becomes | With `[]` |
|---|---|---|
| the whole value | the list | an empty list |
| a whole list item | one item for each value | no item |
| a list item's text, such as `'** -> ${parameter.<list>}'` | that item once for each value, the value written as it is | no item |
| a value's text, or `!regex '<text>'` in a list | one regex, `(?:a\|b)`, each value regex-escaped | `(?:[^\s\S])`, which matches nothing |

`!regex '<text>'` reads parameters and no place or unit list.
It keeps a regex in a list to one item, where its plain text would give one item for each value.
A list item that reads two lists gives one item for each pair of values.

**Merge.**
Entries that write one file merge: maps by key, and lists as a union in a fixed order,
each item once.
Of two entries that write one leaf differently,
the one whose conditions strictly include the other's holds;
any other pair is a finding the book fixes.

## In a project

Everything the Constitution keeps in a unit lies in its `.droneey/constitution/`:

| Folder | Holds | In git |
|---|---|---|
| `vendor/` | what is installed: the program and the books installed with it | no |
| `books/<id>/` | a book of the unit's own | yes |
| `presets.gen/<reader chapter>/` | the generated settings, a folder for each tool | yes, as a lockfile is |

A tool whose configuration can import another file
(`extends`, `extend`, `include`)
gets its settings whole under `presets.gen/`, and the project's own root file holds one import line.
A tool whose configuration cannot gets its settings written into the root file itself:
a `pyproject.toml` section, `package.json`, `.editorconfig`.
Which way each tool goes is its book's choice.

### In a project's own files

In a root file, the program owns exactly the leaves the books set, the import line among them.
Every other key, comment and line is the project's, and stays as it is,
save the comments inside a list `write` writes again.

- **Owned leaves.**
  `write` sets each, and a value the project put there is overwritten and reported.
  It edits only those leaves' spans, appends a key it adds,
  keeps the file's own style and never sorts; order and format are the project's tools'.
  `check` compares the owned leaves by value.
- **Lists.**
  A TOML inline array, a JSON array or a YAML block list that `write` adds an item to
  or takes one from is written again whole, one item a line, as the program writes every list.
  Each item keeps its text, a comment inside it included;
  the comments between the items and after them on their lines go.
  What lies outside the list stays: a comment above its key or on the key's line,
  after the `[` that opens it on that line, after the `]` that closes it,
  and in YAML the lines above its first item's dash and below its last item.
  A YAML list that becomes empty, or gets its first item,
  is written again with its key as `l: []` or `l:` with the item under it,
  and the comments beside the key go with it; a YAML file that is a list is never left empty.
  An array of TOML tables, `[[t]]`, is edited table by table, the others kept as they are.
  `write` writes no comment of its own, so a comment about such a list goes above its key.
- **Lines and blocks.**
  A list written to a lines file, such as `.gitignore`, is one item per line,
  and an owned line is known by its exact text.
  A list written to a Markdown file, such as `AGENTS.md`, is one block per item:
  a run of lines between blank lines, or a fenced code block whole, its blank lines included.
  A paragraph's block is known by its text with its line breaks read as spaces,
  as CommonMark reads a soft break, and a fence by its exact lines,
  so a formatter may re-wrap a paragraph the books own.
  An item is its block in that form: a paragraph on one line, a fence as a `|-` scalar of its lines.
  `write` puts a missing block in as the item's lines, parted from its neighbours by a blank line,
  and takes a block out with the blank lines after it.
- **Shadowed keys.**
  A project's key beside an import line that sets a leaf the imported file sets overrides it,
  since a tool applies the root file's keys last.
  A list whose items the books key by a field is merged item by item,
  as dependency-cruiser merges `forbidden` and lefthook merges `jobs` by `name`:
  a project's item there sets the leaves of the imported item of its key, field by field,
  and an item of a key the imported file lacks overrides nothing.
  `check` reports a shadowing key as `shadowed`, naming the generated file; `write` leaves it,
  as it is the project's.
- **Declined leaves.**
  A rule or a chapter turned `off` takes out the leaves its entries wrote,
  where they still hold the value written; a leaf the project changed is left and reported.
  A list item known by its key field, `<list>[<field>=<value>]`,
  that no entry writes any more goes whole, key field and all,
  where it holds exactly what was written;
  one the project added a key to or changed is left whole and reported.
  When it was its list's only item, the list's key goes too.
- **Tails.**
  A key the books no longer explain, after a book version dropped it or a book,
  a chapter or a unit was removed, stays in the file and is not reported.
  A later book key at that path owns it again.

A generated file is held whole: `write` renders it fresh, and `check` compares its bytes.
`write` keeps each synced `presets.gen/` folder to exactly the files it generates,
besides files git ignores.

## The command line

The program is [`apps/cli`](../../apps/cli), whose command is `constitution`.
It reads the declared books of each unit from that unit's folder and writes
or checks every unit of the project at once.

```bash
constitution presets write [--project <dir>] [--force] [--json]
constitution presets check [--project <dir>] [--json]
```

| Option | Does |
|---|---|
| `--project <dir>` | the project's root; the working folder by default |
| `--force` | `write` only: writes what git cannot restore too, without asking |
| `--json` | prints the result as one JSON document on the standard output |

### Write

`write` writes each unit's generated files and the owned leaves of its root files,
then runs every unit's [`presets-written` hook](declaration.md#hooks), whatever it changed.
A failing finding in any unit, a book a unit lacks,
or a path it may not write refuses the whole write: nothing is written and no hook runs.

It holds back what git cannot restore: removing a file of `presets.gen/` it does not generate,
or overwriting an owned leaf, in a file that is untracked, ignored or changed since its last commit.
It lists each with what would be lost, then asks on a terminal and exits 1 elsewhere,
naming `--force`; a write held back writes nothing and runs no hook.
Everything else it writes without asking.

A second `write` changes nothing: it writes no file,
and the hooks it runs again are the project's fixes,
which change nothing on files they already fixed.

### Check

`check` changes nothing.
It generates in memory and reports each difference with its path and leaves: `changed`,
`missing` and `extra` for generated files, `overwrite`, `order` and `declined` for owned leaves,
and `shadowed`.
It then says to run `constitution presets write` when a write would repair any of them.
It is `write`'s dry run.

### Exit codes

| Code | `write` | `check` |
|---|---|---|
| 0 | written, or nothing to do | no difference |
| 1 | refused, held, or a hook failed | refused |
| 2 | usage, not a project, or not a git repository | the same |
| 3 | — | differences |
| 70 | a defect | a defect |
| 141 | the standard output closed | the same |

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
and `--json` has none.

A leaf is printed as the dotted path of its keys, such as `rules.max-params`;
a key that is not a plain word goes in brackets and quotes, `overrides["**/*.ts"]`,
an item known by its key field as `[<field>=<value>]`, such as `pre-commit.jobs[name=secrets]`,
and an item known by its whole value as `[=<value>]` in JSON.
`--json` gives each leaf as its list of steps.
