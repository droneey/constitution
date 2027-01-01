import { ReadBook } from '../../book/value-objects';
import type { BookValues } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import type { JoinedBook } from '../../library/value-objects';
import { listFixtureFindings, listMarkerFindings } from '../../marker/services';
import type { TreeRun } from '../../marker/value-objects';
import { listPresetFindings } from '../../preset/services';
import { BookWords } from '../../vocabulary/value-objects';
import type { CheckFindings } from '../value-objects';
import { listStructureFindings } from './structure-findings.service';
import { listWordingFindings } from './wording-findings.service';

interface BookCheckQuestion {
  readonly trees: ReadonlyMap<string, TreeRun>;
  readonly values: BookValues;
}

const checkBook = (joined: JoinedBook, { trees, values }: BookCheckQuestion): CheckFindings => {
  const { read } = joined;
  const checkIsContext = ReadBook.createContextCheck(read);

  const checkIsOwn = (finding: Finding): boolean => !checkIsContext(finding);

  const words = BookWords.create(read, values);
  const wording = listWordingFindings(read, words);
  const presets = listPresetFindings(read, {
    references: wording.references,
    values,
    words,
  });

  return {
    findings: [
      ...read.findings,
      ...joined.findings,
      ...listFixtureFindings(values, {
        markers: read.markers,
        own: ReadBook.listOwnMarkers(read),
        trees,
      }),
      ...[
        ...listMarkerFindings(read, values),
        ...wording.findings,
        ...listStructureFindings(read, {
          references: wording.references,
          values,
        }),
        ...presets.findings,
      ].filter(checkIsOwn),
    ],
    notes: [
      ...wording.notes,
      ...presets.notes,
    ].filter(checkIsOwn),
  };
};

export { checkBook };
