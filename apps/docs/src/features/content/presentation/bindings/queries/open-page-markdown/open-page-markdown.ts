import type { FindPageMarkdown } from '../../../../application/use-cases';
import { PageAddress } from '../../../../domain/page/value-objects';

interface OpenPageMarkdownInput {
  // Why: the router types its splat as optional, and no splat is the overview's address.
  readonly address: string | undefined;
  readonly findPageMarkdown: FindPageMarkdown;
  // Why: the router's answer, handed by the route, so this unit decides when it is given without
  // depending on the router.
  readonly notFound: () => unknown;
  readonly signal: AbortSignal;
}

/** @throws the route's not-found answer when no page has the Markdown address */
export const openPageMarkdown = async ({
  address,
  findPageMarkdown,
  notFound,
  signal,
}: OpenPageMarkdownInput): Promise<string> => {
  const pageAddress = PageAddress.parseMarkdown(address ?? '');
  const markdown =
    pageAddress === undefined ? undefined : await findPageMarkdown(pageAddress, signal);

  if (markdown === undefined) {
    throw notFound();
  }

  return markdown;
};
