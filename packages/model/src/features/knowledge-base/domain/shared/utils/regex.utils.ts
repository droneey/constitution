// Why: a rendered pattern is read by other tools' engines, some between slashes, so `/` and `-` are escaped beside
// the syntax characters every engine reads.
const escapeRegex = (text: string): string =>
  text.replaceAll(/[\\^$.*+?()[\]{}|/-]/g, String.raw`\$&`);

export { escapeRegex };
