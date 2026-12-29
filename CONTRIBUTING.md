# Contributing

> How a change to the Constitution is made, checked and released.

A change goes by
[the fleet's contribution conventions](https://github.com/droneey/.github/blob/main/CONTRIBUTING.md):
the issue, the branch, the commit and the merge.
A vulnerability is reported as [the security policy](SECURITY.md) says.

## Set up

The repository is worked on
[in its dev container](packages/book-standard/implementations/@dev-container/_workflow/rules/repository-code-runs-only-in-its-dev-container.md),
`.devcontainer/devcontainer.json`: open the folder in an editor that runs dev containers, such as
Zed with "Open in Container".
The container installs every unit's tools, the packages,
the dev distribution and the git hooks when it is created,
and every command below runs in its terminal, `git commit` and `git push` among them,
as their hooks run the repository's tools.
On the machine, `mise untrust` the folder, so that no shell there runs its tools.

The sign-ins are each person's own, so each is made once in a new container,
in a volume that outlasts a rebuild:

```bash
gh auth login && gh auth setup-git   # a fine-grained token for this repository alone: Contents and Pull requests, read and write
git config --global url.'https://github.com/'.insteadOf 'git@github.com:'   # the container holds no SSH key, so git goes by the token
git config --global user.name '<name>' && git config --global user.email '<email>'
```

An agent runs on the machine and runs each command in the container through `docker exec`,
as [`AGENTS.md`](AGENTS.md) says.

Each unit pins the tools its own chapters run in its own `mise.toml` and `mise.lock`,
and the root's pins only the root's;
the container's `MISE_MONOREPO` makes `mise install` install them all,
and `mise trust --all` trusts the units' files.
A unit's command runs with its own tools under `mise exec`, as its `presets-written` hook,
its git hook and CI run it.
`mise install` sets up the dev distribution: it links the working tree's program, `apps/cli`,
as `.droneey/constitution/vendor/program`, where a release would unpack it.
Each unit's books are the workspace packages bun installs in its own `node_modules`,
and its `constitution.yaml` names them by that path.
The program runs from its sources:

```bash
bun .droneey/constitution/vendor/program/src/main.ts presets write
```

The root's `check:presets` compiles `apps/cli` to machine code, into `apps/cli/dist/constitution`,
and runs that, so an edit reaches it and its `presets check` is proven compiled.

## Check

`bun run check` at the root runs the root's tools and `check:presets`,
which proves every unit's presets hold what a write would write.
Each unit runs its own `mise exec -- bun run check` in its folder,
its specs and its mutation run included; CI runs the root's and every unit's on each pull request.

## Change a rule

1. Edit the rule's file in [`packages/book-standard`](packages/book-standard),
   placed and written by the rules of its
   [authoring slice](packages/book-standard/core/_authoring/rules), in
   [the book format](docs/reference/book.md).
2. Write the presets again with the command under [Set up](#set-up), commit what it writes,
   and run the check.
3. Write an entry in [`DECISIONS.md`](DECISIONS.md) for
   [a choice that needs one](packages/book-standard/core/_code/rules/choice-between-alternatives-recorded.md).

## Change a document

[A fact has one home](packages/book-standard/core/_code/rules/fact-has-one-source.md),
and every other document links to it.
Where a reader needs the text in place, a paragraph holds only an include link,
`[Overrides](docs/reference/declaration.md#overrides "include")`: GitHub shows a link to the home,
and the site puts the linked file or section in its place.
An include link to a term by its id,
`[Slice](packages/book-standard/core/_authoring/vocabulary.yaml#slice "include")`,
puts the term's definition there. rumdl proves every link and every heading's anchor,
save a path through an `@` folder, which it passes over,
and the site's build proves the id of every term of the standard book a page of the site links.

A document never defines a term of the book nor states what a rule demands:
a few words of context do neither.
The product's pages, `README.md`, `PROJECT.md` and `docs/`, hold for any book:
only [Book format](docs/reference/book.md#terms) takes definitions from the standard one.
Another page includes or links that page, and links into the standard book only as an example,
or to list what it holds, as the README and [Vocabulary](docs/reference/vocabulary.md) do.

A page of `docs/` is of one of [Diátaxis](https://diataxis.fr)'s kinds, a guide,
a reference or an explanation, and the README's Documentation section is the site's sidebar.

## Release

Nothing new is released until delivery
for the books is designed ([Delivery](PROJECT.md#subdomains)).
A merged branch's prefix sets the next version, and the release commit writes every version,
so none is edited by hand.
