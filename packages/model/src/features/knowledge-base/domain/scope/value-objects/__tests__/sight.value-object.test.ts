import { describe, expect, it } from 'bun:test';

import type { Placed } from '../../../record/value-objects';
import { buildChapterIds, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { checkIsInScope, checkIsPlaceSeen, getPlacedConditions } from '../sight.value-object';
import { buildPlacedAt } from './sight.fixtures';

interface SightCase {
  readonly condition: string;
  readonly isSeen: boolean;
  readonly named: Placed;
  readonly reader: Placed;
}

describe('getPlacedConditions', () => {
  it('should hold the home and the with, closed', () => {
    // Act
    const conditions = getPlacedConditions(
      shelf,
      buildPlacedAt('std/web-http/_code', 'typescript'),
    );

    // Assert
    expect(conditions).toStrictEqual(
      buildChapterIds('core', 'web-http', 'web', 'typescript', 'javascript'),
    );
  });
});

describe('checkIsPlaceSeen', () => {
  it.each<SightCase>([
    {
      condition: 'the named record lies in the reader’s slice of a chapter it requires',
      isSeen: true,
      named: buildPlacedAt('std/javascript/_code'),
      reader: buildPlacedAt('std/typescript/_code'),
    },
    {
      condition: 'the named record lies at a chapter level the reader holds',
      isSeen: true,
      named: buildPlacedAt('std/javascript'),
      reader: buildPlacedAt('std/typescript/_code'),
    },
    {
      condition: 'the named record lies in another slice of the reader’s book',
      isSeen: false,
      named: buildPlacedAt('std/javascript/_architecture'),
      reader: buildPlacedAt('std/typescript/_code'),
    },
    {
      condition: 'the named record lies in a chapter the reader does not hold',
      isSeen: false,
      named: buildPlacedAt('std/typescript/_code'),
      reader: buildPlacedAt('std/javascript/_code'),
    },
    {
      condition: 'the named record lies in a slice the reader’s book requires',
      isSeen: true,
      named: buildPlacedAt('std/typescript/_code'),
      reader: buildPlacedAt('acme/react/_x'),
    },
    {
      condition: 'the named record lies in a slice the reader’s book does not require',
      isSeen: false,
      named: buildPlacedAt('std/typescript/_workflow'),
      reader: buildPlacedAt('acme/react/_x'),
    },
    {
      condition: 'the reader’s book requires only the named book’s chapter levels',
      isSeen: false,
      named: buildPlacedAt('std/typescript/_code'),
      reader: buildPlacedAt('lean/react/_x'),
    },
    {
      condition: 'the named record lies at a chapter level of a bare required book',
      isSeen: true,
      named: buildPlacedAt('std/typescript'),
      reader: buildPlacedAt('lean/react/_x'),
    },
    {
      condition: 'the named record lies at a chapter level of a book required by a slice',
      isSeen: true,
      named: buildPlacedAt('std/typescript'),
      reader: buildPlacedAt('acme/react/_x'),
    },
    {
      condition: 'the named record lies at a chapter level of a book the reader’s does not require',
      isSeen: false,
      named: buildPlacedAt('lean/typescript'),
      reader: buildPlacedAt('acme/react/_x'),
    },
    {
      condition: 'the named record lies in a book that requires the reader’s',
      isSeen: false,
      named: buildPlacedAt('acme/react'),
      reader: buildPlacedAt('std/react/_code'),
    },
  ])('should see the place $isSeen when $condition', ({ isSeen, named, reader }) => {
    // Act
    const isPlaceSeen = checkIsPlaceSeen(shelf, {
      reader,
      named,
    });

    // Assert
    expect(isPlaceSeen).toBe(isSeen);
  });
});

describe('checkIsInScope', () => {
  it.each<SightCase>([
    {
      condition: 'the reader holds no chapter of the named record’s with',
      isSeen: false,
      named: buildPlacedAt('std/web', 'typescript'),
      reader: buildPlacedAt('std/web/_code'),
    },
    {
      condition: 'the reader’s with holds the named record’s',
      isSeen: true,
      named: buildPlacedAt('std/web', 'typescript'),
      reader: buildPlacedAt('std/web/_code', 'typescript'),
    },
    {
      condition: 'the reader does not hold the named record’s home',
      isSeen: false,
      named: buildPlacedAt('std/web', 'javascript'),
      reader: buildPlacedAt('std/react/_code'),
    },
  ])('should be in scope $isSeen when $condition', ({ isSeen, named, reader }) => {
    // Act
    const isInScope = checkIsInScope(shelf, {
      reader,
      named,
    });

    // Assert
    expect(isInScope).toBe(isSeen);
  });
});
