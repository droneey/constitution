# Brand generator

`@droneey/design-brand`: the program that turns a unit's `brand.yaml` into its accent scale and its README images. A unit declares its brand once; `brand generate`, run in that unit, writes the rest into its `.droneey/brand/`, which the unit commits.

```bash
brand generate
```

```yaml
version: 1

wordmark:
  - Constitution
tagline: The rules every repository is built by
accent:
  from: 85
  to: 65
motif: |
  <path d="M24 72v-28M40 72v-28M56 72v-28M72 72v-28M12 88h72"/>
badges:
  license:
    label: license
    value: PolyForm Internal Use
```

| Field | Meaning |
|---|---|
| `wordmark` | The name, split where a reader must see a seam; the parts are set 6px apart |
| `tagline` | The line under the name |
| `accent` | Two hues on the OKLCH wheel, in degrees: the scale takes `from`, the images' gradient runs from `from` to `to`; `neutral` draws the same lightness at no chroma, greys |
| `motif` | SVG shapes in a 96×96 box, drawn on the right of the banner; `url(#motif)` paints with the accent's gradient |
| `badges` | One `badges/<name>.svg` each, its name in kebab case and its text printable ASCII; a `null` label draws the value alone |

| File | Holds |
|---|---|
| `brand.tokens.json` | `color.brand`, the accent's scale in the W3C Design Tokens format 2025.10: the eleven steps of `@droneey/design-tokens`' default scale, each at its lightness and chroma, the hue of `from`, and its sRGB `hex` mapped by CSS Color 4's method |
| `banner-light.svg`, `banner-dark.svg` | The README's banner for each of GitHub's themes, 840×224 |
| `badges/<name>.svg` | A badge, 24px high and as wide as its text; a badge the brand no longer declares is removed |
| `diamond.svg` | The 20px mark before each heading |

A platform reads the scale and nothing else: `@droneey/design-browser`'s `ThemeProvider` and `@droneey/design-cli`'s `createTheme` each take it as `accent`. Badges and the mark carry the light accent, which reads on both of GitHub's themes, so one file serves both. The images are drawn by [Takumi](https://takumi.kane.tw): the text becomes outlines, so an SVG needs no font where it is shown and holds no style, script or outside reference; its title and description keep the text for a screen reader. The text is set in [Geist](https://github.com/vercel/geist-font), whose three weights ship in `assets/fonts/geist/` under the SIL Open Font License beside them.

The program exits 0 when it wrote the brand, 1 when `brand.yaml` is missing, no YAML or no brand, naming each field of the wrong shape, 2 for a usage error and 70 for a defect. It prints nothing on success.

The specs prove the generated scale against the tokens package: it holds exactly the steps of the default scale, and every pair of `contrast.pairs.json` keeps its contrast in both modes with the generated scale in place of the default.
