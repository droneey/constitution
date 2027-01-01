import type { Blockquote, Heading, RootContent, Text } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString as mdastTextOf } from 'mdast-util-to-string';

import { TITLE_HEADING_DEPTH } from './markdown.constants';

const readHeadingText = (heading: Heading): string =>
  mdastTextOf(heading, {
    includeHtml: false,
  }).trim();

const checkIsHeading = (node: RootContent, depth: number): node is Heading =>
  // Stryker disable next-line ConditionalExpression: only a heading has a depth, so checking its type only narrows it
  node.type === 'heading' && node.depth === depth;

const readTitle = (markdown: string): string | undefined => {
  const title = fromMarkdown(markdown).children.find((node) =>
    checkIsHeading(node, TITLE_HEADING_DEPTH),
  );

  return title === undefined ? undefined : readHeadingText(title);
};

interface Lead {
  readonly summary: Blockquote | undefined;
}

// Why: a page opens with its title and may sum itself up in the quote under it;
// any other quote is the page's own text.
const findLead = ([title, summary]: readonly RootContent[]): Lead | undefined =>
  title !== undefined && checkIsHeading(title, TITLE_HEADING_DEPTH)
    ? {
        summary: summary?.type === 'blockquote' ? summary : undefined,
      }
    : undefined;

const readSummary = (markdown: string): string => {
  const summary = findLead(fromMarkdown(markdown).children)?.summary?.children[0];

  // Why: a page with no quote has no summary, which reads as an empty line;
  // a line break of the source is a space, as Markdown reads it.
  return mdastTextOf(summary).replaceAll('\n', ' ');
};

const createTextNode = (words: string): Text => ({
  // Stryker disable next-line StringLiteral: mdast-util-to-hast renders a node that holds a value as text whatever its type, so the page is the same
  type: 'text',
  value: words,
});

export { checkIsHeading, createTextNode, findLead, readHeadingText, readSummary, readTitle };
