import { describe, expect, it } from 'bun:test';

import { toString as plainText } from 'mdast-util-to-string';
import { VFile } from 'vfile';

import { remarkDropHtml } from '../remark-drop-html.utils';
import { parseTree } from './mdast.fixtures';

describe('remarkDropHtml', () => {
  it.each([
    {
      condition: 'the README opens with a banner and badges',
      expected: 'The Constitution.',
      markdown:
        '<p align="center">\n  <img src=".brand/banner.svg" alt="Constitution">\n</p>\n\n<p align="center">\n  <img src=".brand/badge.svg" alt="badge">\n</p>\n\nThe Constitution.',
    },
    {
      condition: 'a mark leads a heading',
      expected: '## Quick start',
      markdown: '## <img src=".brand/diamond.svg" alt=""> Quick start',
    },
    {
      condition: 'a mark ends a heading',
      expected: '## Quick start',
      markdown: '## Quick start <img src=".brand/diamond.svg" alt="">',
    },
    {
      condition: 'a heading holds only its mark',
      expected: '##',
      markdown: '## <img src=".brand/diamond.svg" alt="">',
    },
  ])(
    'should drop the HTML and the space it leaves at the edges of a heading when $condition',
    ({ expected, markdown }) => {
      // Arrange
      const tree = parseTree(markdown);

      // Act
      remarkDropHtml()(tree, new VFile());

      // Assert
      expect(tree).toStrictEqual(parseTree(expected));
    },
  );

  it('should leave the edges of a heading when they are not text', () => {
    // Arrange
    const tree = parseTree('## `  code  ` and `  more  `');

    // Act
    remarkDropHtml()(tree, new VFile());

    // Assert
    expect(tree).toStrictEqual(parseTree('## `  code  ` and `  more  `'));
  });

  it('should drop the HTML inside a list when the README nests it', () => {
    // Arrange
    const tree = parseTree('- One <br> two');

    // Act
    remarkDropHtml()(tree, new VFile());

    // Assert
    expect(plainText(tree)).toBe('One  two');
  });
});
