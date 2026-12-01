import { describe, expect, it } from 'bun:test';

import { checkIsLedTail, createGlobRegex, getFolder, writeGlobBody } from '../glob.value-object';

describe('writeGlobBody', () => {
  it.each<{
    readonly condition: string;
    readonly glob: string;
    readonly written: string;
  }>([
    {
      condition: 'any folders lead it',
      glob: '**/x',
      written: '(?:|.*?/)x',
    },
    {
      condition: 'any path ends it',
      glob: 'a/**',
      written: 'a/.*?',
    },
    {
      condition: 'a star stands for a name',
      glob: '*.ts',
      written: String.raw`[^/]*\.ts`,
    },
    {
      condition: 'a question mark stands for a character',
      glob: 'a?c',
      written: 'a[^/]c',
    },
    {
      condition: 'a brace lists alternatives',
      glob: '{a,b*}',
      written: '(?:a|b[^/]*)',
    },
    {
      condition: 'a brace lists alternatives after other characters',
      glob: 'src/{a,b}/x',
      written: 'src/(?:a|b)/x',
    },
    {
      condition: 'a brace is left open',
      glob: '{a',
      written: String.raw`\{a`,
    },
  ])('should write $glob as $written when $condition', ({ glob, written }) => {
    // Act
    const body = writeGlobBody(glob);

    // Assert
    expect(body).toBe(written);
  });
});

describe('createGlobRegex', () => {
  it.each<{
    readonly condition: string;
    readonly glob: string;
    readonly isMatched: boolean;
    readonly path: string;
  }>([
    {
      condition: 'any folders lie between',
      glob: 'src/**/*.ts',
      isMatched: true,
      path: 'src/a/b/c.ts',
    },
    {
      condition: 'no folder lies between',
      glob: 'src/**/*.ts',
      isMatched: true,
      path: 'src/c.ts',
    },
    {
      condition: 'a star meets a folder',
      glob: 'src/*.ts',
      isMatched: false,
      path: 'src/a/c.ts',
    },
    {
      condition: 'a folder glob names the path without its slash',
      glob: 'src/',
      isMatched: true,
      path: 'src',
    },
  ])('should answer $isMatched for $path when $condition', ({ glob, isMatched, path }) => {
    // Act
    const isPathMatched = createGlobRegex(glob).test(path);

    // Assert
    expect(isPathMatched).toBe(isMatched);
  });
});

describe('checkIsLedTail', () => {
  it.each<{
    readonly condition: string;
    readonly glob: string;
    readonly isLedTail: boolean;
  }>([
    {
      condition: 'any folders lead its last segment',
      glob: '**/src',
      isLedTail: true,
    },
    {
      condition: 'any path ends it too',
      glob: '**/src/**',
      isLedTail: false,
    },
    {
      condition: 'no folders lead it',
      glob: 'src/**',
      isLedTail: false,
    },
  ])('should answer $isLedTail when $condition', ({ glob, isLedTail }) => {
    // Act
    const answer = checkIsLedTail(glob);

    // Assert
    expect(answer).toBe(isLedTail);
  });
});

describe('getFolder', () => {
  it.each<{
    readonly condition: string;
    readonly folder: string | undefined;
    readonly path: string;
  }>([
    {
      condition: 'the path lies in a folder',
      folder: 'src/a/',
      path: 'src/a/b.ts',
    },
    {
      condition: 'the path ends in slashes',
      folder: 'src/',
      path: 'src/a//',
    },
    {
      condition: 'the path lies at the root',
      folder: undefined,
      path: 'b.ts',
    },
  ])('should take the folder of $path when $condition', ({ folder, path }) => {
    // Act
    const read = getFolder(path);

    // Assert
    expect(read).toBe(folder);
  });
});
