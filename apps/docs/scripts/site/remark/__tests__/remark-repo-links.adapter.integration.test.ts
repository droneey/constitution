import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { VFile } from 'vfile';

import { enterRepository } from '../../repository/__tests__/repository.fixtures';
import { remarkRepoLinks } from '../remark-repo-links.adapter';
import { parseTree } from './mdast.fixtures';

const repository = {
  leave: (): void => undefined,
  root: '',
};

beforeEach(() => {
  ({ leave: repository.leave, root: repository.root } = enterRepository({}));
});

afterEach(() => {
  repository.leave();
});

describe('remarkRepoLinks', () => {
  it('should lead the links between files to the site when the file has a path', () => {
    // Arrange
    const tree = parseTree(
      '[Plugin](../reference/plugin.md#install), [Licence](../../LICENSE.md) and [Site](https://example.com)',
    );

    // Act
    remarkRepoLinks({
      baseUrl: '/docs',
    })(
      tree,
      new VFile({
        path: join(repository.root, 'docs/guides/upgrade.md'),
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
      baseUrl: '/docs',
    })(tree, new VFile());

    // Assert
    expect(tree).toStrictEqual(parseTree('[Plugin](../reference/plugin.md#install)'));
  });
});
