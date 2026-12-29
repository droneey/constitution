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

   [hooks]
   postinstall = [
     "mkdir -p .droneey/constitution",
     "ln -sfn \"$(mise where github:droneey/constitution)\" .droneey/constitution/vendor",
   ]
   ```

2. Add `**/.droneey/constitution/vendor` to the root's `.gitignore`, and install the release:

   ```bash
   mise trust && mise install
   ```

   It puts the `constitution` command on `PATH`,
   and the program and the standard book in `.droneey/constitution/vendor/`.

   A [unit](reference/declaration.md#units) below the root finds books in its own folder alone,
   so one that lists the standard book pins the release in a `mise.toml` of its own
   and is installed by the same command in its folder.

3. Write `constitution.yaml` at the project's root.
   This one takes the standard book's rules on code for a project in TypeScript checked by Biome:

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

4. Write the books' settings into the project's tools, and commit what it writes:

   ```bash
   constitution presets write
   ```

   [Wire the tools](guides/wire-the-tools.md) goes on from there.

To move to another release, change `version`, run `mise install` and write the presets again.
