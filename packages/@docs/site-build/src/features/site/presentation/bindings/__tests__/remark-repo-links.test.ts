import { describe, expect, it } from 'bun:test';

import { VFile } from 'vfile';

import type { ResolveRepositoryLinkUseCase } from '../../../application/use-cases/queries';
import { parseTree } from '../../utils/__tests__/mdast.fixtures';
import { remarkRepoLinks } from '../remark-repo-links';

const addresses = new Map([
  [
    '../../LICENSE.md',
    'https://github.com/droneey/constitution/blob/main/LICENSE.md',
  ],
  [
    '../reference/plugin.md#install',
    '/docs/reference/plugin#install',
  ],
]);

const resolveRepositoryLink: ResolveRepositoryLinkUseCase = (_from, url) => addresses.get(url);

describe('remarkRepoLinks', () => {
  it('should lead the links the repository resolves to their addresses when the file has a path', () => {
    // Arrange
    const tree = parseTree(
      '[Plugin](../reference/plugin.md#install), [Licence](../../LICENSE.md) and [Site](https://example.com)',
    );

    // Act
    remarkRepoLinks({
      resolveRepositoryLink,
    })(
      tree,
      new VFile({
        path: '/repository/docs/guides/upgrade.md',
      }),
    );

    // Assert
    expect(tree).toStrictEqual(
      parseTree(
        '[Plugin](/docs/reference/plugin#install), [Licence](https://github.com/droneey/constitution/blob/main/LICENSE.md) and [Site](https://example.com)',
      ),
    );
  });

  it('should leave the links when the file has no path', () => {
    // Arrange
    const tree = parseTree('[Plugin](../reference/plugin.md#install)');

    // Act
    remarkRepoLinks({
      resolveRepositoryLink,
    })(tree, new VFile());

    // Assert
    expect(tree).toStrictEqual(parseTree('[Plugin](../reference/plugin.md#install)'));
  });
});
