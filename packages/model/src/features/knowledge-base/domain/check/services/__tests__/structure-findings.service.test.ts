import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import {
  buildChapter,
  buildRule,
  buildSet,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { BookWords } from '../../../vocabulary/value-objects';
import { listStructureFindings } from '../structure-findings.service';
import { listWordingFindings } from '../wording-findings.service';

const listStructure = (read: ReadBook): readonly Finding[] => {
  const values = BookValues.create(read);

  return listStructureFindings(read, {
    references: listWordingFindings(read, BookWords.create(read, values)).references,
    values,
  });
};

describe('listStructureFindings', () => {
  it('should find nothing in a book whose records keep every law', () => {
    // Act
    const findings = listStructure(readStdWith());

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find each reference to a record the book does not hold naming nothing, under the law of what it names', () => {
    // Act
    const findings = listStructure(
      readStdWith({
        'core/_code/rules/keep-ghostly.md': buildRule({
          concept: 'ghost',
          level: 'should',
          statement: `Every **function** reads ${writeVariable('parameter.ghost-limit')}.`,
          tightens: 'ghost-rule',
        }),
        'languages/@python/chapter.yaml': buildChapter(
          {
            'ghost-word': buildSet('Boo'),
            'max-lines': buildSet(50),
            'suffix-word': buildSet('Exc', [
              'module',
            ]),
          },
          [
            'ghost',
          ],
        ),
      }),
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.NamesNothing,
        detail: [
          'chapter',
          'requires',
          'ghost',
        ],
        family: LawFamily.Dependencies,
        subject: 'python',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'chapter',
          'sets',
          'ghost-word',
        ],
        family: LawFamily.Values,
        subject: 'python',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'rule',
          'about',
          'ghost',
        ],
        family: LawFamily.Terms,
        subject: 'keep-ghostly',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'rule',
          'tightens',
          'ghost-rule',
        ],
        family: LawFamily.Names,
        subject: 'keep-ghostly',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'rule',
          'statement',
          'ghost-limit',
        ],
        family: LawFamily.Parameters,
        subject: 'keep-ghostly',
      },
    ]);
  });

  it('should find each value set that its tightening leaves without effect', () => {
    // Act
    const findings = listStructure(
      readStdWith({
        'languages/@python/chapter.yaml': buildChapter({
          'max-lines': buildSet(150),
          'suffix-word': buildSet('Exc', [
            'module',
          ]),
        }),
      }),
    );

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.SetWithoutEffect,
        detail: [
          'max-lines',
          FindingReason.Default,
        ],
        family: LawFamily.Values,
        subject: 'python',
      },
    ]);
  });
});
