import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { parseAddress } from '../../../../__tests__/content.fixtures';
import { PageAddress } from '../page-address.value-object';

describe('PageAddress.parse', () => {
  it.each([
    {
      condition: "a slice's page, its chapter and its slice joined by a colon",
      expected: 'capabilities/contracts:api',
      text: 'capabilities/contracts:api',
    },
    {
      condition: 'the overview, which has no segment',
      expected: '',
      text: '',
    },
    {
      condition: 'the router hands a trailing slash',
      expected: 'guides/write-a-book',
      text: 'guides/write-a-book/',
    },
    {
      condition: 'the address doubles a slash',
      expected: 'guides/write-a-book',
      text: '/guides//write-a-book',
    },
  ])('should read the address when $condition', ({ expected, text }) => {
    // Act
    const address = PageAddress.parse(text);

    // Assert
    expect<string | undefined>(address).toBe(expected);
  });

  it.each([
    {
      condition: 'of address characters',
      text: 'a'.repeat(257),
    },
    {
      condition: 'whose canonical address would be short',
      text: `a${'/'.repeat(256)}`,
    },
  ])('should refuse a text longer than any address, $condition', ({ text }) => {
    // Act
    const address = PageAddress.parse(text);

    // Assert
    expect(address).toBeUndefined();
  });

  it('should read a text exactly as long as the bound', () => {
    // Act
    const address = PageAddress.parse('a'.repeat(256));

    // Assert
    expect<string | undefined>(address).toBe('a'.repeat(256));
  });
});

describe('PageAddress.checkIsPageAddress', () => {
  it.each([
    {
      candidate: 'guides/write-a-book',
      condition: 'a canonical address',
      expected: true,
    },
    {
      candidate: '/guides',
      condition: 'an address with a leading slash',
      expected: false,
    },
    {
      candidate: 'a'.repeat(257),
      condition: 'a text longer than the bound',
      expected: false,
    },
    {
      candidate: [
        'guides',
      ],
      condition: 'no text',
      expected: false,
    },
  ])('should answer $expected for $condition', ({ candidate, expected }) => {
    // Act
    const answer = PageAddress.checkIsPageAddress(candidate);

    // Assert
    expect(answer).toBe(expected);
  });
});

describe('PageAddress.parseMarkdown', () => {
  it.each([
    {
      condition: 'a guide with its extension',
      expected: 'guides/write-a-book',
      text: 'guides/write-a-book.md',
    },
    {
      condition: "the overview's index",
      expected: '',
      text: 'index.md',
    },
    {
      condition: 'an address with no extension',
      expected: 'glossary',
      text: 'glossary',
    },
  ])('should read the address of $condition', ({ expected, text }) => {
    // Act
    const address = PageAddress.parseMarkdown(text);

    // Assert
    expect<string | undefined>(address).toBe(expected);
  });
});

describe('PageAddress.splitSegments', () => {
  it.each([
    {
      address: 'reference/book',
      expected: [
        'reference',
        'book',
      ],
    },
    {
      address: '',
      expected: [],
    },
  ])('should split $address into its segments', ({ address, expected }) => {
    // Arrange
    const parsed = parseAddress(address);

    // Act
    const segments = PageAddress.splitSegments(parsed);

    // Assert
    expect<readonly string[]>(segments).toStrictEqual(expected);
  });
});

const addressTexts = fc.oneof(
  fc.string({
    maxLength: 12,
    unit: fc.constantFrom(...'a/:.-'),
  }),
  fc.string({
    maxLength: 260,
    minLength: 250,
    unit: fc.constantFrom('a', '/'),
  }),
);

const markdownTexts = fc
  .tuple(addressTexts, fc.constantFrom('', '.md', 'index', 'index.md'))
  .map(([address, ending]) => `${address}${ending}`);

const addresses = fc
  .array(
    fc.string({
      maxLength: 8,
      minLength: 1,
      unit: fc.constantFrom(...'a:-.0'),
    }),
    {
      maxLength: 5,
    },
  )
  .map((segments) => parseAddress(segments.join('/')));

const checkParsesOrRefuses = (text: string): boolean => {
  const address = PageAddress.parse(text);

  return address === undefined || PageAddress.checkIsPageAddress(address);
};

const checkParsesMarkdownOrRefuses = (text: string): boolean => {
  const address = PageAddress.parseMarkdown(text);

  return address === undefined || PageAddress.checkIsPageAddress(address);
};

const checkJoinsBack = (address: PageAddress): boolean =>
  PageAddress.splitSegments(address).join('/') === address;

describe('PageAddress, for any text', () => {
  it('should parse a page address, or none', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(addressTexts, checkParsesOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });

  it("should parse a Markdown file's page address, or none", () => {
    // Act
    const assertProperty = () =>
      fc.assert(fc.property(markdownTexts, checkParsesMarkdownOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });

  it('should split every address into segments that join back to it', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(addresses, checkJoinsBack));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});
