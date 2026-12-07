import { describe, expect, it } from 'bun:test';

import { isNotFound } from '@tanstack/react-router';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { Route } from '../routes/docs/{$}[.]md';
import { createGetCall, readResponse } from './server-route.fixtures';

const handlers = Route.options.server?.handlers;
const get = typeof handlers === 'object' ? handlers.GET : undefined;

const requestMarkdownAt = (splat?: string, content = createSiteContentFake()): Promise<Response> =>
  readResponse(
    get?.(
      createGetCall(
        Route.fullPath,
        content,
        splat === undefined
          ? {}
          : {
              _splat: splat,
            },
      ),
    ),
  );

describe('markdown route', () => {
  it.each([
    {
      condition: 'it names a page',
      expected: '# Write a book\n\nHow a project adds blocks of its own.',
      splat: 'guides/write-a-book',
    },
    {
      condition: 'it names no page, which is the overview',
      expected: '# Overview\n\nThe rules a repository is built by.',
      splat: undefined,
    },
  ])(
    'should serve the page as Markdown when the address $condition',
    async ({ expected, splat }) => {
      // Act
      const response = await requestMarkdownAt(splat);

      // Assert
      expect([
        response.headers.get('Content-Type'),
        await response.text(),
      ]).toStrictEqual([
        'text/markdown',
        expected,
      ]);
    },
  );

  it.each([
    {
      condition: 'no page has the address',
      splat: 'guides/moved',
    },
    {
      condition: 'no page can have the address',
      splat: 'a'.repeat(257),
    },
  ])('should answer not found when $condition', async ({ splat }) => {
    // Act
    const answer = await requestMarkdownAt(splat).catch((error: unknown) => error);

    // Assert
    expect(isNotFound(answer)).toBe(true);
  });

  it('should read no page when no page can have the address', async () => {
    // Arrange
    const content = createSiteContentFake();
    const readAddresses: unknown[] = [];

    // Act
    await requestMarkdownAt('a'.repeat(257), {
      ...content,
      findPageMarkdown: (address, signal) => {
        readAddresses.push(address);

        return content.findPageMarkdown(address, signal);
      },
    }).catch(() => undefined);

    // Assert
    expect(readAddresses).toStrictEqual([]);
  });
});
