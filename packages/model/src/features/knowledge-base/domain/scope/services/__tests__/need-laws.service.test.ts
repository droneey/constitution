import { describe, expect, it } from 'bun:test';

import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import type { RuleTerms } from '../../../vocabulary/value-objects';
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

const noTerms: RuleTerms = {
  admitted: [],
  ambiguous: [],
  exempts: new Set(),
  nothing: [],
  outside: [],
  terms: [],
  unmarked: [],
  uses: new Set(),
};

const codeReadWithReactAndVue = {
  ...findConcept('code'),
  with: [
    'react',
    'vue',
  ],
};

const sayItReadWithReact = {
  ...findRule('say-it'),
  with: [
    'react',
  ],
};

describe('listNeedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly factTypes: readonly FactTypeRecord[];
    readonly found: {
      readonly findings: readonly Finding[];
      readonly notes: readonly Finding[];
    };
    readonly reading: Omit<NeedsReading, 'chapters' | 'factTypes'>;
  }>([
    {
      condition: 'when a rule uses a concept that needs none of the chapters it is read with',
      factTypes: [],
      found: {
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
      },
      reading: {
        definitions: [],
        ruleTerms: [
          {
            rule: findRule('keep-it'),
            terms: {
              ...noTerms,
              uses: new Set([
                'code',
              ]),
            },
          },
        ],
      },
    },
    {
      condition: 'when a rule uses a concept that needs every chapter it is read with',
      factTypes: [],
      found: {
        findings: [],
        notes: [],
      },
      reading: {
        definitions: [],
        ruleTerms: [
          {
            rule: findRule('keep-it'),
            terms: {
              ...noTerms,
              uses: new Set([
                'hook',
              ]),
            },
          },
        ],
      },
    },
    {
      condition: 'when a rule about no concept is read with a chapter',
      factTypes: [],
      found: {
        findings: [
          {
            code: FindingCode.WithNotNeeded,
            detail: [
              'react',
            ],
            family: LawFamily.With,
            subject: 'say-it',
          },
        ],
        notes: [],
      },
      reading: {
        definitions: [],
        ruleTerms: [
          {
            rule: sayItReadWithReact,
            terms: noTerms,
          },
        ],
      },
    },
    {
      condition: 'when a rule names nothing but is about a concept of the chapter it is read with',
      factTypes: [],
      found: {
        findings: [],
        notes: [],
      },
      reading: {
        definitions: [],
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
            terms: noTerms,
          },
        ],
      },
    },
    {
      condition: 'when a definition names no concept of a chapter its concept is read with',
      factTypes: [],
      found: {
        findings: [
          {
            code: FindingCode.WithNotNeeded,
            detail: [
              'react',
            ],
            family: LawFamily.With,
            subject: 'code',
          },
        ],
        notes: [
          {
            code: FindingCode.WithNeedUnread,
            detail: [
              'vue',
            ],
            family: LawFamily.With,
            subject: 'code',
          },
        ],
      },
      reading: {
        definitions: [
          {
            concept: codeReadWithReactAndVue,
            terms: {
              names: new Set(),
            },
          },
        ],
        ruleTerms: [],
      },
    },
    {
      condition: 'when a definition names a concept of that chapter',
      factTypes: [],
      found: {
        findings: [],
        notes: [
          {
            code: FindingCode.WithNeedUnread,
            detail: [
              'vue',
            ],
            family: LawFamily.With,
            subject: 'code',
          },
        ],
      },
      reading: {
        definitions: [
          {
            concept: codeReadWithReactAndVue,
            terms: {
              names: new Set([
                'component',
              ]),
            },
          },
        ],
        ruleTerms: [],
      },
    },
    {
      condition: 'when a fact type is read with a chapter its roles show no concept of',
      factTypes: [
        findFactType('renders'),
      ],
      found: {
        findings: [],
        notes: [
          {
            code: FindingCode.WithNeedUnread,
            detail: [
              'vue',
            ],
            family: LawFamily.With,
            subject: 'renders',
          },
        ],
      },
      reading: {
        definitions: [],
        ruleTerms: [],
      },
    },
  ])(
    'should find what each record is read with that its needs do not give $condition',
    ({ factTypes, found, reading }) => {
      // Act
      const needs = listNeedFindings(
        scopeWords,
        {
          ...reading,
          chapters: scopeChapters,
          factTypes: scopeFactTypes,
        },
        factTypes,
      );

      // Assert
      expect(needs).toStrictEqual(found);
    },
  );
});
