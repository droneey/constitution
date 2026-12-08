@PROJECT.md
The rules: the Constitution, as `constitution.yaml` names it.

## Dev container

The repository's code runs only in its dev container, `.devcontainer/devcontainer.json`, never on the machine: `bun`, `mise`, and `git commit` and `git push`, whose hooks run its tools. Files are read and edited from the machine, and every command runs in the container through its engine, from the repository's root:

```bash
docker exec -u dev -w /workspaces/droneey-constitution "$(docker ps -q --filter label=devcontainer.local_folder="$PWD")" bash -lc '<command>'
```

When no container runs, the owner opens the folder in it; an agent never starts one or runs the command on the machine instead.
