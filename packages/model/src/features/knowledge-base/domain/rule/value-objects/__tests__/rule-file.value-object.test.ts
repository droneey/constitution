import { describe, expect, it } from 'bun:test';

import { FindingCode } from '../../../finding/value-objects';
import type { Draw } from '../../../shared/utils/__tests__/draws.fixtures';
import { findCounterexamples, propertySeed } from '../../../shared/utils/__tests__/draws.fixtures';
import { cutRuleFile, RuleSection } from '../rule-file.value-object';

const FRONT = '---\nlevel: must\n---\n';

describe('cutRuleFile', () => {
  it('should cut a rule file into its front matter, statement, Why and Examples', () => {
    // Arrange
    const text = `${FRONT}\nKeep it.\n\n## Why\n\nIt is kept.\n\n## Examples\n\n\`\`\`text title="Prefer"\nkept\n\`\`\`\n`;

    // Act
    const parts = cutRuleFile(text);

    // Assert
    expect(parts).toStrictEqual({
      examples: '```text title="Prefer"\nkept\n```',
      frontMatter: 'level: must',
      problems: [],
      statement: 'Keep it.',
      why: 'It is kept.',
    });
  });

  it.each<{
    readonly condition: string;
    readonly text: string;
  }>([
    {
      condition: 'when it has none',
      text: 'Keep it.\n',
    },
    {
      condition: 'when it does not open the file',
      text: `Keep it.\n${FRONT}`,
    },
  ])('should find a file with no front matter, and cut nothing of it, $condition', ({ text }) => {
    // Act
    const parts = cutRuleFile(text);

    // Assert
    expect(parts).toStrictEqual({
      examples: '',
      frontMatter: undefined,
      problems: [
        {
          code: FindingCode.NoFrontMatter,
          detail: [],
        },
      ],
      statement: '',
      why: '',
    });
  });

  it('should find no blank line after the front matter, and both sections missing, the body its statement', () => {
    // Act
    const parts = cutRuleFile(`${FRONT}Keep it.\n\nAnd more.\n`);

    // Assert
    expect(parts).toStrictEqual({
      examples: '',
      frontMatter: 'level: must',
      problems: [
        {
          code: FindingCode.NoBlankLine,
          detail: [],
        },
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Why,
          ],
        },
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Examples,
          ],
        },
      ],
      statement: 'Keep it.\n\nAnd more.',
      why: '',
    });
  });

  it('should find a missing Examples, the Why running to the end', () => {
    // Act
    const parts = cutRuleFile(`${FRONT}\nKeep it.\n\n## Why\n\nIt is kept.\n`);

    // Assert
    expect(parts).toStrictEqual({
      examples: '',
      frontMatter: 'level: must',
      problems: [
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Examples,
          ],
        },
      ],
      statement: 'Keep it.',
      why: 'It is kept.',
    });
  });

  it('should find a missing Why, the statement ending at the Examples, and Examples with no fenced block', () => {
    // Act
    const parts = cutRuleFile(`${FRONT}\nKeep it.\n\n## Examples\n\nkept\n`);

    // Assert
    expect(parts).toStrictEqual({
      examples: 'kept',
      frontMatter: 'level: must',
      problems: [
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Why,
          ],
        },
        {
          code: FindingCode.EmptySection,
          detail: [
            RuleSection.Examples,
          ],
        },
      ],
      statement: 'Keep it.',
      why: '',
    });
  });

  it('should take a heading only as a line of its own, and a fence only at a line start', () => {
    // Arrange
    const text = `${FRONT}\nKeep it, as the ## Why\n## Why not\n\n## Why\n\nIt is kept, as the ## Examples\n## Examples here\n\n## Examples\n\nkept, not \`\`\`\n`;

    // Act
    const parts = cutRuleFile(text);

    // Assert
    expect(parts).toStrictEqual({
      examples: 'kept, not ```',
      frontMatter: 'level: must',
      problems: [
        {
          code: FindingCode.EmptySection,
          detail: [
            RuleSection.Examples,
          ],
        },
      ],
      statement: 'Keep it, as the ## Why\n## Why not',
      why: 'It is kept, as the ## Examples\n## Examples here',
    });
  });

  it('should take headings and fences with blanks around them, and keep the blank lines within a section', () => {
    // Arrange
    const text = `${FRONT}\nKeep it.\n\nAnd more.\n\n## Why \t\n\nIt is kept.  \n\n## Examples\t\n\n  \`\`\`text\n  kept\n  \`\`\`\n`;

    // Act
    const parts = cutRuleFile(text);

    // Assert
    expect(parts).toStrictEqual({
      examples: '  ```text\n  kept\n  ```',
      frontMatter: 'level: must',
      problems: [],
      statement: 'Keep it.\n\nAnd more.',
      why: 'It is kept.',
    });
  });

  it('should take no Examples heading above the Why for the Examples', () => {
    // Act
    const parts = cutRuleFile(`${FRONT}\nKeep it.\n\n## Examples\n\n## Why\n\nIt is kept.\n`);

    // Assert
    expect(parts).toStrictEqual({
      examples: '',
      frontMatter: 'level: must',
      problems: [
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Examples,
          ],
        },
      ],
      statement: 'Keep it.\n\n## Examples',
      why: 'It is kept.',
    });
  });

  it('should find an empty Why', () => {
    // Act
    const parts = cutRuleFile(
      `${FRONT}\nKeep it.\n\n## Why\n\n## Examples\n\n~~~text\nkept\n~~~\n`,
    );

    // Assert
    expect(parts.problems).toStrictEqual([
      {
        code: FindingCode.EmptySection,
        detail: [
          RuleSection.Why,
        ],
      },
    ]);
  });
});

const drawRuleFileText = (draw: Draw): string =>
  Array.from(
    {
      length: draw.below(8),
    },
    () =>
      draw.pick([
        '---',
        '\n',
        '## Why',
        '## Examples',
        '```text title="Prefer"',
        '```',
        'level: must',
        draw.text('ab #-`', 6),
      ]),
  ).join(
    draw.pick([
      '\n',
      '',
    ]),
  );

const checkSaysWhyFrontMatterIsMissing = (text: string): boolean => {
  const parts = cutRuleFile(text);

  return (
    (parts.frontMatter === undefined) ===
    parts.problems.some((problem) => problem.code === FindingCode.NoFrontMatter)
  );
};

describe('cutRuleFile, for any text', () => {
  it(`should cut front matter, or say it has none (seed ${propertySeed})`, () => {
    // Act
    const counterexamples = findCounterexamples(drawRuleFileText, checkSaysWhyFrontMatterIsMissing);

    // Assert
    expect(counterexamples).toStrictEqual([]);
  });
});
