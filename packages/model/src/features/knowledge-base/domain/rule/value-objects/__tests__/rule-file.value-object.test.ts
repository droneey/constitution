import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { FindingCode } from '../../../finding/value-objects';
import type { RuleFileParts } from '../rule-file.value-object';
import { cutRuleFile, RuleSection } from '../rule-file.value-object';

const FRONT = '---\nlevel: must\n---\n';

const buildProblem = (
  code: FindingCode,
  ...detail: readonly string[]
): RuleFileParts['problems'][number] => ({
  code,
  detail,
});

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
        buildProblem(FindingCode.NoFrontMatter),
      ],
      statement: '',
      why: '',
    });
  });

  it.each<{
    readonly condition: string;
    readonly parts: Omit<RuleFileParts, 'frontMatter'>;
    readonly text: string;
  }>([
    {
      condition: 'no blank line after the front matter, and both sections missing',
      parts: {
        examples: '',
        problems: [
          buildProblem(FindingCode.NoBlankLine),
          buildProblem(FindingCode.MissingSection, RuleSection.Why),
          buildProblem(FindingCode.MissingSection, RuleSection.Examples),
        ],
        statement: 'Keep it.\n\nAnd more.',
        why: '',
      },
      text: 'Keep it.\n\nAnd more.\n',
    },
    {
      condition: 'a missing Examples, the Why running to the end',
      parts: {
        examples: '',
        problems: [
          buildProblem(FindingCode.MissingSection, RuleSection.Examples),
        ],
        statement: 'Keep it.',
        why: 'It is kept.',
      },
      text: '\nKeep it.\n\n## Why\n\nIt is kept.\n',
    },
    {
      condition:
        'a missing Why, the statement ending at the Examples, and Examples with no fenced block',
      parts: {
        examples: 'kept',
        problems: [
          buildProblem(FindingCode.MissingSection, RuleSection.Why),
          buildProblem(FindingCode.EmptySection, RuleSection.Examples),
        ],
        statement: 'Keep it.',
        why: '',
      },
      text: '\nKeep it.\n\n## Examples\n\nkept\n',
    },
    {
      condition: 'a heading only as a line of its own, and a fence only at a line start',
      parts: {
        examples: 'kept, not ```',
        problems: [
          buildProblem(FindingCode.EmptySection, RuleSection.Examples),
        ],
        statement: 'Keep it, as the ## Why\n## Why not',
        why: 'It is kept, as the ## Examples\n## Examples here',
      },
      text: '\nKeep it, as the ## Why\n## Why not\n\n## Why\n\nIt is kept, as the ## Examples\n## Examples here\n\n## Examples\n\nkept, not ```\n',
    },
    {
      condition: 'no Examples in a heading of them above the Why',
      parts: {
        examples: '',
        problems: [
          buildProblem(FindingCode.MissingSection, RuleSection.Examples),
        ],
        statement: 'Keep it.\n\n## Examples',
        why: 'It is kept.',
      },
      text: '\nKeep it.\n\n## Examples\n\n## Why\n\nIt is kept.\n',
    },
    {
      condition: 'an empty Why',
      parts: {
        examples: '~~~text\nkept\n~~~',
        problems: [
          buildProblem(FindingCode.EmptySection, RuleSection.Why),
        ],
        statement: 'Keep it.',
        why: '',
      },
      text: '\nKeep it.\n\n## Why\n\n## Examples\n\n~~~text\nkept\n~~~\n',
    },
  ])('should cut what the file holds, and find $condition', ({ parts, text }) => {
    // Act
    const cut = cutRuleFile(`${FRONT}${text}`);

    // Assert
    expect(cut).toStrictEqual({
      ...parts,
      frontMatter: 'level: must',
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
});

const ruleFileTexts = fc
  .tuple(
    fc.array(
      fc.oneof(
        fc.constantFrom(
          '---',
          '\n',
          '## Why',
          '## Examples',
          '```text title="Prefer"',
          '```',
          'level: must',
        ),
        fc.string({
          maxLength: 6,
          unit: fc.constantFrom(...'ab #-`'),
        }),
      ),
      {
        maxLength: 7,
      },
    ),
    fc.constantFrom('\n', ''),
  )
  .map(([lines, separator]) => lines.join(separator));

const checkSaysWhyFrontMatterIsMissing = (text: string): boolean => {
  const parts = cutRuleFile(text);

  return (
    (parts.frontMatter === undefined) ===
    parts.problems.some((problem) => problem.code === FindingCode.NoFrontMatter)
  );
};

describe('cutRuleFile, for any text', () => {
  it('should cut front matter, or say it has none', () => {
    // Act
    const asserting = () => fc.assert(fc.property(ruleFileTexts, checkSaysWhyFrontMatterIsMissing));

    // Assert
    expect(asserting).not.toThrow();
  });
});
