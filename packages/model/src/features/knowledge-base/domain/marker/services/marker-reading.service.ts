import { checkFields } from '../../document/services';
import type { Built, KeptEntry } from '../../document/value-objects';
import {
  createRecordFinding,
  Fields,
  MarkerForm,
  MarkNamespace,
  RecordField,
  RecordShape,
  variableMark,
  YamlValue,
} from '../../document/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import { presetsVariable } from '../../preset/value-objects';
import { requireGroup } from '../../shared/utils';
import type { MarkerPattern, MarkerRecord } from '../value-objects';

const readPattern = (fields: Fields): MarkerPattern | undefined => {
  const written = Fields.findMarkerForm(fields);

  if (written === undefined) {
    return;
  }

  const raw = fields.get(written);

  if (written === MarkerForm.Glob) {
    return {
      form: written,
      globs: YamlValue.listTexts(raw),
    };
  }

  if (written === MarkerForm.TreeSitter) {
    return {
      form: written,
      grammars: YamlValue.checkIsMap(raw) ? YamlValue.listTexts(raw.get(RecordField.Grammars)) : [],
      query: YamlValue.checkIsMap(raw)
        ? YamlValue.readAsText(raw.get(RecordField.Query))
        : undefined,
    };
  }

  return written === MarkerForm.Regex
    ? {
        form: written,
        regex: YamlValue.readAsText(raw),
      }
    : {
        form: written,
        name: YamlValue.readAsText(raw),
      };
};

const listForeignVariables = (globs: readonly string[]): readonly string[] =>
  globs.flatMap((glob) =>
    [
      ...glob.matchAll(variableMark),
    ]
      .filter((match) => {
        const namespace = requireGroup(match, 'namespace');

        return (
          namespace !== MarkNamespace.Parameter &&
          namespace !== MarkNamespace.Marker &&
          match[0] !== presetsVariable
        );
      })
      .map(([variable]) => variable),
  );

const buildMarker = (entry: KeptEntry): Built<MarkerRecord> => {
  const pattern = readPattern(entry.fields);
  const foreign = pattern?.form === MarkerForm.Glob ? listForeignVariables(pattern.globs) : [];

  return {
    findings: [
      ...checkFields(RecordShape.Marker, {
        fields: entry.fields,
        subject: entry.id,
      }),
      ...foreign.map((variable) =>
        createRecordFinding(FindingCode.BadValue, entry.id, [
          FindingReason.GlobReadsOther,
          MarkerForm.Glob,
          variable,
        ]),
      ),
    ],
    record: {
      concept: YamlValue.readAsText(entry.fields.get(RecordField.Concept)),
      fixtureCounts: {
        negatives: YamlValue.listItems(entry.fields.get(RecordField.Neg)).length,
        positives: YamlValue.listItems(entry.fields.get(RecordField.Pos)).length,
      },
      host: YamlValue.readAsText(entry.fields.get(RecordField.Host)),
      id: entry.id,
      negatives: YamlValue.listTexts(entry.fields.get(RecordField.Neg)),
      pattern,
      place: entry.place,
      positives: YamlValue.listTexts(entry.fields.get(RecordField.Pos)),
      with: YamlValue.listTexts(entry.fields.get(RecordField.With)),
    },
  };
};

export { buildMarker };
