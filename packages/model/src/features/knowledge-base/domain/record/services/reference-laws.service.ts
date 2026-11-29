import type { Contents, Reference } from '../../contents/value-objects';
import { RecordKey, RecordKind, ReferenceVia } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily, writeFindingId } from '../../finding/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';

const getNothingFamily = (reference: Reference): LawFamily => {
  const isFromChapter = reference.from.kind === RecordKind.Chapter;

  switch (reference.to.kind) {
    case RecordKind.Concept:
    case RecordKind.FactType:
      return LawFamily.Terms;
    case RecordKind.Chapter:
      return isFromChapter ? LawFamily.Dependencies : LawFamily.Parameters;
    case RecordKind.Rule:
      return isFromChapter ? LawFamily.Values : LawFamily.Names;
    case RecordKind.Entry:
    case RecordKind.Marker:
    case RecordKind.Parameter:
      return isFromChapter ? LawFamily.Values : LawFamily.Parameters;
  }
};

const listNothingFindings = (contents: Contents): readonly Finding[] =>
  contents.references
    .filter((reference) => !contents.records.has(RecordKey.getName(reference.to)))
    .map((reference) =>
      createFinding(getNothingFamily(reference), FindingCode.NamesNothing, {
        detail: [
          reference.from.kind,
          reference.via,
          reference.to.id,
        ],
        subject: reference.from.id,
      }),
    );

// Why: a marker that writes no concept still names one, and names nothing.
const listConceptlessFindings = (markers: readonly MarkerRecord[]): readonly Finding[] =>
  markers
    .filter((marker) => marker.concept === undefined)
    .map((marker) =>
      createFinding(LawFamily.Terms, FindingCode.NamesNothing, {
        detail: [
          RecordKind.Marker,
          ReferenceVia.Concept,
          writeFindingId(marker.concept),
        ],
        subject: marker.id,
      }),
    );

export { listConceptlessFindings, listNothingFindings };
