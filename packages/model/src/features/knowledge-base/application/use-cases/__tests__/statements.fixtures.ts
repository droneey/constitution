import { ParameterStatus } from '../../../domain/parameter/value-objects';
import { buildNumber } from '../../../domain/parameter/value-objects/__tests__/parameter.fixtures';
import type { InlinePart, Statement, StatementPart } from '../../../domain/statement/services';
import { StatementStatus } from '../../../domain/statement/services';
import { PartKind } from '../../../domain/statement/value-objects';
import {
  buildCodePart,
  buildTextPart,
} from '../../../domain/statement/value-objects/__tests__/statement-parts.fixtures';

const buildTerm = (id: string): StatementPart => ({
  concepts: [
    `mark/${id}`,
  ],
  kind: PartKind.Term,
  written: id,
});

// Why: the statement of the mark book's rule `code-kept`, with the width in force.
const buildCodeKept = (width: number): Statement => {
  const widthPart: InlinePart = {
    inForce: {
      status: ParameterStatus.Known,
      values: [
        buildNumber(width),
      ],
    },
    kind: PartKind.Parameter,
    parameter: 'width',
  };

  return {
    demand: [
      buildTextPart('Every '),
      buildTerm('code'),
      buildTextPart(' is kept under '),
      buildCodePart<InlinePart>(widthPart, buildTextPart('/')),
      buildTextPart(' by '),
      buildCodePart(widthPart),
      buildTextPart('. '),
    ],
    exempt: [
      buildTerm('manifest'),
      buildTextPart('.'),
    ],
    status: StatementStatus.Read,
  };
};

export { buildCodeKept };
