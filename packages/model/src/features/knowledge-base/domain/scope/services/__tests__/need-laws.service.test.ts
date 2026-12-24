import { describe, expect, it } from 'bun:test';

import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildRuleTerms } from '../../../vocabulary/value-objects/__tests__/vocabulary.fixtures';
import { listNeedFindings } from '../need-laws.service';
import {
  findConcept,
  findFactType,
  findRule,
  scopeChapters,
  scopeFactTypes,
  scopeWords,
} from './with-laws.fixtures';

type NeedsReading = Parameters<typeof listNeedFindings>[1];

const buildNotNeeded = prepareFinding(LawFamily.With, FindingCode.WithNotNeeded);

const buildUnread = prepareFinding(LawFamily.With, FindingCode.WithNeedUnread);

const buildKeepItUsing = (concept: string): NeedsReading['ruleTerms'][number] => ({
  rule: findRule('keep-it'),
  terms: buildRuleTerms({
    uses: new Set([
      concept,
    ]),
  }),
});

const buildCodeNaming = (...names: readonly string[]): NeedsReading['definitions'][number] => ({
  concept: {
    ...findConcept('code'),
    with: [
      'react',
      'vue',
    ],
  },
  terms: {
    names: new Set(names),
  },
});

describe('listNeedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly definitions?: NeedsReading['definitions'];
    readonly factTypes?: readonly FactTypeRecord[];
    readonly findings: readonly Finding[];
    readonly notes: readonly Finding[];
    readonly ruleTerms?: NeedsReading['ruleTerms'];
  }>([
    {
      condition: 'a rule uses a concept that needs none of the chapters it is read with',
      findings: [
        buildNotNeeded('keep-it', 'react'),
      ],
      notes: [
        buildUnread('keep-it', 'vue'),
        buildUnread('keep-it', 'python'),
      ],
      ruleTerms: [
        buildKeepItUsing('code'),
      ],
    },
    {
      condition: 'a rule uses a concept that needs every chapter it is read with',
      findings: [],
      notes: [],
      ruleTerms: [
        buildKeepItUsing('hook'),
      ],
    },
    {
      condition: 'a rule about no concept is read with a chapter',
      findings: [
        buildNotNeeded('say-it', 'react'),
      ],
      notes: [],
      ruleTerms: [
        {
          rule: {
            ...findRule('say-it'),
            with: [
              'react',
            ],
          },
          terms: buildRuleTerms(),
        },
      ],
    },
    {
      condition: 'a rule names nothing but is about a concept of the chapter it is read with',
      findings: [],
      notes: [],
      ruleTerms: [
        {
          rule: {
            ...findRule('name-it'),
            factType: undefined,
            tightens: undefined,
            with: [
              'react',
            ],
          },
          terms: buildRuleTerms(),
        },
      ],
    },
    {
      condition: 'a definition names no concept of a chapter its concept is read with',
      definitions: [
        buildCodeNaming(),
      ],
      findings: [
        buildNotNeeded('code', 'react'),
      ],
      notes: [
        buildUnread('code', 'vue'),
      ],
    },
    {
      condition: 'a definition names a concept of that chapter',
      definitions: [
        buildCodeNaming('component'),
      ],
      findings: [],
      notes: [
        buildUnread('code', 'vue'),
      ],
    },
    {
      condition: 'a fact type is read with a chapter its roles show no concept of',
      factTypes: [
        findFactType('renders'),
      ],
      findings: [],
      notes: [
        buildUnread('renders', 'vue'),
      ],
    },
  ])(
    'should find what each record is read with that its needs do not give when $condition',
    ({ definitions = [], factTypes = [], findings, notes, ruleTerms = [] }) => {
      // Act
      const needs = listNeedFindings(
        scopeWords,
        {
          chapters: scopeChapters,
          definitions,
          factTypes: scopeFactTypes,
          ruleTerms,
        },
        factTypes,
      );

      // Assert
      expect(needs).toStrictEqual({
        findings,
        notes,
      });
    },
  );
});
