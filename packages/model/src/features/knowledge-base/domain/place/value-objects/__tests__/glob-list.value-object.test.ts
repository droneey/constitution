import { describe, expect, it } from 'bun:test';

import type { Decision } from '../glob-list.value-object';
import { decideGlobList, readGlobList } from '../glob-list.value-object';
import { buildMarked, notMarked } from './glob-list.fixtures';

describe('decideGlobList', () => {
  it.each<{
    readonly condition: string;
    readonly decision: Decision;
    readonly globs: readonly string[];
    readonly path: string;
  }>([
    {
      condition: 'no glob holds the path',
      decision: notMarked,
      globs: [
        '**/*.js',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a file glob holds it',
      decision: buildMarked(),
      globs: [
        '**/*.py',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a folder glob holds a folder above it',
      decision: buildMarked('src/'),
      globs: [
        'src/',
      ],
      path: 'src/a/b.py',
    },
    {
      condition: 'a folder glob holds every folder above it',
      decision: buildMarked('src/', 'src/a/'),
      globs: [
        '**/',
      ],
      path: 'src/a/b.py',
    },
    {
      condition: 'the path is the folder a folder glob names',
      decision: notMarked,
      globs: [
        'src/',
      ],
      path: 'src/',
    },
    {
      condition: 'the path is the folder a folder glob names, with slashes after it',
      decision: notMarked,
      globs: [
        'src/',
      ],
      path: 'src//',
    },
    {
      condition: 'a file glob names the path, which ends in a slash',
      decision: buildMarked(),
      globs: [
        'src/a',
      ],
      path: 'src/a/',
    },
    {
      condition: 'the last glob that holds it is negated',
      decision: notMarked,
      globs: [
        '**/*.py',
        '!src/a.py',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a later glob holds it again after a negated one',
      decision: buildMarked(),
      globs: [
        '!**/*.py',
        'src/a.py',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a reference names a place and no resolver is given',
      decision: notMarked,
      globs: [
        `\${marker.module}`,
      ],
      path: 'lib/a.py',
    },
  ])('should decide whether the list marks a path when $condition', ({ decision, globs, path }) => {
    // Act
    const decided = decideGlobList(readGlobList(globs), path);

    // Assert
    expect(decided).toStrictEqual(decision);
  });

  it.each<{
    readonly condition: string;
    readonly decision: Decision;
    readonly globs: readonly string[];
  }>([
    {
      condition: 'the resolver marks the place the reference names',
      decision: buildMarked('lib/'),
      globs: [
        `\${marker.module}`,
      ],
    },
    {
      condition: 'the reference is negated',
      decision: notMarked,
      globs: [
        '**/*.py',
        `!\${marker.module}`,
      ],
    },
  ])('should decide a reference by its resolver when $condition', ({ decision, globs }) => {
    // Act
    const decided = decideGlobList(readGlobList(globs), 'lib/a.py', () => buildMarked('lib/'));

    // Assert
    expect(decided).toStrictEqual(decision);
  });
});
