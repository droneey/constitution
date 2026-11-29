# Choices the spec forced on `CLI-PRESETS-DESIGN.md` (option B, ownership computed)

2026-11-28, fifth round, for the owner's simplification: no claims files.

- Ownership is computed each run: `B` is what the answer sets now, `X` is what it would set with no rule `off`, and `D` is the `!default` leaves.
- Tails are the project's.
- `write` is files through `presets.gen/.tmp/`, a re-read and a rename, then removals.

The spec has three files:

- `presets.qnt`: the CLI's pure functions, with the model's answer (`files`, `declined`) as an oracle.
- `mbt_presets.qnt`: the state machine, §5's 24 invariants, the extras A, C, D, E and the witnesses.
- `presets.test.qnt`: the runs.

`bun run test:spec` in `apps/cli` runs `quint typecheck` and `quint test`. The random runs, from this folder:

```sh
quint run mbt_presets.qnt --max-samples=20000 --max-steps=40 --invariant=invariants
quint run mbt_presets.qnt --max-samples=20000 --max-steps=40 --invariant=invariants --step=crashHeavy
```

`crashHeavy` draws crashes in a row and concurrent edits, followed by changes to inputs, rules, units, chapters or `data`, far more often than `step` does.

## What the spec models

- **Root files.** Four per unit: `m` is a map file, with the import list, the keyed item `core` (the book's field `core.f`, the project's field `core.p`) and the `!default`s `s` and `k2`; `l` is a lines file; `x` is a whole text. The root unit also has `a/m2`, below its own folder.
- **Rules.** `off` on `r3` declines `k3` and the import item 9; on `rx` it declines the whole text `x`; on `rl` it declines line 5.
- **Tails.** A book bump turns `k4`, line 1 and import item 1 into tails. So do a removed book, a removed unit, and a removed chapter (a root path leaving `paths`).
- **Everything else** is as in the earlier rounds: the shape clash, symlinked root files, root paths under `data`, files git ignores, `concurrentEdit`, crashes with `.tmp/` leftovers, and splicing as the abstraction `layout` plus `isEditable`.

## Choices

**E1. Generated files and `.tmp/` that git ignores** (Quint D1, D4, now in §4). These names are the CLI's and count whatever git ignores. Only other ignored files are kept (`ignoredFilesTest`, `ignoredTempIsRemovedTest`).

**E2. A decline round trip may move an owned item.** Invariant 16 holds for values. But an owned list item turned `off` and back on returns right after its predecessor among the owned items, so project items that stood between the two now follow it:

- `[1, 7, 9]`, with 9 `off`, becomes `[1, 7]`; with 9 back on, it becomes `[1, 9, 7]`.
- The spec checks values and leaf sets, not positions.
- Choice: as designed. For last-match tools the books' order, then the project's, is what V#4 wants.

**E3. A former unit's root files are tails.** The design says so (§2 Files). The spec checks it under invariant 15 (`removedUnitLeavesTailsTest`): the root files stay untouched, while the former unit's folder is emptied.

## The question the simplification raises

With nothing stored, a crash can leave no stale ownership. Invariant 24 proves the strongest form: after a crash, the next `write` gives exactly what a `write` from the state before the crash gave (`writeOf(crashed) == writeOf(before)`). A concurrent edit is the one exception, and the person's edit stands (invariant 23).

What the owner gives up is spelled out by invariant 15. A leaf the CLI once wrote and the inputs no longer name stays in the file for good, as the project's. That includes a book bump's old keys, a removed book's or unit's leaves, and an import item a bump replaced. The old item stays first, and the new one follows it (`bookBumpTest`: `[1, 2, 9, 7]`).

**E4. A tail can point at a file the CLI removed.** This was found by reading the spec's model, not by a run.

- In the model, book 1 both generates `t2` and sets the import item 1. A bump to book 2 removes `t2` from `presets.gen/`: synced whole, it is no longer generated. But item 1 stays in the root file as a tail.
- For a real import line this leaves `extends: ["…/presets.gen/<tool>/old.jsonc", "…/new.jsonc"]` pointing at a file that is gone, and the tool fails on its own config.
- `check` stays clean: tails are never reported (invariant 15).
- This is the one tail that the CLI's own removals break. A tail leaf that names nothing generated is harmless.
- Options for the owner:
  - (a) accept it, and document that a bump can leave dangling import lines;
  - (b) treat an import item that names a path under the unit's `presets.gen/` as owned whenever it names a file the CLI no longer generates: removed, or reported;
  - (c) have the model give `X` across book versions for import items. That brings history back, against invariant 22.
- The spec takes (a), as designed.

## Not modelled

- Two keyed items with one key.
- One root path named by two units.
- Symlinks inside `presets.gen`.
- The device check and the git timeout.
- Concurrent `write`s.
- Real splice ranges: `layout` stands for the bytes outside owned spans.
