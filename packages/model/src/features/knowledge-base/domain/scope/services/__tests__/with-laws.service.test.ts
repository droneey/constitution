import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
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

const buildNotNeeded = prepareFinding(LawFamily.With, FindingCode.WithNotNeeded);

const buildUnread = prepareFinding(LawFamily.With, FindingCode.WithNeedUnread);

const buildNamesSpecific = prepareFinding(LawFamily.Scope, FindingCode.NamesSpecificChapter);

describe('listWithNeedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly needs: string;
    readonly notes: readonly Finding[];
    readonly with: readonly string[];
  }>([
    {
      condition: 'no need gives them, those no concept it sees shows noted',
      findings: [
        buildNotNeeded('keep-it', 'react'),
      ],
      needs: 'javascript',
      notes: [
        buildUnread('keep-it', 'vue'),
        buildUnread('keep-it', 'python'),
      ],
      with: [
        'react',
        'vue',
        'python',
        'ghost',
      ],
    },
    {
      condition: 'a need gives them, itself or through what it requires',
      findings: [],
      needs: 'react',
      notes: [],
      with: [
        'react',
        'javascript',
      ],
    },
    {
      condition: 'core is the need, which gives itself and no other chapter',
      findings: [
        buildNotNeeded('keep-it', 'react'),
      ],
      needs: 'core',
      notes: [
        buildUnread('keep-it', 'vue'),
      ],
      with: [
        'core',
        'react',
        'vue',
      ],
    },
  ])(
    'should find each chapter a record is read with that none of its needs gives when $condition',
    ({ findings, needs, notes, with: withChapters }) => {
      // Act
      const found = listWithNeedFindings(scopeWords, [
        {
          needs: new Set([
            needs,
          ]),
          record: {
            ...findRule('keep-it'),
            with: withChapters,
          },
        },
      ]);

      // Assert
      expect(found).toStrictEqual({
        findings,
        notes,
      });
    },
  );
});

describe('listRuleNeeds', () => {
  it.each<{
    readonly condition: string;
    readonly named: readonly string[];
    readonly needs: readonly string[];
    readonly rule: string;
  }>([
    {
      condition: 'it is about a concept of core and its text mentions a chapter',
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
      condition: 'it tightens a rule and its fact type is read with another chapter',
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
      condition: 'it is about no concept and tightens a rule the book lacks',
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
    'should need for a rule the chapters of what it names, its fact type, the rule it tightens and the chapters it mentions when $condition',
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
    readonly defines?: readonly string[];
    readonly needs: readonly string[];
  }>([
    {
      concept: 'code',
      condition: 'it has no genus or whole and a concept of another chapter defines it',
      needs: [
        'react',
        'javascript',
      ],
    },
    {
      concept: 'hook',
      condition: 'it is read with chapters and is part of a concept the book lacks',
      needs: [
        'react',
        'javascript',
        'vue',
        'python',
      ],
    },
    {
      concept: 'widget',
      condition:
        'its genus and its whole lie in other chapters and its definition names no concept',
      defines: [],
      needs: [
        'react',
        'javascript',
        'vue',
        'python',
      ],
    },
  ])(
    'should need for a concept the chapters of its genus, wholes and defining concepts, and those its definition writes when $condition',
    ({
      concept,
      defines = [
        'component',
      ],
      needs,
    }) => {
      // Act
      const listed = listConceptNeeds(scopeWords, {
        chapters: scopeChapters,
        concept: findConcept(concept),
        defines: new Set(defines),
      });

      // Assert
      expect(listed).toStrictEqual(new Set(needs));
    },
  );
});

describe('listFactTypeNeeds', () => {
  it.each<{
    readonly condition: string;
    readonly factType: string;
    readonly needs: readonly string[];
  }>([
    {
      condition: 'its roles play concepts of core',
      factType: 'calls',
      needs: [],
    },
    {
      condition: 'its role plays a concept of another chapter',
      factType: 'renders',
      needs: [
        'react',
        'javascript',
      ],
    },
  ])(
    'should need for a fact type the chapters of the concepts its roles play when $condition',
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
      buildNamesSpecific('name-it', 'python', 'statement'),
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
      buildNamesSpecific('say-it', 'python', 'examples'),
      buildNamesSpecific('say-it', 'web-http', 'why'),
    ]);
  });
});
