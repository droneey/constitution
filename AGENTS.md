@PROJECT.md
The rules: the Constitution, as `constitution.yaml` names it.

## Dev container

The repository's code runs only in its dev container, `.devcontainer/devcontainer.json`, never on the machine: `bun`, `mise`, and `git commit` and `git push`, whose hooks run its tools. Files are read and edited from the machine, and every command runs in the container through its engine, in the folder it is run from, the repository's root, a worktree, or a folder of either:

```bash
root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
docker exec -u dev -w "/workspaces/droneey-constitution${PWD#"$root"}" "$(docker ps -q --filter label=devcontainer.local_folder="$root")" bash -lc '<command>'
```

When no container runs, the owner opens the folder in it; an agent never starts one or runs the command on the machine instead.

## Worktrees

A worktree lies in `.claude/worktrees/`, inside the folder the container mounts, and links to the repository by relative paths, so the container's git reads it as the machine's does. The repository's `worktree.useRelativePaths` is `true`; a worktree made before it is relinked with `git worktree repair --relative-paths`.
