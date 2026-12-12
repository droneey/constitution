---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: worktree
with:
  - version-control
tightens: null
---

Every **worktree** of a **repository** opened in a **dev container**
and the **repository** link to each other by relative paths, never by absolute ones.

## Why

Git links a worktree to its repository by absolute paths by default,
the paths of the machine that made it.
The container mounts the repository at another path, where those paths do not exist,
so every git command in the worktree fails inside the container,
and agents working in parallel worktrees cannot run the checks or commit.
Relative links need git 2.48 or later both on the machine and in the container,
and the extension they set in the repository's configuration stops older git,
and libgit2 before 1.9.4, from opening the repository at all.

## Examples

```text title="Avoid"
$ git worktree add .worktrees/refunds feature/140-partial-refunds
$ cat .worktrees/refunds/.git
gitdir: /Users/ana/shop/.git/worktrees/refunds
```

```text title="Prefer"
$ git config worktree.useRelativePaths true
$ git worktree add .worktrees/refunds feature/140-partial-refunds
$ cat .worktrees/refunds/.git
gitdir: ../../.git/worktrees/refunds
```
