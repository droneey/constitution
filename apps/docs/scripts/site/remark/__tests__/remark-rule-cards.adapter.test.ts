import { describe, expect, it } from 'bun:test';

import type { Root } from 'mdast';

import { readGolden } from '#/__tests__/golden.fixtures';

import { remarkRuleCards } from '../remark-rule-cards.adapter';
import type { MarkdownVariant } from './html.fixtures';
import { renderHtmlVariants } from './html.fixtures';
import { parseTree } from './mdast.fixtures';
import { collectCodeMetas, describeOutline } from './remark-rule-cards.adapter.fixtures';

const createRuleCard = (markdown: string): MarkdownVariant => ({
  markdown,
  plugins: [
    remarkRuleCards,
  ],
});

describe('remarkRuleCards', () => {
  it('should render each rule as the card the golden file shows', async () => {
    // Arrange
    const variants = {
      'a MUST rule with every part, its why opening with a word': createRuleCard(
        '### name-says-what\n\n**MUST** · tightens [`name-is-short`](/docs/core:code#name-is-short) · held by biome\n\nA name says what it holds.\n\n#### Why\n\nA reader of `x` then knows.\n\n#### Examples\n\n```ts title="Prefer"\nconst count = 1;\n```\n',
      ),
      'a SHOULD rule with only its level': createRuleCard('### name-is-short\n\n**SHOULD**'),
      'a why that opens with code': createRuleCard(
        '### name-says-what\n\n**MUST**\n\n#### Why\n\n`x` is short.\n',
      ),
      'a why section with nothing in it': createRuleCard(
        '### name-says-what\n\n**MUST**\n\n#### Why\n',
      ),
      'an example whose code is titled Avoid and Prefer': createRuleCard(
        '### name-says-what\n\n**MUST**\n\n#### Examples\n\n```ts title="Avoid"\nlet x;\n```\n\n```ts showLineNumbers title="Prefer" \nconst x = 1;\n```',
      ),
      'an example whose code is no pair': createRuleCard(
        '### name-says-what\n\n**MUST**\n\n#### Examples\n\n```ts title="Avoid"\nlet x;\n```\n\nThen:\n\n```ts title="Other"\nrun();\n```',
      ),
      'a rule whose Why holds more than a paragraph and whose Examples hold a diagram':
        createRuleCard(
          '### name-says-what\n\n**MUST**\n\nA name says what it holds.\n\n#### Why\n\nThe reader of `x` then knows.\n\nA second paragraph.\n\n- a list stays\n\n#### Examples\n\n```ts title="Avoid"\nlet x;\n```\n\n```ts title="Prefer"\nconst x = 1;\n```\n\n```mermaid title="The flow"\ngraph TD\n```\n',
        ),
      'a rule with a section of another name': createRuleCard(
        '### name-says-what\n\n**MUST**\n\nA name says.\n\n#### Notes\n\nA note.\n',
      ),
      'an example of the better code alone': createRuleCard(
        '### name-says-what\n\n**MUST**\n\n#### Examples\n\n```ts\nsetup();\n```\n\n```ts title="Prefer"\nconst x = 1;\n```',
      ),
    };

    // Act
    const html = renderHtmlVariants(variants);

    // Assert
    expect(html).toBe(
      await readGolden(new URL('remark-rule-cards.adapter.golden.html', import.meta.url), html),
    );
  });

  it.each([
    {
      condition: 'two rules follow each other',
      markdown: '### first-rule\n\n**MUST**\n\nFirst.\n\n### second-rule\n\n**SHOULD**\n\nSecond.',
      outline: [
        {
          body: [
            'First.',
          ],
          rule: 'first-rule',
        },
        {
          body: [
            'Second.',
          ],
          rule: 'second-rule',
        },
      ],
    },
    {
      condition: 'a heading of a rule depth names no rule',
      markdown: 'Intro.\n\n### first-rule\n\n**MUST**\n\nFirst.\n\n### Kinds\n\nPlain.',
      outline: [
        'Intro.',
        {
          body: [
            'First.',
          ],
          rule: 'first-rule',
        },
        'Kinds',
        'Plain.',
      ],
    },
    {
      condition: 'a deeper heading comes before a higher one',
      markdown:
        '### first-rule\n\n**MUST**\n\nFirst.\n\n#### Deeper\n\nMore.\n\n## Other\n\nAfter.',
      outline: [
        {
          body: [
            'First.',
            'Deeper',
            'More.',
          ],
          rule: 'first-rule',
        },
        'Other',
        'After.',
      ],
    },
  ])(
    'should end a rule at the next heading of its depth or above when $condition',
    ({ markdown, outline }) => {
      // Arrange
      const tree = parseTree(markdown);

      // Act
      remarkRuleCards()(tree);

      // Assert
      expect(describeOutline(tree)).toStrictEqual(outline);
    },
  );

  it.each([
    {
      condition: 'its line opens with a bold word that is no level',
      markdown: '### Term\n\n**MAY** be read.',
    },
    {
      condition: 'its line opens with the level in plain text',
      markdown: '### Term\n\nMUST\n\nText.',
    },
    {
      condition: 'no paragraph follows it',
      markdown: '### Term\n\n```ts\nrun();\n```',
    },
    {
      condition: 'it ends the page',
      markdown: 'Intro.\n\n### Term',
    },
    {
      condition: 'it is of another depth',
      markdown: '## second-level\n\n**MUST**\n\n#### fourth-level\n\n**MUST**\n\nText.',
    },
  ])('should leave a heading as it is when $condition', ({ markdown }) => {
    // Arrange
    const tree = parseTree(markdown);

    // Act
    remarkRuleCards()(tree);

    // Assert
    expect(tree).toStrictEqual(parseTree(markdown));
  });

  it('should leave a heading as it is when the paragraph after it is empty', () => {
    // Arrange
    const tree: Root = {
      children: [
        ...parseTree('### Term').children,
        {
          children: [],
          type: 'paragraph',
        },
      ],
      type: 'root',
    };

    // Act
    remarkRuleCards()(tree);

    // Assert
    expect(describeOutline(tree)).toStrictEqual([
      'Term',
      '',
    ]);
  });

  it('should take its title off the code of an example, keeping the rest of its meta', () => {
    // Arrange
    const tree = parseTree(
      '### name-says-what\n\n**MUST**\n\n#### Examples\n\n```ts title="Avoid"\nlet x;\n```\n\n```ts showLineNumbers title="Prefer" \nconst x = 1;\n```\n\n```ts title="Other"\nrun();\n```',
    );

    // Act
    remarkRuleCards()(tree);

    // Assert
    expect(collectCodeMetas(tree)).toStrictEqual([
      undefined,
      'showLineNumbers',
      'title="Other"',
    ]);
  });
});
