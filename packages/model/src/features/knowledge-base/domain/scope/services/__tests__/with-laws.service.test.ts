import { describe, expect, it } from 'bun:test';

import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { ChapterWords } from '../../../vocabulary/value-objects';
import {
  listConceptNeeds,
  listFactTypeNeeds,
  listRuleNeeds,
  listSpecificChapterFindings,
  listWithNeedFindings,
} from '../with-laws.service';
import {
  findConcept,
  findFactType,
  findRule,
  scopeBook,
  scopeChapters,
  scopeFactTypes,
  scopeRules,
  scopeWords,
} from './with-laws.fixtures';

describe('listWithNeedFindings', () => {
  it('should find each chapter a record is read with that none of its needs gives and a concept of it shows, and note the rest', () => {
    // Act
    const found = listWithNeedFindings(scopeWords, [
      {
        needs: new Set([
          'javascript',
        ]),
        record: findRule('keep-it'),
      },
    ]);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.WithNotNeeded,
          detail: [
            'react',
          ],
          family: LawFamily.With,
          subject: 'keep-it',
        },
      ],
      notes: [
        {
          code: FindingCode.WithNeedUnread,
          detail: [
            'vue',
          ],
          family: LawFamily.With,
          subject: 'keep-it',
        },
        {
          code: FindingCode.WithNeedUnread,
          detail: [
            'python',
          ],
          family: LawFamily.With,
          subject: 'keep-it',
        },
      ],
    });
  });

  it('should find nothing of a chapter a need gives, itself or through what it requires', () => {
    // Act
    const found = listWithNeedFindings(scopeWords, [
      {
        needs: new Set([
          'react',
        ]),
        record: {
          ...findRule('keep-it'),
          with: [
            'react',
            'javascript',
          ],
        },
      },
    ]);

    // Assert
    expect(found).toStrictEqual({
      findings: [],
      notes: [],
    });
  });

  it('should note a chapter that core is said to need, for core gives no other chapter', () => {
    // Act
    const found = listWithNeedFindings(scopeWords, [
      {
        needs: new Set([
          'core',
        ]),
        record: findConcept('hook'),
      },
    ]);

    // Assert
    expect(found.notes.map((note) => note.detail)).toStrictEqual([
      [
        'vue',
      ],
      [
        'python',
      ],
    ]);
  });

  it('should find nothing of core when core is said to need it', () => {
    // Act
    const found = listWithNeedFindings(scopeWords, [
      {
        needs: new Set([
          'core',
        ]),
        record: {
          ...findRule('keep-it'),
          with: [
            'core',
            'react',
          ],
        },
      },
    ]);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.WithNotNeeded,
          detail: [
            'react',
          ],
          family: LawFamily.With,
          subject: 'keep-it',
        },
      ],
      notes: [],
    });
  });
});

describe('listRuleNeeds', () => {
  it.each<{
    readonly condition: string;
    readonly named: readonly string[];
    readonly needs: readonly string[];
    readonly rule: string;
  }>([
    {
      condition: 'when it is about a concept of core and its text mentions a chapter',
      named: [
        'code',
        'hook',
      ],
      needs: [
        'vue',
        'python',
        'react',
        'javascript',
        'core',
      ],
      rule: 'keep-it',
    },
    {
      condition: 'when it tightens a rule and its fact type is read with another chapter',
      named: [
        'widget',
        'hook',
      ],
      needs: [
        'vue',
        'python',
        'react',
        'javascript',
        'core',
        'ghost',
      ],
      rule: 'name-it',
    },
    {
      condition: 'when it is about no concept and tightens a rule the book lacks',
      named: [
        'hook',
      ],
      needs: [
        'vue',
        'python',
        'react',
        'javascript',
      ],
      rule: 'say-it',
    },
  ])(
    'should need for a rule the chapters of what it names, its fact type, the rule it tightens and the chapters it mentions $condition',
    ({ named, needs, rule }) => {
      // Arrange
      const record = findRule(rule);

      // Act
      const listed = listRuleNeeds(scopeWords, {
        chapters: scopeChapters,
        factTypes: scopeFactTypes,
        named: new Set(named),
        rule: record,
        rules: scopeRules,
      });

      // Assert
      expect(listed).toStrictEqual(new Set(needs));
    },
  );

  it('should need for a rule that names nothing the chapters its fact type and the concepts of its roles lie in', () => {
    // Act
    const listed = listRuleNeeds(scopeWords, {
      chapters: scopeChapters,
      factTypes: scopeFactTypes,
      named: new Set(),
      rule: {
        ...findRule('say-it'),
        factType: 'renders',
      },
      rules: scopeRules,
    });

    // Assert
    expect(listed).toStrictEqual(
      new Set([
        'react',
        'vue',
        'javascript',
      ]),
    );
  });
});

describe('listConceptNeeds', () => {
  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly needs: readonly string[];
  }>([
    {
      concept: 'code',
      condition: 'when it has no genus or whole and a concept of another chapter defines it',
      needs: [
        'react',
        'javascript',
      ],
    },
    {
      concept: 'hook',
      condition: 'when it is read with chapters and is part of a concept the book lacks',
      needs: [
        'react',
        'javascript',
        'vue',
        'python',
      ],
    },
    {
      concept: 'widget',
      condition: 'when its genus and its whole lie in other chapters',
      needs: [
        'react',
        'javascript',
        'vue',
        'python',
      ],
    },
  ])(
    'should need for a concept the chapters of its genus, wholes and defining concepts, and those its definition writes $condition',
    ({ concept, needs }) => {
      // Act
      const listed = listConceptNeeds(scopeWords, {
        chapters: scopeChapters,
        concept: findConcept(concept),
        defines: new Set([
          'component',
        ]),
      });

      // Assert
      expect(listed).toStrictEqual(new Set(needs));
    },
  );
});

describe('listConceptNeeds of a concept no definition names', () => {
  it('should need the chapters of its genus and its wholes', () => {
    // Act
    const listed = listConceptNeeds(scopeWords, {
      chapters: scopeChapters,
      concept: findConcept('widget'),
      defines: new Set(),
    });

    // Assert
    expect(listed).toStrictEqual(
      new Set([
        'react',
        'javascript',
        'vue',
        'python',
      ]),
    );
  });
});

describe('listFactTypeNeeds', () => {
  it.each<{
    readonly condition: string;
    readonly factType: string;
    readonly needs: readonly string[];
  }>([
    {
      condition: 'when its roles play concepts of core',
      factType: 'calls',
      needs: [],
    },
    {
      condition: 'when its role plays a concept of another chapter',
      factType: 'renders',
      needs: [
        'react',
        'javascript',
      ],
    },
  ])(
    'should need for a fact type the chapters of the concepts its roles play $condition',
    ({ factType, needs }) => {
      // Act
      const listed = listFactTypeNeeds(scopeWords, findFactType(factType));

      // Assert
      expect(listed).toStrictEqual(new Set(needs));
    },
  );
});

describe('listSpecificChapterFindings', () => {
  it('should find each text of a rule that names a more specific chapter it is not read with', () => {
    // Act
    const findings = listSpecificChapterFindings(scopeWords, scopeChapters, scopeBook.rules);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.NamesSpecificChapter,
        detail: [
          'python',
          'statement',
        ],
        family: LawFamily.Scope,
        subject: 'name-it',
      },
    ]);
  });

  it('should find the why and the examples of a rule that name a more specific chapter, one with a hyphen among them, and not a statement that writes it as a word', () => {
    // Arrange
    const chapters = ChapterWords.create(
      [
        'python',
        'web-http',
      ],
      {
        index: scopeWords.index,
        rules: [],
      },
    );

    // Act
    const findings = listSpecificChapterFindings(
      {
        ...scopeWords,
        shelf,
      },
      chapters,
      [
        {
          ...findRule('say-it'),
          examples: 'As Python does.',
          statement: 'Say it as python says it.',
          why: 'Web HTTP says so.',
        },
      ],
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.NamesSpecificChapter,
        detail: [
          'python',
          'examples',
        ],
        family: LawFamily.Scope,
        subject: 'say-it',
      },
      {
        code: FindingCode.NamesSpecificChapter,
        detail: [
          'web-http',
          'why',
        ],
        family: LawFamily.Scope,
        subject: 'say-it',
      },
    ]);
  });
});
