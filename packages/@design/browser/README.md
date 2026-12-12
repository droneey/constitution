# Design for the browser

`@droneey/design-browser`: the design system of every droneey site,
drawn from `@droneey/design-tokens`.

| Entry | Offers |
|---|---|
| `@droneey/design-browser` | with no framework, the `AccentScale` an app reads its accent with, the `MalformedAccentError` it throws, `createAccentStylesheet`, which writes a scale as a stylesheet, and the gap and inset a script lays a diagram out with, as numbers of pixels: `spaceGapLg` and `spaceInsetLg` |
| `@droneey/design-browser/styles.css` | the theme as CSS variables and the base styles, the focus ring among them, with no framework |
| `@droneey/design-browser/tailwind/styles.css` | Tailwind's theme over those variables, and the utilities `text-gradient-accent` and `focusable` |
| `@droneey/design-browser/react-dom` | the `ThemeProvider`, which takes an `AccentScale`, `Icon` by `IconName`, `Popover` with its trigger, marked `data-popover-open` while it is open, and its panel, placed by `PopoverAlign`, `PopoverCollision`, `PopoverPositionMethod` and `PopoverWidth`, and `useGlide` over `GlideLists` |
| `@droneey/design-browser/react-dom/styles.css` | the look of those components |

An entry is `./<entry>` for its code and `./<entry>/styles.css` for its stylesheet,
and the package's own are `.` and `./styles.css`.
Each points at a surface, a file that only re-exports or imports:
`src/index.ts` and `src/index.css` for the package,
`src/react-dom/index.ts` and `src/react-dom/index.css` for `./react-dom`,
which offer the components in `src/react-dom/components/`,
the provider in `src/react-dom/providers/` and the hook in `src/react-dom/hooks/`,
and `src/integrations/tailwind/` for Tailwind, the one framework that loads a file of the package.
The package's own entry reaches no framework, so an app without React imports it.
Every stylesheet entry opens with the same `@layer` order,
so whichever loads first puts the pressed feedback's `droneey-overrides` after Tailwind's utilities.

Every entry points at the build in `dist/`, which `bun run build` writes: `bun run generate`,
then tsdown, which compiles each module of `src/` to the same path in `dist/` beside its
declarations, runs the React Compiler over every component and hook, and copies every stylesheet as
it is.
The workspace's install builds every package before any app, and `bun run dev`, `tsdown --watch`,
rebuilds on each change, so an app sees a change to `src/` only once it is built.

The page follows the reader's system until the class `light` or `dark` on `<html>` picks a mode.
Whatever chooses the mode — a toggle, a library — sets that class.

An app reads its own accent, the `brand.tokens.json` it writes
as `@droneey/design-tokens` describes, once with `AccentScale.create`,
which throws a `MalformedAccentError`, code `malformed-accent`,
whose `paths` name each token of the value it was passed that holds no scale or no colour in OKLCH.
It hands the scale to `ThemeProvider` as `accent`,
which writes each step as the custom property the default's roles read,
so every role of the accent follows it.

`bun run generate`, `terrazzo build`, which `bun run build` runs first, builds the tokens' resolver,
`@droneey/design-tokens/tokens/design.resolver.json`,
with this package's own Terrazzo plugins in `scripts/terrazzo/`, and writes three files.
`src/theme/theme.gen.css` declares every token once on `:root`, under `color-scheme: light dark`:
a colour that differs by mode as `light-dark(<light>, <dark>)`,
so the mode follows the class `light` or `dark` on `<html>` and, with neither, the reader's system;
lengths in `rem`, so sizes follow the reader's default font size; a transition,
such as `motion.enter.base`, as `--motion-enter-base` beside a variable for each part,
such as `--motion-enter-base--duration`; and, under `prefers-reduced-motion: reduce`,
every duration at 0.
Only colours differ by mode: a weight or a stroke is the same in both.
`src/integrations/tailwind/tailwind.gen.css` is Tailwind's theme,
which binds Tailwind's names to those variables and holds no value of its own;
the entry imports it beside `tailwind.css`, which holds the two utilities.
`src/theme/constants/tokens.gen.ts` holds the few tokens a prop or a script reads
as a number of pixels: the popover's distance from its trigger,
and the gap and inset a diagram is laid out with, which the package's entry re-exports by name,
so a constant added to the generator is published only once the entry names it.
A style of text, a typography token such as `font.body.sm`, is the variable `--font-body-sm`,
a `font` shorthand of its parts' variables, beside `--font-body-sm--letter-spacing`,
its letter spacing in `em` of its own size, which the shorthand lacks;
a stylesheet applies them together
as `font: var(--font-body-sm); letter-spacing: var(--font-body-sm--letter-spacing)`,
and in Tailwind the class `text-body-sm` sets the same parts, beside `font-body`,
the family of its kind.
A family, such as `font.family.sans`, names in the tokens its family alone, `Geist`;
its variable lists first the face a variable font registers, `Geist Variable`, then the family,
then the system families a browser shows while the font loads or without it,
and a family the generator holds no system families for fails the build, naming it.
Tailwind's theme names only the tokens that refer to another, never a primitive:
it has no `text-sm`, `leading-sm`, `font-sans`, `tracking-normal` or `rounded-lg`,
and an app that renders a vendor's classes of those names binds them in its own adapter of
that vendor.
These files are ignored by git, not committed,
and a package that imports this one generates nothing: it imports the build, which carries them.
