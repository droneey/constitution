import { describe, expect, it } from 'bun:test';

import type { Contents } from '../../../contents/value-objects';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { RuleFacts } from '../../value-objects';
import { Level } from '../../value-objects';
import { listTighteningFindings, listTightensScopeFindings } from '../tightening-laws.service';

const readFacts = (written: YamlValue): RuleFacts => {
  const fields = new Map([
    ...readYamlMap('{ about: spoon, fact-type: holds, level: must }'),
    ...(YamlValue.readAsMap(written) ?? []),
  ]);
  const position = fields.get('role-position');

  return {
    about: YamlValue.readAsText(fields.get('about')),
    factType: YamlValue.readAsText(fields.get('fact-type')),
    level: YamlValue.findEnum(fields.get('level'), Object.values(Level)) ?? Level.Must,
    parameters: new Set(),
    role: YamlValue.readAsText(fields.get('role')),
    rolePosition: typeof position === 'number' ? position : undefined,
    tightens: new Set(YamlValue.listTexts(fields.get('tightens'))),
  };
};

// Why: each rule is written by its facts,
// and its place as its home and then the chapters of its with.
const readContents = (rules: string, places = '{ narrow: [core], wide: [core] }'): Contents =>
  buildContents({
    concepts: {
      genera: new Map([
        [
          'spoon',
          new Set([
            'tool',
          ]),
        ],
      ]),
      wholes: new Map(),
    },
    records: buildRecords(
      ...[
        ...readYamlMap(places),
      ].map(([id, written]) => {
        const [home = '', ...chapters] = YamlValue.listTexts(written);

        return {
          home,
          id,
          with: chapters,
        };
      }),
    ),
    rules: new Map(
      [
        ...readYamlMap(rules),
      ].map(([id, written]) => [
        id,
        readFacts(written),
      ]),
    ),
  });

const buildFound = (code: FindingCode, subject: string, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Tightening, code)(subject, ...detail);

describe('listTighteningFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly rules: string;
  }>([
    {
      condition: 'a rule of a kind of its target, of one fact type, role and level',
      found: [],
      rules: '{ narrow: { tightens: [wide] }, wide: { about: tool } }',
    },
    {
      condition: 'a rule that tightens no rule the book holds',
      found: [],
      rules: 'narrow: { tightens: [ghost] }',
    },
    {
      condition: 'roles of one position, or a role only one rule names',
      found: [],
      rules: `
        narrow: { role: tool, role-position: 0, tightens: [wide, other] }
        other: {}
        wide: { role: holder, role-position: 0 }
      `,
    },
    {
      condition: 'a rule that names no role tightens a rule that names one',
      found: [],
      rules: '{ narrow: { tightens: [wide] }, wide: { role: holder } }',
    },
    {
      condition: 'two rules of one role at no position',
      found: [],
      rules: '{ narrow: { role: tool, tightens: [wide] }, wide: { role: tool } }',
    },
    {
      condition: 'two rules of the should level',
      found: [],
      rules: '{ narrow: { level: should, tightens: [wide] }, wide: { level: should } }',
    },
    {
      condition: 'a rule tightens one that tightens a rule the book lacks',
      found: [],
      rules: '{ narrow: { tightens: [wide] }, wide: { about: tool, tightens: [ghost] } }',
    },
    {
      condition: 'a rule that names no concept and no fact type tightens a rule of others',
      found: [],
      rules:
        '{ narrow: { about: ~, fact-type: ~, tightens: [wide] }, wide: { about: fork, fact-type: uses } }',
    },
    {
      condition: 'a rule tightens a rule that names no concept and no fact type',
      found: [],
      rules: '{ narrow: { tightens: [wide] }, wide: { about: ~, fact-type: ~ } }',
    },
    {
      condition: 'two rules that tighten each other',
      found: [
        buildFound(FindingCode.Cycle, 'narrow', 'wide'),
        buildFound(FindingCode.Cycle, 'wide', 'narrow'),
      ],
      rules: '{ narrow: { tightens: [wide] }, wide: { tightens: [narrow] } }',
    },
    {
      condition: 'other roles at no position',
      found: [
        buildFound(FindingCode.RoleDiffers, 'narrow', 'wide', 'tool', 'holder'),
      ],
      rules: '{ narrow: { role: tool, tightens: [wide] }, wide: { role: holder } }',
    },
    {
      condition: 'other roles at other positions',
      found: [
        buildFound(FindingCode.RoleDiffers, 'narrow', 'wide', 'tool', 'holder'),
      ],
      rules: `
        narrow: { role: tool, role-position: 0, tightens: [wide] }
        wide: { role: holder, role-position: 1 }
      `,
    },
    {
      condition: 'another role, a weaker level, another fact type and a concept of no kind',
      found: [
        buildFound(FindingCode.RoleDiffers, 'narrow', 'wide', 'tool', 'holder'),
        buildFound(FindingCode.LevelWeaker, 'narrow', 'wide'),
        buildFound(FindingCode.FactTypeDiffers, 'narrow', 'wide', 'holds', 'uses'),
        buildFound(FindingCode.ConceptNotKind, 'narrow', 'wide', 'spoon', 'fork'),
      ],
      rules: `
        narrow: { level: should, role: tool, tightens: [wide] }
        wide: { about: fork, fact-type: uses, role: holder, role-position: 1 }
      `,
    },
  ])('should find what a tightening breaks when $condition', ({ found, rules }) => {
    // Arrange
    const contents = readContents(rules);

    // Act
    const findings = listTighteningFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly places: string;
    readonly wider: readonly string[];
  }>([
    {
      condition: "the rule's conditions lack its home and one of its with",
      places: '{ narrow: [core], wide: [python, web, core] }',
      wider: [
        'python',
        'web',
      ],
    },
    {
      condition: 'its with names its home too',
      places: '{ narrow: [core], wide: [python, python] }',
      wider: [
        'python',
      ],
    },
    {
      condition: 'the book places the rule nowhere',
      places: 'wide: [python]',
      wider: [],
    },
  ])(
    "should find each chapter of its target's place that widens it, once, when $condition",
    ({ places, wider }) => {
      // Arrange
      const contents = readContents('{ narrow: { tightens: [wide] }, wide: {} }', places);

      // Act
      const findings = listTighteningFindings(contents);

      // Assert
      expect(findings).toStrictEqual(
        wider.map((chapter) => buildFound(FindingCode.WhenWider, 'narrow', 'wide', chapter)),
      );
    },
  );
});

describe('listTightensScopeFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly places: string;
  }>([
    {
      condition: 'its target lies in its scope',
      found: [],
      places: '{ narrow: [typescript], wide: [javascript] }',
    },
    {
      condition: 'the rule is placed nowhere',
      found: [],
      places: 'wide: [python]',
    },
    {
      condition: 'its target is placed nowhere',
      found: [],
      places: 'narrow: [core]',
    },
    {
      condition: 'its target lies in a chapter it does not see',
      found: [
        prepareFinding(LawFamily.Names, FindingCode.TightensOutsideScope)(
          'narrow',
          'wide',
          'python',
        ),
      ],
      places: '{ narrow: [javascript], wide: [python] }',
    },
  ])('should find a target outside the scope of its rule when $condition', ({ found, places }) => {
    // Arrange
    const contents = readContents('{ narrow: { tightens: [wide] }, wide: {} }', places);

    // Act
    const findings = listTightensScopeFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
