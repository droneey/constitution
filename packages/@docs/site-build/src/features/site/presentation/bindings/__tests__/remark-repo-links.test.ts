import { describe, expect, it } from 'bun:test';

import { VFile } from 'vfile';

import { createBookTermFixture } from '../../../__tests__/site.fixtures';
import type { ResolveRepositoryLinkUseCase } from '../../../application/use-cases/queries';
import { parseTree } from '../../utils/__tests__/mdast.fixtures';
import type { FindLinkedTerm } from '../find-linked-term';
import { remarkRepoLinks } from '../remark-repo-links';

const addresses = new Map([
  [
    '../../LICENSE.md',
    'https://github.com/droneey/constitution/blob/main/LICENSE.md',
  ],
  [
    '../reference/presets.md#write',
    '/docs/reference/presets#write',
  ],
]);

const resolveRepositoryLink: ResolveRepositoryLinkUseCase = (_from, url) => addresses.get(url);

const findLinkedTerm: FindLinkedTerm = (_from, url) =>
  url === '../book/vocabulary.yaml#unit' ? createBookTermFixture() : undefined;

describe('remarkRepoLinks', () => {
  it('should lead the links the repository resolves to their addresses when the file has a path', () => {
    // Arrange
    const tree = parseTree(
      '[Presets](../reference/presets.md#write), [Licence](../../LICENSE.md), [Unit](../book/vocabulary.yaml#unit), [Term][unit] and [Site](https://example.com)\n\n[unit]: ../book/vocabulary.yaml#unit',
    );

    // Act
    remarkRepoLinks({
      findLinkedTerm,
      resolveRepositoryLink,
    })(
      tree,
      new VFile({
        path: '/repository/docs/guides/write-a-book.md',
      }),
    );

    // Assert
    expect(tree).toStrictEqual(
      parseTree(
        '[Presets](/docs/reference/presets#write), [Licence](https://github.com/droneey/constitution/blob/main/LICENSE.md), [Unit](/docs/core:code#unit), [Term][unit] and [Site](https://example.com)\n\n[unit]: /docs/core:code#unit',
      ),
    );
  });

  it('should leave the links when the file has no path', () => {
    // Arrange
    const tree = parseTree('[Presets](../reference/presets.md#write)');

    // Act
    remarkRepoLinks({
      findLinkedTerm,
      resolveRepositoryLink,
    })(tree, new VFile());

    // Assert
    expect(tree).toStrictEqual(parseTree('[Presets](../reference/presets.md#write)'));
  });
});
