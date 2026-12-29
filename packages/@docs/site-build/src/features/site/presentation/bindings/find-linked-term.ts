import type { ResolveRepositoryLinkUseCase } from '../../application/use-cases/queries';
import type { BookTerm } from '../../domain/page/types';
import { SourceError, SourceFailure } from '../../domain/source/errors';
import type { AbsolutePath } from '../../domain/source/value-objects';

const TERM_LINK = /(^|\/)vocabulary\.yaml#./;

interface LinkedTermsInput {
  readonly resolveRepositoryLink: ResolveRepositoryLinkUseCase;
  readonly terms: readonly BookTerm[];
}

type FindLinkedTerm = (from: AbsolutePath, url: string) => BookTerm | undefined;

// Why: rumdl proves that the vocabulary's file exists, never that it holds the term.
/** @throws {SourceError} when a link names a term the standard book does not define */
const createFindLinkedTerm = ({
  resolveRepositoryLink,
  terms,
}: LinkedTermsInput): FindLinkedTerm => {
  const termsByAddress = new Map(
    terms.map((term) => [
      term.address,
      term,
    ]),
  );

  return (from, url) => {
    const address = TERM_LINK.test(url) ? resolveRepositoryLink(from, url) : undefined;

    // Why: a file the site does not render, another book's vocabulary among them,
    // resolves to its address on GitHub, never to a path of the site.
    if (address?.startsWith('/') !== true) {
      return;
    }

    const term = termsByAddress.get(address);

    if (term === undefined) {
      throw new SourceError({
        code: SourceFailure.TermUnresolved,
        details: {
          from,
          url,
        },
      });
    }

    return term;
  };
};

export type { FindLinkedTerm };
export { createFindLinkedTerm };
