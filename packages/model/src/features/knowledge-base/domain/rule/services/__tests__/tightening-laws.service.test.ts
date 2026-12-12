import { describe, expect, it } from 'bun:test';

import type { Contents } from '../../../contents/value-objects';
import type { RecordOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import { FindingCode } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { RuleFacts } from '../../value-objects';
import { Level } from '../../value-objects';
import { listTighteningFindings, listTightensScopeFindings } from '../tightening-laws.service';

interface FactsOf {
  readonly about?: string | undefined;
  readonly factType?: string | undefined;
  readonly level?: Level;
  readonly role?: string;
  readonly rolePosition?: number;
  readonly tightens?: readonly string[];
}

const buildFacts = (facts: FactsOf): RuleFacts => ({
  // Why: a key written as undefined is a rule that names no such fact,
  // so only a key left out takes the default.
  about: 'about' in facts ? facts.about : 'spoon',
  factType: 'factType' in facts ? facts.factType : 'holds',
  level: facts.level ?? Level.Must,
  parameters: new Set(),
  role: facts.role,
  rolePosition: facts.rolePosition,
  tightens: new Set(facts.tightens ?? []),
});

const buildPlaced = (home: string, chapters: readonly string[] = []): Omit<RecordOf, 'id'> => ({
  home,
  with: chapters,
});

interface RulesOf {
  readonly placed: Readonly<Record<string, Omit<RecordOf, 'id'>>>;
  readonly rules: Readonly<Record<string, FactsOf>>;
}

const buildRulesContents = ({ placed, rules }: RulesOf): Contents =>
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
      ...Object.entries(placed).map(([id, at]) => ({
        ...at,
        id,
      })),
    ),
    rules: new Map(
      Object.entries(rules).map(([id, facts]) => [
        id,
        buildFacts(facts),
      ]),
    ),
  });

const inCore = {
  narrow: buildPlaced('core'),
  wide: buildPlaced('core'),
};

describe('listTighteningFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly rules: Readonly<Record<string, FactsOf>>;
  }>([
    {
      condition: 'a rule of a kind of its target, of one fact type, role and level',
      found: [],
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {
          about: 'tool',
        },
      },
    },
    {
      condition: 'a rule that tightens no rule the book holds',
      found: [],
      rules: {
        narrow: {
          tightens: [
            'ghost',
          ],
        },
      },
    },
    {
      condition: 'roles of one position, or a role only one rule names',
      found: [],
      rules: {
        narrow: {
          role: 'tool',
          rolePosition: 0,
          tightens: [
            'wide',
            'other',
          ],
        },
        other: {},
        wide: {
          role: 'holder',
          rolePosition: 0,
        },
      },
    },
    {
      condition: 'a rule that names no role tightens a rule that names one',
      found: [],
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {
          role: 'holder',
        },
      },
    },
    {
      condition: 'two rules of one role at no position',
      found: [],
      rules: {
        narrow: {
          role: 'tool',
          tightens: [
            'wide',
          ],
        },
        wide: {
          role: 'tool',
        },
      },
    },
    {
      condition: 'two rules of the should level',
      found: [],
      rules: {
        narrow: {
          level: Level.Should,
          tightens: [
            'wide',
          ],
        },
        wide: {
          level: Level.Should,
        },
      },
    },
    {
      condition: 'a rule tightens one that tightens a rule the book lacks',
      found: [],
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {
          about: 'tool',
          tightens: [
            'ghost',
          ],
        },
      },
    },
    {
      condition: 'a rule that names no concept and no fact type tightens a rule of others',
      found: [],
      rules: {
        narrow: {
          about: undefined,
          factType: undefined,
          tightens: [
            'wide',
          ],
        },
        wide: {
          about: 'fork',
          factType: 'uses',
        },
      },
    },
    {
      condition: 'a rule tightens a rule that names no concept and no fact type',
      found: [],
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {
          about: undefined,
          factType: undefined,
        },
      },
    },
    {
      condition: 'two rules that tighten each other',
      found: [
        [
          FindingCode.Cycle,
          'narrow',
          'wide',
        ],
        [
          FindingCode.Cycle,
          'wide',
          'narrow',
        ],
      ],
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {
          tightens: [
            'narrow',
          ],
        },
      },
    },
    {
      condition: 'other roles at no position',
      found: [
        [
          FindingCode.RoleDiffers,
          'narrow',
          'wide',
          'tool',
          'holder',
        ],
      ],
      rules: {
        narrow: {
          role: 'tool',
          tightens: [
            'wide',
          ],
        },
        wide: {
          role: 'holder',
        },
      },
    },
    {
      condition: 'other roles at other positions',
      found: [
        [
          FindingCode.RoleDiffers,
          'narrow',
          'wide',
          'tool',
          'holder',
        ],
      ],
      rules: {
        narrow: {
          role: 'tool',
          rolePosition: 0,
          tightens: [
            'wide',
          ],
        },
        wide: {
          role: 'holder',
          rolePosition: 1,
        },
      },
    },
    {
      condition: 'another role, a weaker level, another fact type and a concept of no kind',
      found: [
        [
          FindingCode.RoleDiffers,
          'narrow',
          'wide',
          'tool',
          'holder',
        ],
        [
          FindingCode.LevelWeaker,
          'narrow',
          'wide',
        ],
        [
          FindingCode.FactTypeDiffers,
          'narrow',
          'wide',
          'holds',
          'uses',
        ],
        [
          FindingCode.ConceptNotKind,
          'narrow',
          'wide',
          'spoon',
          'fork',
        ],
      ],
      rules: {
        narrow: {
          level: Level.Should,
          role: 'tool',
          tightens: [
            'wide',
          ],
        },
        wide: {
          about: 'fork',
          factType: 'uses',
          level: Level.Must,
          role: 'holder',
          rolePosition: 1,
        },
      },
    },
  ])('should find $found when $condition', ({ found, rules }) => {
    // Arrange
    const contents = buildRulesContents({
      placed: inCore,
      rules,
    });

    // Act
    const findings = listTighteningFindings(contents);

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });

  it("should find each chapter of its target's place that the rule's conditions lack", () => {
    // Arrange
    const contents = buildRulesContents({
      placed: {
        narrow: buildPlaced('core'),
        wide: buildPlaced('python', [
          'web',
          'core',
        ]),
      },
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {},
      },
    });

    // Act
    const findings = listTighteningFindings(contents);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WhenWider,
        'narrow',
        'wide',
        'python',
      ],
      [
        FindingCode.WhenWider,
        'narrow',
        'wide',
        'web',
      ],
    ]);
  });

  it("should find a chapter of its target's place once when the target's with names its home too", () => {
    // Arrange
    const contents = buildRulesContents({
      placed: {
        narrow: buildPlaced('core'),
        wide: buildPlaced('python', [
          'python',
        ]),
      },
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {},
      },
    });

    // Act
    const findings = listTighteningFindings(contents);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WhenWider,
        'narrow',
        'wide',
        'python',
      ],
    ]);
  });

  it('should find no wider chapter of a rule the book places nowhere', () => {
    // Arrange
    const contents = buildRulesContents({
      placed: {
        wide: buildPlaced('python'),
      },
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {},
      },
    });

    // Act
    const findings = listTighteningFindings(contents);

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listTightensScopeFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly placed: Readonly<Record<string, Omit<RecordOf, 'id'>>>;
  }>([
    {
      condition: 'its target lies in its scope',
      found: [],
      placed: {
        narrow: buildPlaced('typescript'),
        wide: buildPlaced('javascript'),
      },
    },
    {
      condition: 'the rule is placed nowhere',
      found: [],
      placed: {
        wide: buildPlaced('python'),
      },
    },
    {
      condition: 'its target is placed nowhere',
      found: [],
      placed: {
        narrow: buildPlaced('core'),
      },
    },
    {
      condition: 'its target lies in a chapter it does not see',
      found: [
        [
          FindingCode.TightensOutsideScope,
          'narrow',
          'wide',
          'python',
        ],
      ],
      placed: {
        narrow: buildPlaced('javascript'),
        wide: buildPlaced('python'),
      },
    },
  ])('should find $found when $condition', ({ found, placed }) => {
    // Arrange
    const contents = buildRulesContents({
      placed,
      rules: {
        narrow: {
          tightens: [
            'wide',
          ],
        },
        wide: {},
      },
    });

    // Act
    const findings = listTightensScopeFindings(contents);

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });
});
