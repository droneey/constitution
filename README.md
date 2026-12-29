<!--
  Why: the brand's banner switches with the reader's theme
  and its badges sit centred, which Markdown cannot write.
-->
<!-- rumdl-disable-file MD033 -->

<p align="center">
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="packages/brand/.droneey/brand/banner-dark.svg"
    >
    <img
      src="packages/brand/.droneey/brand/banner-light.svg"
      alt="Droneey Constitution — The rules every repository is built by"
      width="100%"
    >
  </picture>
</p>

<p align="center">
  <img
    src="packages/brand/.droneey/brand/badges/claude-code.svg"
    alt="Made for Claude Code"
  >&ensp;<a href="LICENSE.md"><img
    src="packages/brand/.droneey/brand/badges/license.svg"
    alt="License: PolyForm Internal Use"
  ></a>
</p>

The Constitution is one set of engineering rules: how code is named, layered, tested, secured,
reviewed and released.
Its rules live in books, whose [chapters and slices](docs/how-it-works.md#the-book) a project takes
or leaves.
A project declares in `constitution.yaml` the books, slices and chapters each of its units follows,
and the `constitution` command line writes into the project's own tool settings what those books
give, then checks that they still hold it.

- **One standard for every repository.**
  Every project draws on the same books,
  each of its units by the chapters it holds and the slices it follows.
- **Held by tools where a tool can hold them.**
  The books give the project's own tools their settings,
  so the project's own check fails on a breach.
- **The project keeps its files.**
  The books' settings go into a generated folder the project's files import,
  or into the keys the books own in a project's file, beside the project's own.
- **Books build on books.**
  A company or a project [writes a book of its own](docs/guides/write-a-book.md) on top of the
  standard one.

Start with the [quick start](docs/quick-start.md).
How the rules reach an agent is being redesigned for the books ([Delivery](PROJECT.md#subdomains));
[the documents of release `v0.95.0`](https://github.com/droneey/constitution/tree/v0.95.0/docs)
describe the Claude Code plugin that did it before.

## <img src="packages/brand/.droneey/brand/diamond.svg" width="18" height="18" alt=""> Documentation

### Start

- [Quick start](docs/quick-start.md) — pin a release, declare what the project follows,
  and write the rules into its tools
- [How it works](docs/how-it-works.md) — the book, a project's declaration and the presets

### Guides

- [Declare the books](docs/guides/declare-the-books.md) — the books,
  slices and chapters each unit follows
- [Wire the tools](docs/guides/wire-the-tools.md) — write the presets into the project's settings,
  beside its own
- [Run the check in CI](docs/guides/check-in-ci.md) — the project's check,
  with the presets proven current
- [Override a rule](docs/guides/override-a-rule.md) — lower a rule or a chapter, with a reason
- [Write a book](docs/guides/write-a-book.md) — chapters and rules of your own,
  beside the standard book

### Reference

- [Declaration](docs/reference/declaration.md) — every key of a unit's `constitution.yaml`
- [Command line](docs/reference/command-line.md) — the commands of `constitution`,
  their options and exit codes
- [Presets](docs/reference/presets.md) — a tool's settings in a book and in a project
- [Book format](docs/reference/book.md) — the terms, folders, records and fields of a book
- [Glossary](PROJECT.md#glossary) — the words of the product itself

### Standard book

- [Core](packages/book-standard/core) — what holds for any program
- [Capabilities](packages/book-standard/capabilities) — what a project takes on by choice,
  whatever its technology
- [Platforms](packages/book-standard/platforms) — what a program runs on
- [Languages](packages/book-standard/languages) — what its files are written in
- [Implementations](packages/book-standard/implementations) — the libraries,
  tools and services it installs, runs or reaches
- [Vocabulary](docs/reference/vocabulary.md) — the dictionary of the book's terms

### Project

- [Contributing](CONTRIBUTING.md) — how a change to the Constitution is made, checked and released
- [Decision log](DECISIONS.md) — every choice between real alternatives, with what was rejected

## <img src="packages/brand/.droneey/brand/diamond.svg" width="18" height="18" alt=""> License

[PolyForm Internal Use 1.0.0](LICENSE.md): use it inside your own organisation, commercially or not;
do not distribute, sublicense or sell it; keep the author's notice.
Copyright Dmytro Kurovskyi.
