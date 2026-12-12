# Design tokens

The tokens every Droneey interface is drawn with,
in the [W3C Design Tokens format](https://www.designtokens.org/tr/drafts/format/) 2025.10,
the resolver of their modes, and the proofs over them.
The package holds data only: no code, no dependency.

| File | Holds |
|---|---|
| `tokens/primitive/color.tokens.json` | every colour scale but the accent's, written by hand in OKLCH with an sRGB `hex`, and the overlays laid over a surface at a share of opacity |
| `tokens/primitive/brand.tokens.json` | `color.brand`, the accent's scale: eleven steps from 50 to 950, violet-fuchsia by default |
| `tokens/primitive/size.tokens.json` | one length scale, `size.dimension`, by pixels: the 4-pixel grid, and 1 and 2 under it for lines; and the widths of a line that are no length, `stroke.width`, such as an icon's stroke in its 24-unit box |
| `tokens/primitive/font.tokens.json` | a scale for each property of text: its size, leading, family, weight and tracking |
| `tokens/primitive/motion.tokens.json` | the durations and easings |
| `tokens/primitive/scale.tokens.json` | the factors an element is scaled by, each a share of its size in percent |
| `tokens/primitive/shadow.tokens.json` | the drops a shadow is cast with |
| `tokens/primitive/layer.tokens.json` | the stacking orders, as a z-index |
| `tokens/semantic/size.tokens.json` | the sizes of a control, an icon and a box within a line of text |
| `tokens/semantic/space.tokens.json` | the spaces: inset, from a container's edge to what it holds, gap, between siblings, the focus ring's offset and a popup's distance from its control |
| `tokens/semantic/radius.tokens.json` | the radii of a control, a surface and a box within a line of text |
| `tokens/semantic/stroke.tokens.json` | the strokes: a border's, the focus ring's and the icons' |
| `tokens/semantic/font.tokens.json` | the styles of text, one typography composite each, named by their kind: `font.body`, `font.label`, `font.heading`, `font.code`, `font.inline` |
| `tokens/semantic/motion.tokens.json` | the transitions by the kind of change they play: `motion.enter`, `motion.exit`, `motion.move`, `motion.feedback` |
| `tokens/semantic/scale.tokens.json` | the scales a surface enters from and a pressed control shrinks to |
| `tokens/semantic/shadow.tokens.json` | the shadows that lift a surface off the page |
| `tokens/semantic/layer.tokens.json` | the stacking order: a surface below its siblings, an overlay over the page, and the top over every overlay |
| `tokens/common/size.tokens.json` | the constants of the application's shell: the header's height, the narrowest and widest a popup opens, and the widths of the column and the page |
| `tokens/theme/light.tokens.json`, `tokens/theme/dark.tokens.json` | the same colour roles naming other steps in each mode, the focus ring's colour among them; a mode holds nothing but colours |
| `tokens/contrast.pairs.json` | the pairs of a foreground role and the background it sits on, each with the least contrast it keeps in every mode |
| `tokens/design.resolver.json` | the resolver of the 2025.10 Resolver module: a set for each token tier, `primitive`, `semantic` and `common`, which every mode takes, and the `theme` modifier whose contexts are the two mode files |

A token's folder is its tier.
A primitive token holds a raw value; a semantic or a common token, and every role of a mode,
names a purpose and refers only to primitives, a composite in each of its fields.

A tool that reads resolvers takes `design.resolver.json`; one that does not,
such as Figma's import or Tokens Studio's sets, takes the files of the mode it shows.
Each platform builds its own theme with [Terrazzo](https://terrazzo.app) from
`@droneey/design-tokens/tokens/design.resolver.json`, with plugins of its own; this package names no
tool that reads it.

The specs in `__tests__` prove the default theme:
every pair of `contrast.pairs.json` reaches its contrast in both modes,
the focus ring and the borders against the surfaces they are drawn on among them,
every space and size a role reads is a whole multiple of 4 pixels, save the focus ring's offset,
which goes with its line, and the line each leading gives its step of the type scale is whole even
pixels.
They prove the modes too: the resolver's default names one of the `theme` modifier's contexts,
every context declares the same tokens, each a colour, and each names one token of the shared sets.
They prove the tiers by path: every token file lies in the folder of its tier,
a primitive refers to no token, a token of `semantic/`,
`common/` or `theme/` refers to primitives alone, `theme/` holds only colours,
each token is defined in one file, the mode files counting as one,
and `primitive/brand.tokens.json` holds exactly the eleven steps of `color.brand`.
They read the files themselves: the shared sets merged with one context, `$type` inherited,
and each `{…}` reference followed to its value.

## The accent

An app changes one thing: the accent's scale, `color.brand`, eleven steps from 50 to 950.
It writes its own scale in a `brand.tokens.json`, the same paths as the default's,
`tokens/primitive/brand.tokens.json`, which it replaces file for file,
and hands it to its platform's `ThemeProvider`.
The roles of the accent — `color.fill.accent`, `color.fill.accent-muted`, `color.text.accent`,
`color.text.accent-strong`, `color.border.accent`, the focus ring and the selection —
read the same steps of whichever scale is there; an app's own scale is calibrated by its author,
and nothing checks it.
