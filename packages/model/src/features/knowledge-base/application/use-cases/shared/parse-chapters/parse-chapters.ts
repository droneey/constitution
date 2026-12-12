import { ChapterId } from '../../../../domain/shelf/value-objects';

/**
 * What is wrong with a field of an operation's input,
 * each member's value the code a problem carries.
 */
enum InputProblemCode {
  DeclarationNotRecord = 'declaration-not-record',
  DeclarationUnreadable = 'declaration-unreadable',
  EmptyChapterId = 'empty-chapter-id',
  FolderNotRelative = 'folder-not-relative',
  FolderTwice = 'folder-twice',
  RootUnitMissing = 'root-unit-missing',
}

/** A problem of an operation's input: the path of the field it is in, and what is wrong there. */
interface InputProblem {
  readonly path: string;
  readonly problem: InputProblemCode;
}

/** Which side of {@link ParsedInput} an answer is. */
enum InputStatus {
  Parsed = 'parsed',
  Refused = 'refused',
}

/** An operation's input refused, with every problem that refused it. */
interface InputRefusal {
  readonly problems: readonly InputProblem[];
  readonly status: InputStatus.Refused;
}

/** An operation's input parsed, or every problem that refused it. */
type ParsedInput<TInput> =
  | InputRefusal
  | {
      readonly input: TInput;
      readonly status: InputStatus.Parsed;
    };

interface ParsedChapters {
  readonly chapters: readonly ChapterId[];
  readonly problems: readonly InputProblem[];
}

const parseChapters = (field: string, texts: readonly string[]): ParsedChapters => ({
  chapters: ChapterId.readAll(texts),
  problems: texts.flatMap((text, index) =>
    ChapterId.read(text) === undefined
      ? [
          {
            path: `${field}[${index + 1}]`,
            problem: InputProblemCode.EmptyChapterId,
          },
        ]
      : [],
  ),
});

export type { InputProblem, InputRefusal, ParsedInput };
export { InputProblemCode, InputStatus, parseChapters };
