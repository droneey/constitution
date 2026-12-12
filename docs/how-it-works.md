# How it works

> A book holds the rules, a project declares the parts it follows,
> and the command line writes them into the settings of the project's own tools.

## The book

A rule lives in a book, in the chapter of the thing it is about,
and in the slice of what it governs.
A chapter is a technology or a subject a project may hold, from core, which every program holds,
to a named tool; a slice is a part of a book a project takes or leaves, as book-standard's
[rule on slices](../packages/book-standard/core/_authoring/rules/rule-placed-in-the-slice-of-what-it-governs.md)
splits them.

[The tree](reference/book.md#the-tree "include")

Beside its rules, a chapter holds the records they share:

- its **vocabulary**, the concepts its rules name in bold, each defined
  once ([Terms](reference/terms.md));
- its **markers**, which find each concept in a project's paths, text and events,
  and so bring the concept's rules there;
- its **presets**, the settings that make a tool hold a rule, each keyed by the rule it holds.

A book builds on others through `requires`, and adds to their chapters and tightens their rules,
never loosening one.
[The book format](reference/book.md) gives every file and field.

## What a project holds

```mermaid
flowchart LR
  declaration["constitution.yaml<br/>books, chapters, exclude, overrides"] --> write["constitution presets write"]
  books["the declared books"] --> write
  write --> generated[".droneey/constitution/presets.gen/<br/>the tools' settings"]
  write --> roots["the project's own files<br/>an import line, owned leaves"]
  generated --> tools(["the project's tools and its check"])
  roots --> tools
```

- **`constitution.yaml`**, at the root and in each unit below it,
  declares the books and slices the unit follows, every chapter it holds,
  the paths it leaves out and the rules or chapters it lowers.
  [Every key](reference/declaration.md).
- **The books** are installed where the project's package manager puts them, and named by that path,
  or kept in the unit's own `.droneey/constitution/books/`.
- **The presets** the books give are written by `constitution presets write`:
  whole into `.droneey/constitution/presets.gen/`,
  and as owned leaves into the project's own root files, beside the project's keys.
  `constitution presets check` proves they still hold what a write would write.
  [Presets](reference/presets.md).

The tools then hold the rules in the project's own check, which the project runs,
in its CI and its git hooks, never the Constitution
([what it does not do](../PROJECT.md#boundaries--what-it-does-not-do)).
Review holds the rest.

## A session

This is how the plugin of release `v0.95.0` brings the rules to an agent;
[its subdomain](../PROJECT.md#subdomains) says where that delivery stands.

1. **At the start**, a hook gives the agent [the digest](reference/plugin.md#the-digest):
   the release, core's passport, what the rule gate asks,
   the map of the active blocks and the warnings about `constitution.yaml`.
2. **Before an edit or a command**,
   [the rule gate](reference/plugin.md#the-rule-gate) refuses it until the agent has read, whole,
   the rules that govern it and those of the files it read or changed.
   It writes them to files the agent reads: each governing chapter's vocabulary,
   then each rule's statement at the level that binds there, `MUST` before `SHOULD`,
   without its Why or its examples.
   What the agent has read is remembered, so only a new or a changed rule is asked for again.
   The tree a command or an MCP call is bracketed by is that of the call's working folder.
3. **After each tool call**, a hook records the files the agent read or changed,
   and names the blocks that govern a file it reads or edits, with their `MUST` rules,
   once per block.
   It runs no check.
4. **At the hand-back**, the stop hook holds the agent until the project's check,
   `constitution run check`, has passed on the tree with its changes, and then,
   where blocks govern the files it changed, until one `constitution:reviewer`,
   started fresh with none of the session's context, has reviewed them.
   The reviewer is given the diff, the overrides and the rules that govern the files with their Why,
   as `constitution rules --for <files> --why` prints them;
   [`/constitution:review`](reference/skills.md#constitutionreview) runs both steps
   and routes the findings.
   A sub-agent's stop waits for the check alone,
   and its files become a review the session's agent owes.
5. **At the end**, a hook removes the session's folders from the projects;
   [the rest of what the hooks keep](reference/plugin.md#what-the-hooks-keep) stays for a resume.

A failed `constitution run check` names each rule its output shows broken,
as `slug · LEVEL — statement`; `--why` adds each one's Why.
[The plugin](reference/plugin.md#hooks) describes each hook,
and [Skills](reference/skills.md) each skill.
