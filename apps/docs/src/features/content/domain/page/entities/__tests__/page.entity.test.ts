import { describe, expect, it } from 'bun:test';

import { Page } from '../page.entity';

describe('Page.catalogKeyOf', () => {
  it('should join the slugs by slashes when the page has several', () => {
    // Act
    const key = Page.catalogKeyOf([
      'guides',
      'upgrade',
    ]);

    // Assert
    expect(key).toBe('guides/upgrade');
  });
});

describe('Page.keyOf', () => {
  it('should name the collection before the path when two collections hold one path', () => {
    // Act
    const keys = [
      'overview',
      'quickStart',
    ].map((collection) =>
      Page.keyOf({
        collection,
        path: 'README.md',
      }),
    );

    // Assert
    expect(keys).toStrictEqual([
      'overview:README.md',
      'quickStart:README.md',
    ]);
  });
});
