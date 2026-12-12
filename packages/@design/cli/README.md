# Design for the command line

`@droneey/design-cli`: the design system of every droneey command line,
drawn from `@droneey/design-tokens`.

| Entry | Offers | Loads |
|---|---|---|
| `@droneey/design-cli` | `chooseOutput`, `createTheme` and the `Theme` they give; the tokens a line is drawn with, `Tone`, `Glyph` and `Space`; `AccentScale` for an app's own accent; and the `format*` functions, which draw content as plain or painted text | neither Ink nor React |
| `@droneey/design-cli/ink` | `ThemeProvider`, `useTheme` and the Ink components: `Heading`, `Step`, `TaskList`, `Spinner`, `ProgressBar`, `Note`, `FailureBlock`, `Table`, `KeyValueList`, and the prompts `Confirm`, `Select` and `TextInput` with `ConfirmWords` | Ink and React, which the caller installs as peers |

Every entry points at the build in `dist/`, which `bun run build` writes: `bun run generate`,
then tsdown, which compiles each module of `src/` to the same path in `dist/` beside its
declarations and runs the React Compiler over every component and hook.
The workspace's install builds every package before any app, and `bun run dev`, `tsdown --watch`,
rebuilds on each change, so a program sees a change to `src/` only once it is built.

A program that only prints lines, such as a report, a log or output beside `--json`,
needs `.` alone.
It chooses an output for each stream it writes,
since standard output may be a pipe while standard error is a terminal, draws a theme from it,
and writes what the `format*` functions return, each with its own line end.
With no colour, in a pipe or under `NO_COLOR`,
`theme.paint` and `theme.strong` return their text unchanged, so the words are the same everywhere:

```ts
import { chooseOutput, createTheme, Tone } from '@droneey/design-cli';

const output = chooseOutput({ env: process.env, flags: {}, isTerminal: process.stdout.isTTY === true });
const theme = createTheme({ output });

for (const difference of differences) {
  process.stdout.write(`${theme.paint(Tone.Warning, `differs ${difference.kind}`)} ${difference.path}\n`);
}
```

A program that writes Ink itself renders its own tree,
on standard error unless the tree is the run's result,
inside a `ThemeProvider` given the output chosen for that stream.
It mounts a prompt only while standard input is a terminal and the output is not plain,
and renders with `exitOnCtrlC: false` so that a prompt's `onInterrupt` gets Ctrl-C.
Each component draws the same content as its `format*` twin,
so the program prints that twin wherever it shows no live view.

An app reads its own accent, the `brand.tokens.json` it writes
as `@droneey/design-tokens` describes,
once with `AccentScale.create` and hands the scale to `createTheme` or `ThemeProvider` as `accent`:
the theme takes each step of that scale in place of the default's, by its sRGB `hex`,
and draws it at the output's colour level; a step without a `hex` keeps the default's,
and `AccentScale.create` throws a `MalformedAccentError` whose `paths` name every place in the file
that holds no scale or no colour.

`bun run generate`, `terrazzo build`, which `bun run build` runs first,
has Terrazzo read `@droneey/design-tokens`'s resolver with this package's `terrazzo.config.ts`
and writes both modes' default themes into one module, `src/theme/constants/theme.gen.ts`:
the accent roles as steps of the accent's scale, the scale and the opaque roles in hex,
the durations in milliseconds and the spacings in pixels.
It is ignored by git, not committed, and a package that imports this one generates nothing:
it imports the build, which carries it.
The plugin that writes the terminal's module, which Terrazzo lacks, lives in `scripts/terrazzo/`.
