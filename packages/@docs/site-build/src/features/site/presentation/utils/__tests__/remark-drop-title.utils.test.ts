import { describe, expect, it } from 'bun:test';

import { remarkDropTitle } from '../remark-drop-title.utils';
import { parseTree } from './mdast.fixtures';

describe('remarkDropTitle', () => {
  it.each([
    {
      condition: 'the quote says more than its summary',
      expected: '> More.\n\nBody.',
      markdown: '# Title\n\n> Summary.\n>\n> More.\n\nBody.',
    },
    {
      condition: 'the quote is only the summary',
      expected: 'Body.',
      markdown: '# Title\n\n> Summary.\n\nBody.',
    },
    {
      condition: 'no quote follows the title',
      expected: 'Body.\n\n> Later.',
      markdown: '# Title\n\nBody.\n\n> Later.',
    },
    {
      condition: 'the file holds its title alone',
      expected: '',
      markdown: '# Title',
    },
    {
      condition: 'the file opens with a second-level heading',
      expected: '## Section\n\n> Quote.',
      markdown: '## Section\n\n> Quote.',
    },
    {
      condition: 'the file opens with a paragraph',
      expected: 'Intro.\n\n# Title',
      markdown: 'Intro.\n\n# Title',
    },
    {
      condition: 'the file is empty',
      expected: '',
      markdown: '',
    },
  ])('should drop the title and summary when $condition', ({ expected, markdown }) => {
    // Arrange
    const tree = parseTree(markdown);

    // Act
    remarkDropTitle()(tree);

    // Assert
    expect(tree).toStrictEqual(parseTree(expected));
  });
});
