import type { Brand } from '#/kernel/types';

type PageAddress = Brand<string, 'PageAddress'>;

const SEPARATOR = '/';

// Why: the longest page address is under a hundred characters; a longer text is refused before
// it is split.
const MAX_LENGTH = 256;

const MARKDOWN_EXTENSION = '.md';

const OVERVIEW_NAME = 'index';

const convertToCanonical = (text: string): string =>
  text
    .split(SEPARATOR)
    .filter((segment) => segment !== '')
    .join(SEPARATOR);

const checkIsPageAddress = (candidate: unknown): candidate is PageAddress =>
  typeof candidate === 'string' &&
  candidate.length <= MAX_LENGTH &&
  convertToCanonical(candidate) === candidate;

const parse = (text: string): PageAddress | undefined => {
  if (text.length > MAX_LENGTH) {
    return;
  }

  const address = convertToCanonical(text);

  return checkIsPageAddress(address) ? address : undefined;
};

const parseMarkdown = (text: string): PageAddress | undefined => {
  const address = text.endsWith(MARKDOWN_EXTENSION)
    ? text.slice(0, -MARKDOWN_EXTENSION.length)
    : text;

  return parse(address === OVERVIEW_NAME ? '' : address);
};

const splitSegments = (address: PageAddress): string[] =>
  address === '' ? [] : address.split(SEPARATOR);

const PageAddress = {
  checkIsPageAddress,
  parse,
  parseMarkdown,
  splitSegments,
} as const;

export { PageAddress };
