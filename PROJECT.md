# Project Context

> The stable, high-level context of the product: what it is, who it is for,
> the subdomains of its business by class, its core entities, its boundaries and its words.
> Read it first so any change fits the product, not just the task.

## One-liner

The Droneey Constitution: the engineering rules every Droneey repository is built by,
kept in books that a project declares,
and held by the project's own tools through the settings the books give.

## Context and users

- **The owner** writes and amends the rules, and decides every change.
- **The owner's repositories** declare in `constitution.yaml` the books,
  slices and chapters each unit follows, describe themselves in `PROJECT.md`,
  and run their own checks.
- **Agents** in those repositories work by the rules and change the code the rules govern.

## Subdomains

- **Book** (core domain; `packages/book-standard`) — the standard book:
  its rules in chapters and slices, and the vocabulary, markers, parameters and presets they use.
  [The book format](docs/reference/book.md) gives its form.
- **Model** (core domain; `packages/model`) — the format of the books and the declarations,
  what their records mean and the laws they keep:
  a book read with the books it requires and checked,
  a unit's declaration checked against its books, and the files each unit's presets set.
  The programs of this repository conform to it.
- **Presets** (supporting; `apps/cli`) — the `constitution` command line: `presets write`,
  which writes each unit's generated folder and the books' leaves in the project's own files,
  and `presets check`, which proves they hold what a write would write.
  [Presets](docs/reference/presets.md) describes both.
- **Site** (supporting; `apps/docs`, its builder and its releases in `packages/@docs/`) —
  the documentation and the book, rendered from the repository.
- **Delivery** (supporting; being redesigned) — bringing the rules to an agent.
  Release `v0.95.0` did it with a distribution each project pins through mise
  and a Claude Code plugin of hooks, skills and a reviewer, read from that tag;
  delivery for the books is designed next, and nothing new is released until it is.
- **Tooling** (generic) — this repository's own:
  the brand and the design system in `packages/brand` and `packages/@design/`,
  the Stryker test runner in `packages/stryker-bun`,
  and the book of its setup in `packages/book-stryker-bun`.

## Core entities and relationships

- **Book** — requires other books and slices of them; holds chapters in five layers,
  and each chapter holds slices.
- **Rule** — lies in one slice of one chapter of one book, binds at `must` or `should`,
  and may tighten one rule it sees.
- **Concept** — defined once in a vocabulary, named in bold by rules,
  and found in a project by its markers.
- **Preset entry** — lies in the chapter of the tool that reads it, keyed by the rule it holds.
- **Unit** — a folder holding a `constitution.yaml`, whose declaration lists its books,
  slices and chapters, and holds the units below it.
- **Override** — a unit's lowering of one rule or one book's chapter, to `should` or `off`,
  with a reason.
- **Decision** — an entry of `DECISIONS.md`: why the Constitution is what it is.

## Boundaries — what it does not do

- It runs no check of a project.
  Running the checks is the project's, in its CI and its git hooks;
  the Constitution gives the tools' settings and proves them current with `presets check`.
- It installs no tool and formats no file: `presets write` writes only the leaves the books set,
  and the project's own tools, run by its `presets-written` hook, order and format them.

## Critical scenarios

- `constitution presets write` writes every unit's generated folder and owned leaves,
  keeps every other byte of the project's files, and a second run changes nothing.
- `constitution presets check` exits 0 exactly when a write would change nothing,
  and names each difference otherwise.
- A failing finding in any unit's declaration stops the whole write before anything is written.
- A rule turned `off` takes out the settings it wrote that still hold their written value,
  and turned back on puts them back.

## Glossary

- **Unit** — a folder holding a `constitution.yaml`; the project's root is always one.
- **Declaration** — a unit's `constitution.yaml`: its books, chapters, excluded paths,
  hooks and overrides.
- **Generated folder** — a unit's `.droneey/constitution/presets.gen/`,
  which `presets write` holds whole, one folder for each tool.
- **Root file** — a tool's configuration file in the project's own tree,
  outside the generated folder.
- **Owned leaf** — a key or a list item of a root file that the books set,
  the import line among them; `presets write` writes it and `presets check` compares it.
- **Import line** — the owned leaf of a root file that brings in the tool's generated file,
  such as Biome's `extends`.
- **Shadowed key** — a project's key in a root file
  that overrides a leaf of the generated file it imports.
- **Tail** — a key of a root file that the books no longer explain.
- **Dev distribution** — this repository's own install:
  the program linked from `apps/cli` where a release would unpack it,
  and the books installed as workspace packages.
- **Release** — a tagged version of the Constitution.

The words of the book itself, such as book, slice, chapter level, marker and preset entry,
are its own: [Terms](docs/reference/terms.md).

## Non-functional notes

- The command line is synchronous, and a write is whole: each file is renamed into place,
  so a crash leaves it old or new.
- The repository is public: no private project is named in a committed file.
