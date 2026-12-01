import { requireDefined } from './defined.utils';

// Why: a rendered pattern is read by other tools' engines, some between slashes, so `/` and `-` are escaped beside
// the syntax characters every engine reads.
const escapeRegex = (text: string): string =>
  text.replaceAll(/[\\^$.*+?()[\]{}|/-]/g, String.raw`\$&`);

const requireGroup = (match: RegExpMatchArray, group: string): string =>
  requireDefined(
    // Stryker disable next-line OptionalChaining: a match of a pattern holds every group it always sets
    match.groups?.[group],
    // Stryker disable next-line StringLiteral: the message only a person reads
    `The pattern sets no group ${group}`,
  );

export { escapeRegex, requireGroup };
