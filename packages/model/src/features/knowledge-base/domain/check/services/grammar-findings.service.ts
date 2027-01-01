import { ReadBook } from '../../book/value-objects';
import { MarkerForm } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import type { GrammarQuestion, GrammarReading, MarkerRecord } from '../../marker/value-objects';
import { GrammarStatus } from '../../marker/value-objects';
import { RecordId } from '../../record/value-objects';

interface AskedGrammar {
  readonly question: GrammarQuestion;
  readonly subject: string;
}

const listNamedGrammars = (markers: readonly MarkerRecord[]): ReadonlySet<string> =>
  new Set(
    markers
      .map(({ pattern }) => pattern)
      .filter((pattern) => pattern?.form === MarkerForm.TreeSitter)
      .flatMap(({ grammars }) => grammars),
  );

// Why: a grammar no marker reads is asked of too, with nothing to run,
// so a book learns of a file it cannot use before a marker needs it;
// another book's is its author's to mend, and is told only where a marker here reads by it.
const listAskedGrammars = (read: ReadBook): readonly AskedGrammar[] => {
  const named = listNamedGrammars(ReadBook.listOwnMarkers(read));

  return [
    ...read.grammars,
  ].flatMap(([grammar, { path, wasm }]) => {
    const isOwn = !RecordId.checkIsQualified(grammar);

    return isOwn || named.has(grammar)
      ? [
          {
            question: {
              grammar,
              queries: [],
              texts: [],
              wasm,
            },
            subject: isOwn ? path : grammar,
          },
        ]
      : [];
  });
};

interface ReadGrammar {
  readonly reading: GrammarReading;
  readonly subject: string;
}

const listGrammarFindings = (grammars: readonly ReadGrammar[]): readonly Finding[] =>
  grammars.flatMap(({ reading, subject }) =>
    reading.status === GrammarStatus.Refused
      ? [
          createFinding(LawFamily.Books, FindingCode.GrammarRefused, {
            detail: [
              reading.refusal,
            ],
            subject,
          }),
        ]
      : [],
  );

export { listAskedGrammars, listGrammarFindings };
