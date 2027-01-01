# Quick start

> Pin a release, declare what the project follows, and write the rules into its tools.

You need a git repository and [mise](https://mise.jdx.dev),
[activated in your shell](https://mise.jdx.dev/getting-started.html).

1. Pin the release in the project's `mise.toml`:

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
   ```

2. Install the release:

   ```bash
   mise trust && mise install
   ```

   It puts the `constitution` command on `PATH`,
   and the standard book beside the program, where the command finds it for every unit.

3. Start the Constitution in the project:

   ```bash
   constitution init
   ```

   It writes the project's first `constitution.yaml`,
   which follows the standard book's rules on code for any program.

4. List the project's chapters in it.
   These are for a project in TypeScript checked by Biome:

   ```yaml
   books:
     - book-standard:code
   chapters:
     - typescript
     - biome
   exclude: []
   overrides: []
   ```

   [Declare the books](guides/declare-the-books.md) says what else to list.

5. Write the books' settings into the project's tools, and commit what it writes:

   ```bash
   constitution write
   ```

   [Wire the tools](guides/wire-the-tools.md) goes on from there.

To move to another release, change `version`, run `mise install` and `constitution write` again.
