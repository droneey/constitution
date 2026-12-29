import { describe, expect, it } from 'bun:test';

import { captureFailure } from '#/__tests__/failure.fixtures';

import { createBookTermFixture } from '../../../__tests__/site.fixtures';
import type { ResolveRepositoryLinkUseCase } from '../../../application/use-cases/queries';
import { SourceFailure } from '../../../domain/source/errors';
import { AbsolutePath } from '../../../domain/source/value-objects';
import { createFindLinkedTerm } from '../find-linked-term';

const from = AbsolutePath.create('/repository/docs/reference/book.md');

const unit = createBookTermFixture();

const addresses = new Map([
  [
    '../book/_code/vocabulary.yaml#unit',
    unit.address,
  ],
  [
    'vocabulary.yaml#unit',
    unit.address,
  ],
  [
    '../book/_code/vocabulary.yaml#units',
    '/docs/core:code#units',
  ],
  [
    '../book/_code/vocabulary.yaml',
    'https://github.com/droneey/constitution/blob/main/book/_code/vocabulary.yaml',
  ],
  [
    '../acme/vocabulary.yaml#unit',
    'https://github.com/droneey/constitution/blob/main/acme/vocabulary.yaml#unit',
  ],
  [
    'book.md#unit',
    unit.address,
  ],
  [
    'my-vocabulary.yaml#unit',
    unit.address,
  ],
]);

const resolveRepositoryLink: ResolveRepositoryLinkUseCase = (_from, url) => addresses.get(url);

const findLinkedTerm = createFindLinkedTerm({
  resolveRepositoryLink,
  terms: [
    createBookTermFixture({
      address: '/docs/core#code',
      preferred: 'code',
    }),
    unit,
  ],
});

describe('createFindLinkedTerm', () => {
  it.each([
    {
      condition: "names it in another folder's vocabulary",
      url: '../book/_code/vocabulary.yaml#unit',
    },
    {
      condition: 'names it in the vocabulary beside the file',
      url: 'vocabulary.yaml#unit',
    },
  ])('should find the term when the link $condition', ({ url }) => {
    // Act
    const term = findLinkedTerm(from, url);

    // Assert
    expect(term).toBe(unit);
  });

  it.each([
    {
      condition: 'names no term of the vocabulary',
      url: '../book/_code/vocabulary.yaml',
    },
    {
      condition: 'leads to a file that is no vocabulary',
      url: 'book.md#unit',
    },
    {
      condition: "leads to a file whose name only ends as a vocabulary's",
      url: 'my-vocabulary.yaml#unit',
    },
    {
      condition: 'names a term of a book the site does not render',
      url: '../acme/vocabulary.yaml#unit',
    },
    {
      condition: 'leads outside the repository',
      url: 'https://example.com/vocabulary.yaml#unit',
    },
  ])('should find no term when the link $condition', ({ url }) => {
    // Act
    const term = findLinkedTerm(from, url);

    // Assert
    expect(term).toBeUndefined();
  });

  it('should fail, naming the file and the link, when the vocabulary holds no such term', () => {
    // Arrange
    const url = '../book/_code/vocabulary.yaml#units';

    // Act
    const failure = captureFailure(() => findLinkedTerm(from, url));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.TermUnresolved,
      details: {
        from,
        url,
      },
    });
  });
});
