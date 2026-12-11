@PROJECT.md
The rules: the Constitution, as `constitution.yaml` names it.

## Dev container

The repository's code, its tools and its hooks run only in its dev container, never on the machine it runs on: files are read and edited from the machine, and every command runs in the container through its engine, in the folder it is run from, the repository's root, a worktree or a folder of either:

````bash
root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
docker exec -u dev -w "/workspaces/$(basename "$root")${PWD#"$root"}" "$(docker ps -q --filter label=devcontainer.local_folder="$root")" bash -lc '<command>'
````

When no container runs, the owner opens the folder in it; an agent never starts one or runs the command on the machine instead.

## Worktrees

A worktree lies in `.claude/worktrees/`, inside the folder the container mounts.
