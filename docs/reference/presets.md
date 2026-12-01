# Presets

> How a book gives a tool its settings, how they land in a project, and how `constitution presets write` and `check` keep them.

A preset holds a rule where a tool can: each setting is keyed by the rule it holds, so the rule's override takes it out. [Wire the tools](../guides/wire-the-tools.md) shows a project taking them.

## In a book

A preset file is `presets/<name>.yaml` in the chapter of the tool that reads the setting, on any layer: biome's for `biome.jsonc`, ruff's for `[tool.ruff]` in `pyproject.toml`.

- **In a slice**, every key is a rule id, and the entries under it lie in that rule's slice: book-standard's [biome `_code` presets](../../packages/book-standard/implementations/@biome/_code/presets/biome.yaml).
- **At the chapter level**, the one key is `'*'`, the tool's **base**: [biome's](../../packages/book-standard/implementations/@biome/presets/biome.yaml). It holds only wiring, the root file's import line among it, options no rule decides, and the vendor's catalogue taken by the vendor's own selector, such as `recommended`. It reads no parameter, marker or place. A setting is a rule's, never the base's, wherever another value of it would break an active rule.
- **Any other file** in `presets/` is one an entry copies.

```yaml
<rule id>:
  - with:
      - typescript
    whole: true
    ${constitution.presets}/biome/biome.jsonc:
      <the settings, in the tool's own shape>
```

A rule id maps to a list of entries. An entry holds:

| Field | Holds |
|---|---|
| `with` | the chapters it applies with, beside its preset's chapter and its rule's; the only condition |
| `whole` | `true` where it holds its rule whole; left out, it holds it in part |
| a file key | the file it writes, from the folder of the unit being written, and that file's settings |

A setting key is the tool's own key, or `<list>[<field>=<value>]`, the item of a list of maps whose field holds that value. A file key may start with `${unit.top}/`, the file in the outermost of the entry's units, or `${unit.leaf}/`, the file in each of them that holds no other.

## What an entry reads

| Form | Becomes |
|---|---|
| `${parameter.<id>}` | the value in force of a parameter the rule's statement names |
| `${marker.<concept>}` | the concept's place, as the globs of its glob markers and its kinds' in the declared chapters |
| `${marker.<concept>.include}`, `.exclude` | a place's positive globs and its negated ones, for a tool that reads two lists; each a whole list item |
| `!regex '${marker.<concept>}'` | the place as one regular expression, for a tool that reads paths as regex |
| `${constitution.presets}` | the generated folder, `.droneey/constitution/presets.gen` |
| `${constitution.path}` | the program's folder, for its own tools |
| `${unit.members}` | the folders of every unit this unit holds, one list item each |
| `${unit.exclude}` | the globs of the unit's [`exclude`](declaration.md#exclude), one list item each; `!regex '${unit.exclude}'` gives one regex for each |
| `!copy <path>` | a file of the book, named from the preset file, copied as it is |
| `!json`, `!ini` | the format of a file whose name has no extension |

Any other `${…}` is the tool's own text, written as it stands. A file's format comes from its extension: JSON, JSONC, YAML, TOML, INI, or lines.

**Merge.** Entries that write one file merge: maps by key, and lists as a union in a fixed order, each item once. Of two entries that write one leaf differently, the one whose conditions strictly include the other's holds; any other pair is a finding the book fixes.

## In a project

Everything the Constitution keeps in a unit lies in its `.droneey/constitution/`:

| Folder | Holds | In git |
|---|---|---|
| `vendor/` | what is installed: the program and the books installed with it | no |
| `books/<id>/` | a book of the unit's own | yes |
| `presets.gen/<reader chapter>/` | the generated settings, a folder for each tool | yes, as a lockfile is |

A tool whose configuration can import another file (`extends`, `extend`, `include`) gets its settings whole under `presets.gen/`, and the project's own root file holds one import line. A tool whose configuration cannot gets its settings written into the root file itself: a `pyproject.toml` section, `package.json`, `.editorconfig`. Which way each tool goes is its book's choice.

### In a project's own files

In a root file, the program owns exactly the leaves the books set, the import line among them. Every other key, comment and line is the project's, and stays as it is.

- **Owned leaves.** `write` sets each, and a value the project put there is overwritten and reported. It edits only those leaves' spans, appends what it adds, keeps the file's own style and never sorts; order and format are the project's tools'. `check` compares the owned leaves by value.
- **Shadowed keys.** A project's key beside an import line that sets a leaf the imported file sets overrides it, since a tool applies the root file's keys last. `check` reports it as `shadowed`, naming the generated file; `write` leaves it, as it is the project's.
- **Declined leaves.** A rule or a chapter turned `off` takes out the leaves its entries wrote, where they still hold the value written; a leaf the project changed is left and reported.
- **Tails.** A key the books no longer explain, after a book version dropped it or a book, a chapter or a unit was removed, stays in the file and is not reported. A later book key at that path owns it again.

A generated file is held whole: `write` renders it fresh, and `check` compares its bytes. `write` keeps each synced `presets.gen/` folder to exactly the files it generates, besides files git ignores.

## The command line

The program is [`apps/cli`](../../apps/cli), whose command is `constitution`. It reads the declared books of each unit from that unit's folder and writes or checks every unit of the project at once.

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

`write` writes each unit's generated files and the owned leaves of its root files, then runs each changed unit's [`presets-written` hook](declaration.md#hooks). A failing finding in any unit, a book a unit lacks, or a path it may not write refuses the whole write, and nothing is written.

It holds back what git cannot restore: removing a file of `presets.gen/` it does not generate, or overwriting an owned leaf, in a file that is untracked, ignored or changed since its last commit. It lists each with what would be lost, then asks on a terminal and exits 1 elsewhere, naming `--force`. Everything else it writes without asking.

### Check

`check` changes nothing. It generates in memory and reports each difference with its path and leaves: `changed`, `missing` and `extra` for generated files, `overwrite`, `order` and `declined` for owned leaves, and `shadowed`. It then says to run `constitution presets write` when a write would repair any of them. It is `write`'s dry run.

### Exit codes

| Code | `write` | `check` |
|---|---|---|
| 0 | written, or nothing to do | no difference |
| 1 | refused, held, or a hook failed | refused |
| 2 | usage, not a project, or not a git repository | the same |
| 3 | — | differences |
| 70 | a defect | a defect |
| 141 | the standard output closed | the same |

The standard output holds only the result; notes, hints, held lists, prompts and failures go to the standard error.
