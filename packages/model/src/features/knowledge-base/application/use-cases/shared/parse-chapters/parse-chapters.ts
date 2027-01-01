import { ChapterId } from '../../../../domain/shelf/value-objects';
import type { InputProblem } from '../parsed-input';
import { InputProblemCode } from '../parsed-input';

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

export { parseChapters };
