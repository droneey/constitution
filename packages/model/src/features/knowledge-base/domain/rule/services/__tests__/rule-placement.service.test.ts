import { describe, expect, it } from 'bun:test';

import type { ConceptRecord } from '../../../concept/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildChapter,
  buildShelf,
  shelf,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { buildConceptRecord } from '../../../vocabulary/value-objects/__tests__/vocabulary.fixtures';
import type { RuleRecord } from '../../value-objects';
import { Level } from '../../value-objects';
import { listRulePlacementFindings } from '../rule-placement.service';

interface RuleAt {
  readonly about?: string;
  readonly chapter: string;
  readonly id: string;
  readonly slice?: string;
  readonly with?: readonly string[];
}

const buildRule = (at: RuleAt): RuleRecord => ({
  about: {
    concept: at.about,
    role: undefined,
  },
  examples: '',
  factType: undefined,
  id: at.id,
  level: Level.Must,
  place: {
    chapter: ChapterId.create(at.chapter),
    slice: at.slice,
  },
  statement: '',
  tightens: undefined,
  why: '',
  with: at.with ?? [],
});

const concepts: ReadonlyMap<string, ConceptRecord> = new Map([
  [
    'py-file',
    buildConceptRecord({
      chapter: 'python',
      id: 'py-file',
    }),
  ],
  [
    'code',
    buildConceptRecord({
      chapter: 'core',
      id: 'code',
    }),
  ],
]);

describe('listRulePlacementFindings', () => {
  it.each<{
    readonly condition: string;
    readonly rule: RuleAt;
  }>([
    {
      condition: 'a rule in core that names no chapter',
      rule: {
        chapter: 'core',
        id: 'keep-it',
      },
    },
    {
      condition: 'a rule whose with names a chapter the shelf lacks',
      rule: {
        chapter: 'core',
        id: 'keep-it',
        with: [
          'ghost',
        ],
      },
    },
    {
      condition: 'a rule whose with names a chapter the shelf holds and one it lacks',
      rule: {
        chapter: 'core',
        id: 'keep-it',
        with: [
          'python',
          'ghost',
        ],
      },
    },
    {
      condition: 'a rule in the most specific chapter it names',
      rule: {
        chapter: 'python',
        id: 'keep-it',
        with: [
          'web',
        ],
      },
    },
    {
      condition: 'a rule in the one of two tied chapters that holds its concept',
      rule: {
        about: 'py-file',
        chapter: 'python',
        id: 'keep-it',
        with: [
          'javascript',
        ],
      },
    },
  ])('should find nothing when it is $condition', ({ rule }) => {
    // Act
    const findings = listRulePlacementFindings(
      shelf,
      [
        buildRule(rule),
      ],
      concepts,
    );

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find a rule in core whose with names a chapter, its home that chapter', () => {
    // Act
    const findings = listRulePlacementFindings(
      shelf,
      [
        buildRule({
          chapter: 'core',
          id: 'keep-it',
          slice: '_code',
          with: [
            'python',
          ],
        }),
      ],
      concepts,
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.Misplaced,
        detail: [
          'core:code',
          'python:code',
        ],
        family: LawFamily.Books,
        subject: 'keep-it',
      },
    ]);
  });

  it("should find a rule in core whose with names a chapter of core's layer, its home that chapter", () => {
    // Act
    const findings = listRulePlacementFindings(
      buildShelf({
        base: buildChapter(0),
      }),
      [
        buildRule({
          chapter: 'core',
          id: 'keep-it',
          with: [
            'base',
          ],
        }),
      ],
      concepts,
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.Misplaced,
        detail: [
          'core',
          'base',
        ],
        family: LawFamily.Books,
        subject: 'keep-it',
      },
    ]);
  });

  it('should find a rule outside the one of two tied chapters that holds its concept', () => {
    // Act
    const findings = listRulePlacementFindings(
      shelf,
      [
        buildRule({
          about: 'py-file',
          chapter: 'javascript',
          id: 'keep-it',
          with: [
            'python',
          ],
        }),
      ],
      concepts,
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.Misplaced,
        detail: [
          'javascript',
          'python',
        ],
        family: LawFamily.Books,
        subject: 'keep-it',
      },
    ]);
  });

  it.each<{
    readonly about: string;
    readonly condition: string;
  }>([
    {
      about: 'spoon',
      condition: 'no concept',
    },
    {
      about: 'code',
      condition: "core's concept",
    },
  ])(
    'should leave undecided a rule of two tied chapters when it is about $condition',
    ({ about }) => {
      // Act
      const findings = listRulePlacementFindings(
        shelf,
        [
          buildRule({
            about,
            chapter: 'python',
            id: 'keep-it',
            with: [
              'javascript',
            ],
          }),
        ],
        concepts,
      );

      // Assert
      expect(findings).toStrictEqual([
        {
          code: FindingCode.PlacementUndecided,
          detail: [
            'javascript',
            'python',
          ],
          family: LawFamily.Books,
          subject: 'keep-it',
        },
      ]);
    },
  );
});
