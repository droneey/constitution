import { describe, expect, it } from 'bun:test';

import { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { mapById } from '../../../shared/utils';
import { buildShelf, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  buildRule,
  readConcept,
} from '../../../vocabulary/value-objects/__tests__/vocabulary.fixtures';
import type { RuleRecord } from '../../value-objects';
import { listRulePlacementFindings } from '../rule-placement.service';

const readRule = (text: string): RuleRecord => {
  const fields = readYamlMap(text);

  return buildRule({
    about: {
      concept: YamlValue.readAsText(fields.get('about')),
      role: undefined,
    },
    chapter: String(fields.get('chapter')),
    id: 'keep-it',
    slice: YamlValue.readAsText(fields.get('slice')),
    statement: '',
    with: YamlValue.listTexts(fields.get('with')),
  });
};

const concepts = mapById([
  readConcept('{ id: py-file, chapter: python }'),
  readConcept('{ id: code }'),
]);

const buildMisplaced = prepareFinding(LawFamily.Books, FindingCode.Misplaced);

const undecided = [
  prepareFinding(LawFamily.Books, FindingCode.PlacementUndecided)(
    'keep-it',
    'javascript',
    'python',
  ),
];

describe('listRulePlacementFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly rule: string;
  }>([
    {
      condition: 'a rule in core that names no chapter',
      found: [],
      rule: '{ chapter: core }',
    },
    {
      condition: 'a rule whose with names a chapter the shelf lacks',
      found: [],
      rule: '{ chapter: core, with: [ghost] }',
    },
    {
      condition: 'a rule whose with names a chapter the shelf holds and one it lacks',
      found: [],
      rule: '{ chapter: core, with: [python, ghost] }',
    },
    {
      condition: 'a rule in the most specific chapter it names',
      found: [],
      rule: '{ chapter: python, with: [web] }',
    },
    {
      condition: 'a rule in the one of two tied chapters that holds its concept',
      found: [],
      rule: '{ about: py-file, chapter: python, with: [javascript] }',
    },
    {
      condition: 'a rule in core whose with names a chapter, its home that chapter',
      found: [
        buildMisplaced('keep-it', 'core:code', 'python:code'),
      ],
      rule: '{ chapter: core, slice: _code, with: [python] }',
    },
    {
      condition: 'a rule outside the one of two tied chapters that holds its concept',
      found: [
        buildMisplaced('keep-it', 'javascript', 'python'),
      ],
      rule: '{ about: py-file, chapter: javascript, with: [python] }',
    },
    {
      condition: 'a rule of two tied chapters about no concept',
      found: undecided,
      rule: '{ about: spoon, chapter: python, with: [javascript] }',
    },
    {
      condition: "a rule of two tied chapters about core's concept",
      found: undecided,
      rule: '{ about: code, chapter: python, with: [javascript] }',
    },
  ])(
    'should find a rule out of its place, or its place undecided, given $condition',
    ({ found, rule }) => {
      // Act
      const findings = listRulePlacementFindings(
        shelf,
        [
          readRule(rule),
        ],
        concepts,
      );

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it("should find a rule in core whose with names a chapter of core's layer, its home that chapter", () => {
    // Act
    const findings = listRulePlacementFindings(
      buildShelf('base: { rank: 0 }'),
      [
        readRule('{ chapter: core, with: [base] }'),
      ],
      concepts,
    );

    // Assert
    expect(findings).toStrictEqual([
      buildMisplaced('keep-it', 'core', 'base'),
    ]);
  });
});
