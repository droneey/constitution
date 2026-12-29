import { describe, expect, it } from 'bun:test';

import { VFile } from 'vfile';

import { remarkRelease } from '../remark-release.utils';
import { parseTree } from './mdast.fixtures';

describe('remarkRelease', () => {
  it.each([
    {
      condition: 'a block of code leaves the placeholder twice',
      expected: '```toml\nversion = "1.2.3" # 1.2.3\n```',
      markdown: '```toml\nversion = "<version>" # <version>\n```',
    },
    {
      condition: 'inline code leaves the placeholder',
      expected: 'It reads `pins 1.2.3`.',
      markdown: 'It reads `pins <version>`.',
    },
  ])('should name the release where $condition', ({ expected, markdown }) => {
    // Arrange
    const tree = parseTree(markdown);

    // Act
    remarkRelease({
      version: '1.2.3',
    })(tree, new VFile());

    // Assert
    expect(tree).toStrictEqual(parseTree(expected));
  });

  it('should leave the placeholder in prose, which names no release to pin', () => {
    // Arrange
    const tree = parseTree('Pin the release, as in <version>.');

    // Act
    remarkRelease({
      version: '1.2.3',
    })(tree, new VFile());

    // Assert
    expect(tree).toStrictEqual(parseTree('Pin the release, as in <version>.'));
  });
});
