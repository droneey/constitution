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
  [Book format](docs/reference/book.md) gives its form.
- **Model** (core domain; `packages/model`) — the format of the books and the declarations,
  what their records mean and the laws they keep:
  a book read with the books it requires and checked,
  a unit's declaration checked against its books, and the files each unit's presets set.
  The programs of this repository conform to it.
- **Presets** (supporting; `apps/cli`) — the `constitution` command line: `constitution init`,
  which starts a project; `constitution write`,
  which writes each unit's generated folder and the books' leaves in the project's own files,
  and `constitution check`, which proves they hold what a write would write
  and checks the project's own books by the model's laws.
  [Command line](docs/reference/command-line.md) describes them.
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

- **[Book](docs/reference/book.md#book)** — requires other books and slices of them;
  holds core and, in its four other layers, chapters; core and each chapter hold slices.
- **[Rule](docs/reference/book.md#rule)** — lies in one slice of one chapter, or of core,
  has one level, and may tighten one rule it sees.
- **Concept** — lies in a vocabulary of core, a chapter or a slice;
  rules name it by a term and markers find it.
- **[Preset entry](docs/reference/book.md#preset-entry)** — lies in a preset of a chapter or of core
  and holds one rule, or its tool's own wiring.
- **[Unit](#glossary)** — has one declaration, which lists its books, slices and chapters,
  and holds the units below it.
- **[Override](docs/reference/book.md#override)** — lies in a declaration
  and lowers one rule or one book's chapter there.
- **Decision** — an entry of [the decision log](DECISIONS.md).

## Boundaries — what it does not do

- It runs none of a project's own checks.
  Running them is the project's, in its CI and its git hooks;
  the Constitution gives the tools' settings and proves them current with `constitution check`.
- It installs no tool and formats no file:
  `constitution write` writes only the leaves the books set, and the project's own tools,
  run by its `presets-written` hook, order and format them.

## Critical scenarios

- `constitution write` writes every unit's generated folder and owned leaves,
  keeps the project's own keys and lines, save
  [some comments of a list it writes again](docs/reference/presets.md#in-a-projects-own-files),
  and writes no file on a second run.
- `constitution check` exits 0 when it finds no difference
  and no fault in a declaration or a book of the project,
  and names each otherwise.
- A failing finding in any unit's declaration stops the whole write before anything is written.
- A rule turned `off` takes out the settings it wrote that still hold their written value,
  and turned back on puts them back.

## Glossary

- **Unit** — a folder holding a `constitution.yaml`; the project's root is always one.
- **Declaration** — a unit's `constitution.yaml`, whose keys
  [Declaration](docs/reference/declaration.md) gives.
- **Generated folder** — a unit's `.droneey/constitution/presets.gen/`,
  which `constitution write` holds whole, one folder for each tool.
- **Root file** — a tool's configuration file in the project's own tree,
  outside the generated folder.
- **Owned leaf** — a key or a list item of a root file that the books set,
  the import line among them; `constitution write` writes it and `constitution check` compares it.
- **Import line** — the owned leaf of a root file that brings in the tool's generated file,
  such as Biome's `extends`.
- **Shadowed key** — a project's key in a root file
  that overrides a leaf of the generated file it imports.
- **Tail** — a key of a root file that the books no longer explain.
- **Own book** — a book whose source lies in the project, not one installed into it.
- **Shipped book** — a book released with the program, which finds it beside itself.
- **Release** — a tagged version of the Constitution.

The terms of a book's form, such as slice, marker and preset entry,
are in [Book format](docs/reference/book.md#terms).

## Non-functional notes

- The command line is synchronous, and a write is whole: each file is renamed into place,
  so a crash leaves it old or new.
- The repository is public: no private project is named in a committed file.
