const HELP = `Generate the brand of the unit in the working folder: read its brand.yaml, and write its accent
scale and README images into .droneey/brand/.

Examples:
  brand generate
  brand generate --help

Usage: brand generate

Writes:
  .droneey/brand/brand.tokens.json   the accent's scale, color.brand, as design tokens
  .droneey/brand/banner-light.svg    the README's banner, for each of GitHub's themes
  .droneey/brand/banner-dark.svg
  .droneey/brand/badges/<name>.svg   one per badge brand.yaml declares; any other goes
  .droneey/brand/diamond.svg         the heading mark

Options:
  -h, --help  display help for command
`;

const formatUsageFailure = (argument: string | undefined): string =>
  `${argument === undefined ? 'brand: name a command' : `brand: unknown command or option ${JSON.stringify(argument)}`}
→ run \`brand generate\`, or \`brand --help\` for how\n`;

const formatUnreadableFailure = (path: string): string =>
  `✗ brand: ${path} cannot be read as YAML
→ write a brand.yaml in the working folder, the unit that owns the brand\n`;

const formatMalformedFailure = (paths: readonly string[]): string =>
  `✗ brand: brand.yaml holds no brand at ${paths.join(', ')}
→ give it version 1, a wordmark, a tagline, an accent {from, to} or neutral, a motif and badges {name: {label, value}}\n`;

const formatDefect = (error: unknown): string =>
  `✗ brand: a defect stopped the run: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`;

export { formatDefect, formatMalformedFailure, formatUnreadableFailure, formatUsageFailure, HELP };
