import { describe, expect, it } from 'bun:test';

import { readGolden } from '#/__tests__/golden.fixtures';

import type { BookTerm } from '../../../domain/page/types';
import { remarkTerms } from '../remark-terms.utils';
import type { MarkdownVariant } from './html.fixtures';
import { renderHtmlVariants } from './html.fixtures';

const valueTerm: BookTerm = {
  address: '/docs/core:code#value',
  admitted: [],
  definition: 'A **value** is a piece of data a program holds.',
  kindOf: '',
  place: 'core:code',
  preferred: 'value',
};

const amount: BookTerm = {
  address: '/docs/core:code#amount-of-money',
  admitted: [
    'money',
    'sum',
  ],
  definition:
    'An **amount of money** is an exact quantity of one currency, as [its kind](#value) says.',
  kindOf: 'exact quantity',
  place: 'core',
  preferred: 'amount of money',
};

const undefinedTerm: BookTerm = {
  address: '/docs/core#ghost',
  admitted: [],
  definition: '',
  kindOf: '',
  place: 'core',
  preferred: 'ghost',
};

describe('remarkTerms', () => {
  it('should set the table of terms the golden file shows where a page holds the block of terms, and leave other code', async () => {
    // Arrange
    const variants = {
      'terms defined, with their words and kinds, and one with no definition, beside other code': {
        markdown: '# Terms\n\n```terms\nThe table.\n```\n\n```ts\nconst terms = 1;\n```\n',
        plugins: [
          [
            remarkTerms,
            {
              terms: [
                amount,
                undefinedTerm,
                valueTerm,
              ],
            },
          ],
        ],
      },
    } satisfies Readonly<Record<string, MarkdownVariant>>;

    // Act
    const html = renderHtmlVariants(variants);

    // Assert
    expect(html).toBe(
      await readGolden(new URL('remark-terms.utils.golden.html', import.meta.url), html),
    );
  });
});
