import type { Marking, MarkingSubject } from '../../../../domain/marker/services';
import {
  findConceptsMarking,
  readMarkingRun,
  SubjectKind,
  UnitMarking,
} from '../../../../domain/marker/services';
import { ChapterId } from '../../../../domain/shelf/value-objects';
import type { InputRefusal, ParsedInput } from '../../shared/parsed-input';
import { InputProblemCode, InputStatus } from '../../shared/parsed-input';
import { createReadUnitBooks } from '../../shared/read-unit-books';
import { createReadUnitDeclaration } from '../../shared/read-unit-declaration';
import { runTreeQueries } from '../../shared/run-tree-queries';
import type { CheckingDependencies } from '../check-book';
import type { DeclarationAndLibrary } from '../check-declaration';

/** A unit's declaration, the books it may list, and the file or event asked of. */
interface MarkingQuestion extends DeclarationAndLibrary {
  readonly subject: MarkingSubject;
}

/**
 * A marking question as its caller writes it, before {@link parseMarkingQuestion}:
 * an event's chapter unparsed.
 */
interface UnvalidatedMarkingQuestion extends DeclarationAndLibrary {
  readonly subject:
    | Extract<
        MarkingSubject,
        {
          readonly kind: SubjectKind.Path;
        }
      >
    | {
        readonly chapter: string;
        readonly kind: SubjectKind.Event;
        readonly name: string;
      };
}

/** Parses a marking question, refusing an event whose chapter's id is empty. */
const parseMarkingQuestion = (
  unvalidated: UnvalidatedMarkingQuestion,
): ParsedInput<MarkingQuestion> => {
  const { subject } = unvalidated;

  if (subject.kind === SubjectKind.Path) {
    return {
      input: {
        ...unvalidated,
        subject,
      },
      status: InputStatus.Parsed,
    };
  }

  const chapter = ChapterId.read(subject.chapter);

  return chapter === undefined
    ? {
        status: InputStatus.Refused,
        problems: [
          {
            path: 'subject.chapter',
            problem: InputProblemCode.EmptyChapterId,
          },
        ],
      }
    : {
        input: {
          ...unvalidated,
          subject: {
            ...subject,
            chapter,
          },
        },
        status: InputStatus.Parsed,
      };
};

/**
 * Finds what marks a file or an event in a unit:
 * the concepts its applying markers mark there, their genera included,
 * each with the markers that mark it, and the rules the unit binds that they bring,
 * at their levels in force. It answers `left-out` for a file the declaration's `exclude` holds,
 * and `text-needed` for a file without its text that a content marker reads;
 * called again with the text, it decides. It refuses a declaration it cannot read.
 */
const createFindConceptsMarking =
  (ports: CheckingDependencies) =>
  (input: MarkingQuestion): InputRefusal | Marking => {
    const declared = createReadUnitDeclaration(ports)('declaration', input.declaration);

    if (declared.status === InputStatus.Refused) {
      return declared;
    }

    const books = createReadUnitBooks(ports)(declared.input, input.library);
    const marking = UnitMarking.read(books.record, books.library);
    const run = readMarkingRun(marking, input.subject);

    return findConceptsMarking(
      marking,
      run,
      runTreeQueries(ports.syntaxTrees, run.queries, marking.grammars),
    );
  };

export type { MarkingQuestion, UnvalidatedMarkingQuestion };
export { createFindConceptsMarking, parseMarkingQuestion };
