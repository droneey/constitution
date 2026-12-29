# How it works

> A book holds the rules, a project declares the parts it follows,
> and the command line writes them into the settings of the project's own tools.

## The book

A rule lives in a book, in a slice of a chapter or of core, the layer every project holds.

[Chapter](reference/book.md#chapter "include")

[Slice](reference/book.md#slice "include")

[The tree](reference/book.md#the-tree "include")

Beside its rules, a chapter holds what they share:

- its [vocabulary](reference/book.md#vocabularyyaml), the terms the rules use;
- its [markers](reference/book.md#markersyaml),
  which bring each concept's rules to the files the concept occurs in;
- its [presets](reference/presets.md#in-a-book), the settings that make a tool hold a rule.

A book builds on others through its [`requires`](reference/book.md#bookyaml).

## What a project holds

```mermaid
flowchart LR
  declaration["constitution.yaml<br/>books, chapters, exclude, hooks, overrides"] --> write["constitution presets write"]
  books["the declared books"] --> write
  write --> generated[".droneey/constitution/presets.gen/<br/>the tools' settings"]
  write --> roots["the project's own files<br/>an import line, owned leaves"]
  generated --> tools(["the project's tools and its check"])
  roots --> tools
```

- **`constitution.yaml`**, at the root and in each unit below it, says what the unit follows
  ([Declaration](reference/declaration.md)).
- **The books** come with the installed release, from the project's package manager,
  or from the unit itself
  ([Books](reference/declaration.md#books)).
- **The settings the presets give** lie in a generated folder and in the project's own files,
  beside its keys
  ([Presets](reference/presets.md#in-a-project)).

The tools then hold the rules in the check [the project runs](guides/check-in-ci.md),
and review holds the rest.

## How the rules reach an agent

[Delivery](../PROJECT.md#subdomains) is being redesigned for the books.
[The documents of release `v0.95.0`](https://github.com/droneey/constitution/tree/v0.95.0/docs)
describe the plugin that did it before.
