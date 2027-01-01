import { describe, expect, it } from 'bun:test';

import { checkIsDocsAddress } from '../docs-address.utils';

describe('checkIsDocsAddress', () => {
  it.each([
    {
      address: '/docs',
      isDocs: true,
    },
    {
      address: '/docs/core',
      isDocs: true,
    },
    {
      address: '/docs#start',
      isDocs: true,
    },
    {
      address: '/docs?mode=all',
      isDocs: true,
    },
    {
      address: '/docs-api',
      isDocs: false,
    },
    {
      address: 'https://host.example/docs',
      isDocs: false,
    },
  ])('should tell whether $address leads to the docs: $isDocs', ({ address, isDocs }) => {
    // Act
    const answer = checkIsDocsAddress(address);

    // Assert
    expect(answer).toBe(isDocs);
  });
});
