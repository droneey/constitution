import { describe, expect, it } from 'bun:test';

import { writeVariable } from '../../../document/value-objects';
import type { Decision } from '../glob-list.value-object';
import { decideGlobList } from '../glob-list.value-object';

const moduleDecision: Decision = {
  chain: new Set([
    'lib/',
  ]),
  isMarked: true,
};

const resolveModule = (): Decision => moduleDecision;

describe('decideGlobList', () => {
  it.each<{
    readonly condition: string;
    readonly decision: Decision;
    readonly globs: readonly string[];
    readonly path: string;
  }>([
    {
      condition: 'no glob holds the path',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      globs: [
        '**/*.js',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a file glob holds it',
      decision: {
        chain: new Set(),
        isMarked: true,
      },
      globs: [
        '**/*.py',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a folder glob holds a folder above it',
      decision: {
        chain: new Set([
          'src/',
        ]),
        isMarked: true,
      },
      globs: [
        'src/',
      ],
      path: 'src/a/b.py',
    },
    {
      condition: 'a folder glob holds every folder above it',
      decision: {
        chain: new Set([
          'src/',
          'src/a/',
        ]),
        isMarked: true,
      },
      globs: [
        '**/',
      ],
      path: 'src/a/b.py',
    },
    {
      condition: 'the path is the folder a folder glob names',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      globs: [
        'src/',
      ],
      path: 'src/',
    },
    {
      condition: 'the path is the folder a folder glob names, with slashes after it',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      globs: [
        'src/',
      ],
      path: 'src//',
    },
    {
      condition: 'a file glob names the path, which ends in a slash',
      decision: {
        chain: new Set(),
        isMarked: true,
      },
      globs: [
        'src/a',
      ],
      path: 'src/a/',
    },
    {
      condition: 'the last glob that holds it is negated',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      globs: [
        '**/*.py',
        '!src/a.py',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a later glob holds it again after a negated one',
      decision: {
        chain: new Set(),
        isMarked: true,
      },
      globs: [
        '!**/*.py',
        'src/a.py',
      ],
      path: 'src/a.py',
    },
    {
      condition: 'a reference names a place and no resolver is given',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      globs: [
        writeVariable('marker.module'),
      ],
      path: 'lib/a.py',
    },
  ])('should decide whether the list marks a path when $condition', ({ decision, globs, path }) => {
    // Act
    const decided = decideGlobList(globs, path);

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
      decision: moduleDecision,
      globs: [
        writeVariable('marker.module'),
      ],
    },
    {
      condition: 'the reference is negated',
      decision: {
        chain: new Set(),
        isMarked: false,
      },
      globs: [
        '**/*.py',
        `!${writeVariable('marker.module')}`,
      ],
    },
  ])('should decide a reference by its resolver when $condition', ({ decision, globs }) => {
    // Act
    const decided = decideGlobList(globs, 'lib/a.py', resolveModule);

    // Assert
    expect(decided).toStrictEqual(decision);
  });
});
