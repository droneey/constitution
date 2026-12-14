import { describe, expect, it } from 'bun:test';

import { ReleaseVersion } from '../release-version.value-object';

describe('ReleaseVersion', () => {
  it('should read the version from a release tag', () => {
    // Act
    const version = ReleaseVersion.parseTag('v1.2.3');

    // Assert
    expect<unknown>(version).toBe('1.2.3');
  });

  it.each([
    {
      condition: 'names a pre-release version',
      tag: 'v1.2.3-rc.1',
    },
    {
      condition: 'opens with another letter',
      tag: 'r1.2.3',
    },
    {
      condition: 'has text before its version',
      tag: 'docs-v1.2.3',
    },
  ])('should read no version when the tag $condition', ({ tag }) => {
    // Act
    const version = ReleaseVersion.parseTag(tag);

    // Assert
    expect(version).toBeUndefined();
  });

  it('should parse a version of three numbers', () => {
    // Act
    const version = ReleaseVersion.parse('0.96.0');

    // Assert
    expect<unknown>(version).toBe('0.96.0');
  });

  it.each([
    {
      condition: 'has two numbers',
      text: '0.96',
    },
    {
      condition: 'climbs out of a folder',
      text: '../0.96.0',
    },
  ])('should parse no version when the text $condition', ({ text }) => {
    // Act
    const version = ReleaseVersion.parse(text);

    // Assert
    expect(version).toBeUndefined();
  });
});
