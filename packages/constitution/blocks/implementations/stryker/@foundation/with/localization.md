# Localization

> Governs the mutants of the messages files Stryker mutates.

## General

### messages-file-left-out-by-mutate → every-mutant-killed · MUST

Every messages file is left out of the run by a `!` pattern of `mutate`.

#### Why

A messages file holds only text a person reads and the templates that fill it with no branch, so no caller relies on any of its mutants, and one pattern leaves the whole file out where a mark on each line would double its length.

#### Examples

```json title="Avoid"
{
  "mutate": ["src/**/*.ts"]
}
```

```json title="Prefer"
{
  "mutate": ["src/**/*.ts", "!src/**/*.messages.*"]
}
```
