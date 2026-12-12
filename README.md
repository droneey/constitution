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
Its rules live in books, each rule in the chapter of the technology or subject it is about
and in the slice of what it governs.
A project declares in `constitution.yaml` the books, slices and chapters each of its units follows,
and the `constitution` command line writes into the project's own tool settings what those books
give, then checks that they still hold it.

- **One standard for every repository.**
  A rule is written once, in the chapter whose loss would void it,
  and binds every unit that declares that chapter.
- **Held by tools where a tool can hold them.**
  Each setting a book gives a tool is keyed by the rule it holds,
  so the project's own check fails on a breach, and an override takes the setting out with the rule.
- **The project keeps its files.**
  The books' settings go into a generated folder the project's files import,
  or into the keys the books own in a project's file, beside the project's own keys,
  comments and order.
- **Books build on books.**
  A company or a project writes a book of its own on top of the standard one,
  adding chapters and tightening rules, never loosening them.

The quick start installs the Claude Code plugin of release `v0.95.0`,
which brings the rules to an agent;
[its subdomain](PROJECT.md#subdomains) says where that delivery stands.

## <img src="packages/brand/.droneey/brand/diamond.svg" width="18" height="18" alt=""> Quick start

> Install the plugin, pin a release, ratify a project.

You need Claude Code and [mise](https://mise.jdx.dev).

1. Install the plugin, once per machine:

   ```bash
   claude plugin marketplace add https://github.com/droneey/constitution.git#v0.95.0
   claude plugin install constitution@droneey
   ```

2. Pin a release in the project's `mise.toml`,
   add `/.droneey` to its `.gitignore` and run `mise install`.
   Each release ships one distribution for each platform,
   which holds the rules and that platform's `constitution` executable:
   it lands in `.droneey/constitution/`, and the executable on `PATH`, which the hooks run:

   ```toml
   [tools."github:droneey/constitution"]
   version = "<version>"
   strip_components = 0
   bin_path = "bin"

   [tools."github:droneey/constitution".platforms]
   linux-x64 = { asset_pattern = "constitution-linux-x64.tar.gz" }
   linux-arm64 = { asset_pattern = "constitution-linux-arm64.tar.gz" }
   macos-x64 = { asset_pattern = "constitution-macos-x64.tar.gz" }
   macos-arm64 = { asset_pattern = "constitution-macos-arm64.tar.gz" }

   [hooks]
   postinstall = [
     "mkdir -p .droneey",
     "ln -sfn \"$(mise where github:droneey/constitution)\" .droneey/constitution",
   ]
   ```

   `constitution doctor` then says whether the plugin, the executable on `PATH`,
   the link and the git hooks are in place, and what to do about each that is not.

3. In a Claude Code session in the project,
   run [`/constitution:ratify`](docs/reference/skills.md#constitutionratify).
   It proposes the blocks from what the repository holds, asks you about the product,
   and writes `constitution.yaml`, `PROJECT.md` and `DECISIONS.md` once you agree.

4. Start a new session.
   The agent now works by the rules, and `/constitution:review` reviews a change against them.

## <img src="packages/brand/.droneey/brand/diamond.svg" width="18" height="18" alt=""> Documentation

### Start

- [How it works](docs/how-it-works.md) — the book, a project's declaration and the presets

### Guides

- [Declare the books](docs/guides/declare-the-books.md) — the books,
  slices and chapters each unit follows
- [Wire the tools](docs/guides/wire-the-tools.md) — write the presets into the project's settings,
  beside its own
- [Override a rule](docs/guides/override-a-rule.md) — lower a rule or a chapter, with a reason
- [Write a book](docs/guides/write-a-book.md) — chapters and rules of your own, beside book-standard
- [Run the check in CI](docs/guides/check-in-ci.md) — the project's check,
  with the presets proven current
- [Upgrade](docs/guides/upgrade.md) — move to a new release of the plugin

### Reference

- [Declaration](docs/reference/declaration.md) — every key of a unit's `constitution.yaml`
- [Book](docs/reference/book.md) — the folders, records and fields of a book
- [Presets](docs/reference/presets.md) — a tool's settings in a book and in a project,
  and the command line that writes them
- [Terms](docs/reference/terms.md) — every concept the book defines
- [Glossary](PROJECT.md#glossary) — the words of the product itself
- [Templates](docs/reference/templates.md) — the files ratify starts a project from,
  in release `v0.95.0`
- [Skills](docs/reference/skills.md) — what the plugin's `/constitution:ratify`,
  `override` and `review` do
- [The plugin](docs/reference/plugin.md) — skills, the reviewer and the hooks of release `v0.95.0`

### Explanation

- [Where a rule goes](packages/book-standard/core/_authoring/rules/rule-placed-in-the-slice-of-what-it-governs.md)
  — its layer, its chapter and its slice, by the authoring rules
- [Decisions](DECISIONS.md) — every choice between real alternatives, with what was rejected

### The book

- [Core](packages/book-standard/core) — what holds for any program
- [Capabilities](packages/book-standard/capabilities) — what a project takes on by choice,
  whatever its technology
- [Platforms](packages/book-standard/platforms) — what a program runs on
- [Languages](packages/book-standard/languages) — what its files are written in
- [Implementations](packages/book-standard/implementations) — the libraries,
  tools and services it installs, runs or reaches

## <img src="packages/brand/.droneey/brand/diamond.svg" width="18" height="18" alt=""> Contributing

How the Constitution itself is changed,
checked and released is in [CONTRIBUTING.md](CONTRIBUTING.md).

## <img src="packages/brand/.droneey/brand/diamond.svg" width="18" height="18" alt=""> License

[PolyForm Internal Use 1.0.0](LICENSE.md): use it inside your own organisation, commercially or not;
do not distribute, sublicense or sell it; keep the author's notice.
Copyright Dmytro Kurovskyi.
