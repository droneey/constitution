# Acceptance fixtures for `constitution presets write` and `presets check`

These fixtures were written from `.local/tasks/50/ontology/v9/CLI-PRESETS-DESIGN.md` alone, before `apps/cli` existed. The model's answers come from running its published queries on these trees. If the build disagrees with a fixture, the question goes back to the lead. Do not quietly edit the fixture.

## Ambiguities

Each note gives the design line, then the reading chosen here.

- **Ambiguity 1** (§1 #8, "`.droneey/constitution/books/<name>/` first, then in `vendor/books/<name>/`"; §7, "`gen` in `vendor/books/`, `gen-other` in `books/`"). `vendor/` is read as `.droneey/constitution/vendor/`, following MODEL Output. So gen lies in `.droneey/constitution/vendor/books/gen/`, which the folder's `.gitignore` ignores, and gen-other lies in `.droneey/constitution/books/gen-other/`. Since 2026-12-01 each unit finds its books in its own folder alone, so `setup.books` lays gen once for each unit that names it: in nested, the root and apps/a/lib by id in their own `vendor/books/`, apps/a and apps/b by the path `./node_modules/gen:code` in their own `node_modules/`; in polyglot, svc by that path and svc/inner by id.
- **Ambiguity 2** (§1 #6, "JSON/JSONC: own walk", "indent is 2"). The walk writes what `JSON.stringify(tree, null, 2) + '\n'` writes: `"key": value`, one item or key per line, and `[]` or `{}` for an empty container. A keyed item is written as its item.
- **Ambiguity 3** (§2 Files, "A missing root file is created with `B`"). A created root file is rendered as a generated file would be (§1 #6). It is not spliced into an empty text.
- **Ambiguity 4** (withdrawn 2026-11-28: ownership is computed each run, so there are no claims files; the number is kept so references stay).
- **Ambiguity 5** (withdrawn 2026-11-28: ownership is computed each run, so there are no claims files; the number is kept so references stay).
- **Ambiguity 6** (withdrawn 2026-11-28: with no claims files, the CLI owns no `merge=union` line in `.gitattributes`).
- **Ambiguity 7** (§2 table, "another shape, e.g. `"x"` against a list … `overwritten`"). The leaf reported is the books' leaf, the item `[{k: extends}, {i: …}]`. The whole list is written in the value's place.
- **Ambiguity 8** (§2, "`X \ B` … otherwise unchanged, `left`"). An item is known by its value (§2), so an edited item is a new project item and the old one is absent. Nothing is `left` for a list item. `left` is shown on a scalar leaf: `max-args`. A unit that stops naming a file, or is removed, leaves its leaves as tails, never `left` (§2, invariant 15).
- **Ambiguity 9** (§2 Files, "A file emptied of every owned leaf stays as an empty file"). Only leaves go, never the containers that held them. A JSON file left with no leaf is `{\n}\n`, as jsonc-parser's removal leaves it, not zero bytes. A list left with no item stays as `"extends": []`.
- **Ambiguity 10** (§2 Splicing, JSON row). The expected JSON bytes are what jsonc-parser 3.3.1 gives: `modify` then `applyEdits`, with `{insertSpaces: true, tabSize: 2, eol: '\n'}` taken from each file. The first item goes in with `isArrayInsertion` at index 0.
- **Ambiguity 11** (§2 Splicing, TOML row, "inserts a line in its table … deletes lines").
  - A new key's line goes right after the last key line of its table, before any blank line. It takes the indent of that table's keys and the file's end of line, and its value is written as smol-toml writes it (`">=3.12"`).
  - Removing a key deletes its whole line, the comment after the value included.
  - A changed value has only its own span replaced, so `max-args = 2  # the project's own` keeps its comment.
- **Ambiguity 12** (§3, "`Tree.differences(expected, actual)` names the leaves of a changed generated file"). The leaves are the shallowest paths where two map trees differ. A key on one side only is one leaf. A list that differs is one leaf at its own path.
- **Ambiguity 13** (§2, "Under `presets.gen/`, it reports every byte difference"). `missing` and `extra` carry no leaves.
- **Ambiguity 14** (§6, "each path with its kind and leaves").
  - There is one difference per pair of path and kind, so `.ttoolignore` can give a `missing` and an `order` at once.
  - Differences, written and removed paths, reports and findings are compared as sets. Refusal findings are compared as a multiset.
  - The printed text is not pinned, since §6 gives no format. A proof compares the values the use cases return: `Difference`, `Refusal`, and write's written, removed, overwritten and left. It compares the binary's exit code.
- **Ambiguity 15** (§4, "`write` returns what was written and removed"). `written` is the set of paths whose bytes a write created or changed.
- **Ambiguity 16** (§6, "`check` … 1 differences … or a refusal"). `check` refuses with the same code as `write`, since both run `generate`. That covers a symlink, a path under `exclude`, an uneditable file and findings.
- **Ambiguity 17** (§2 Splicing, YAML row, "an alias or an anchor on the path, a flow collection to change"). The refusal's `leaves` names the owned leaf whose path runs through the alias or the flow map: `[lint, level]`.
- **Ambiguity 18** (withdrawn 2026-11-28: ownership is computed each run, so there are no claims files; the number is kept so references stay). Its case is now `one/project-value-overwritten`: `.jtoolrc` holds `true`, which is `overwritten`.
- **Ambiguity 19** (§5, "`crash`, which stops `write` after any step"). "After step k" counts `Protocol.steps`' `Step`s. At step k the crashing runner writes its temp file into `.tmp/` and stops before the rename.
  - Generated files come before root files, so every crash of `one/crash` comes before `.jtoolrc`'s rename: it still holds the old `false`, which is not `X(nested)` under gen-bump, so the rule turned `off` leaves it, `left`.
- **Ambiguity 20** (§6 commands, against §7's concurrent-edit and crash cases). The design gives the CLI no hook, so `changed-during-write` and `crash` are driven at the use-case level. They wrap the `StepRunner` or file-system adapter. Every other case can run through the binary.
- **Ambiguity 21** (§1 #2, "the merge's own" findings). polyglot's three `leaf-clash` findings come from `listUnitFiles`. The refusal is `findings`, with `paths: []`.
- **Ambiguity 22** (§2, "A lines file is a top-level list of plain items"). A comment line such as `# the project's own` is a plain project item. A doubled owned item is reported as `order`, naming the item, and its later copy is removed.
- **Ambiguity 23** (§7, "once the model keeps keys, a `gen` entry with a `[name=…]` item at a root path").
  - The model's gen writes no keyed item at a root path and no YAML root file. `books/gen-extra` adds both, as an overlay used only by `extra`.
  - The book bump is an overlay too, `books/gen-bump`.
  - Gen has no `tsconfig.json`, `biome.jsonc` or `.gitignore`. Its `jtool.json` plays the root file with the import line, and `.ttoolignore` plays the lines file.
- **Ambiguity 24** (§1 #8, "The CLI loops `createListMissingBooks`"; §4 `generate` 1–2). The book loop runs over the declarations `parseProjectAndLibrary` keeps. Over every listed declaration, nested's `apps/b/vendor/pkg/constitution.yaml` would add a missing book `nope` and refuse with `book-not-found`.
- **Ambiguity 25** (withdrawn 2026-11-28: ownership is computed each run, so there are no claims files; the number is kept so references stay).

## Layout

```
books/<overlay>/**             files laid over a model book (packages/model/tests/acceptance/fixtures/<book>)
fixtures/<project>/
  cases.yaml                   setup, then each case: start, given, steps, final
  project/**                   the tree as it lies on disk before `presets write`
  expected/**                  the whole tree after the first `presets write` (absent for polyglot, which refuses)
  cases/<case>/given/**        files a case lays over its start tree
  cases/<case>/<name>/**       a mid-case input (crash/input-change) or a concurrent text (changed-during-write/concurrent)
  cases/<case>/final/**        files of the case's final tree that differ from its start tree
.gitattributes                 keeps the fixtures' bytes (CRLF) through a commit
```

Each case's `invariants:` lists, by name, the invariants of §5 that it exercises (`inv11OverwriteReported`). The names are those of the Quint spec, `tests/quint/mbt_presets.qnt`.

The projects are these:
- **`one`**: the model's `projects/one`, with seeded root files and stale generated files.
- **`nested`**: `projects/nested`, with a shape clash, the project's own `extends` entries, and a declaration under `exclude`.
- **`polyglot`**: `projects/polyglot`, which refuses on its findings.
- **`extra`**: one unit over gen plus `gen-extra`, for keyed items and YAML.

There are 24 cases, and every case on §7's list has at least one:

| §7 case | Cases |
|---|---|
| Goldens; a second `write` does nothing; `check` exits 0 | `*/write`, `*/rewrite` |
| `pyproject.toml` keeps its comment, CRLF and indentation; a project `max-args = 5` is `overwritten` | `one/write` |
| A book bump is `overwritten` | `one/book-bump` |
| A book bump that stops writing a key leaves it, a tail | `one/book-bump-keeps-tail` |
| `"extends": "x"` against a list is overwritten in shape; the import line goes before the project's own entries | `nested/write` |
| A project field inside a keyed item survives, with no second item | `extra/write` |
| A YAML alias, or a flow map, refuses | `extra/yaml-alias`, `extra/yaml-flow-map` |
| A declined leaf is removed, or `left` if edited | `one/rules-off`, `one/rules-off-edited` |
| A unit that stops naming its files, and a former unit, leave tails | `nested/unit-stops-naming`, `nested/unit-stops-naming-edited`, `nested/unit-removed` |
| A project value over a books' leaf is overwritten | `one/project-value-overwritten` |
| A key goes into a JSONC file written with trailing commas (switch dry run) | `one/jsonc-trailing-commas` |
| An owned list item of globs moves into the books' order (switch dry run) | `one/list-into-book-order` |
| An ignored `.DS_Store` is kept and is no difference | `one/write` |
| A symlinked root file, and a root path under `exclude`, refuse | `one/symlink`, `one/root-under-exclude` |
| An edit between read and rename | `one/changed-during-write` |
| A crash, then an input change | `one/crash` |
| `polyglot` exits 1 and changes nothing | `polyglot/write` |
| A project leaf over a leaf of the file its root file imports is `shadowed`; a map at a prefix is not | `one/shadowed` |
| A declaration under `exclude` is never read | `nested/write` |

## How a proof drives a case

1. **Copy the start tree** into a new temp folder. `start: project` is `fixtures/<p>/project/`, and `start: expected` is `fixtures/<p>/expected/`.
2. **Install the books.** For each `setup.books` entry, copy `packages/model/tests/acceptance/fixtures/<layers[0]>` to `at`, then copy each later layer, `books/<layer>/`, over it. A case's `given.books` replaces a book's layers.
3. **Create the setup files** in `setup.create`. The repo's own `.gitignore` keeps a committed `.DS_Store` out.
4. **Apply `given`.**
   - `put` copies a folder over the tree.
   - `remove` deletes paths.
   - `links` makes symlinks, `path: target`.
5. **Run `git init`** in the temp folder. Units and synced files are read with `--others`, so no commit is needed.
6. **Run `steps` in order.** `check` and `write` run `constitution presets <command> --project <tmp>`, or the use case with real adapters. Each step asserts its `exit` and, through the use case's result, the rest of its fields.
   - A `given` step applies files in the middle of a case.
   - `write.hook` writes `put`'s text to `before-rename` just before that path's rename. `holds` asserts the file texts afterwards.
   - `write.crash-after: each` runs the rest of the case once for every k, each from a fresh copy (Ambiguity 19).
   - `exit: either` accepts 0 or 1. `differences-within` asserts that every difference's path matches one of the globs listed.
7. **Compare whole trees.** Build the expected final tree:
   - start from `final.tree`. `expected` means `fixtures/<p>/expected/` plus the setup's files and books. `start` means the start tree after setup and every `given`.
   - copy `final.put` over it, then delete `final.remove`.

   Compare it with the temp folder, every file byte for byte, and links by their target. Leave out `.git/`, the installed book folders and empty folders. A `.tmp/` holding any file is a failure.

Leaves are `LeafPath`s (§2): a list of `{k: key}`, `{f: field, v: equals}` and `{i: item}` segments. `[]` is a whole text.

The fixture trees hold `constitution.yaml` files and a `presets.gen/`. This repo's own declaration must list `apps/cli/tests/acceptance/**` under `exclude` before it moves to v9 (§7, "kept under the test project's `exclude`"). Its formatters must also leave these files alone.
