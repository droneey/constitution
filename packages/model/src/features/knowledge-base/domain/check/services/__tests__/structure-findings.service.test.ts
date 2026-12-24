import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import {
  buildChapter,
  buildRule,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { BookWords } from '../../../vocabulary/value-objects';
import { listStructureFindings } from '../structure-findings.service';
import { listWordingFindings } from '../wording-findings.service';

const prepareNamesNothing = (family: LawFamily): ReturnType<typeof prepareFinding> =>
  prepareFinding(family, FindingCode.NamesNothing);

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
          statement: `Every **function** reads \${parameter.ghost-limit}.`,
          tightens: 'ghost-rule',
        }),
        'languages/@python/chapter.yaml': buildChapter(`
          requires: [ghost]
          sets:
            ghost-word: { value: Boo, in: [] }
            max-lines: { value: 50, in: [] }
            suffix-word: { value: Exc, in: [module] }
        `),
      }),
    );

    // Assert
    expect(findings).toStrictEqual([
      prepareNamesNothing(LawFamily.Dependencies)('python', 'chapter', 'requires', 'ghost'),
      prepareNamesNothing(LawFamily.Values)('python', 'chapter', 'sets', 'ghost-word'),
      prepareNamesNothing(LawFamily.Terms)('keep-ghostly', 'rule', 'about', 'ghost'),
      prepareNamesNothing(LawFamily.Names)('keep-ghostly', 'rule', 'tightens', 'ghost-rule'),
      prepareNamesNothing(LawFamily.Parameters)('keep-ghostly', 'rule', 'statement', 'ghost-limit'),
    ]);
  });

  it('should find each value set that its tightening leaves without effect', () => {
    // Act
    const findings = listStructure(
      readStdWith({
        'languages/@python/chapter.yaml': buildChapter(
          'sets: { max-lines: { value: 150, in: [] }, suffix-word: { value: Exc, in: [module] } }',
        ),
      }),
    );

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Values, FindingCode.SetWithoutEffect)(
        'python',
        'max-lines',
        FindingReason.Default,
      ),
    ]);
  });
});
