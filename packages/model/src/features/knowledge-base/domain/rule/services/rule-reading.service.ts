import { checkFields } from '../../document/services';
import type { Built, KeptEntry } from '../../document/value-objects';
import { RecordField, RecordShape, YamlValue } from '../../document/value-objects';
import type { Level, RuleFileParts, RuleRecord } from '../value-objects';
import { Level as Levels } from '../value-objects';

const ruleEnums: ReadonlyMap<RecordField, ReadonlySet<string>> = new Map([
  [
    RecordField.Level,
    new Set<string>(Object.values(Levels)),
  ],
]);

const buildRule = (entry: KeptEntry, parts: RuleFileParts): Built<RuleRecord> => {
  const about =
    YamlValue.readAsMap(entry.fields.get(RecordField.About)) ?? new Map<string, YamlValue>();
  const level: Level | undefined = YamlValue.findEnum(
    entry.fields.get(RecordField.Level),
    Object.values(Levels),
  );

  return {
    findings: checkFields(RecordShape.Rule, {
      enums: ruleEnums,
      fields: entry.fields,
      subject: entry.id,
    }),
    record: {
      about: {
        concept: YamlValue.readAsText(about.get(RecordField.Concept)),
        role: YamlValue.readAsText(about.get(RecordField.Role)),
      },
      examples: parts.examples,
      factType: YamlValue.readAsText(entry.fields.get(RecordField.FactType)),
      id: entry.id,
      level,
      place: entry.place,
      statement: parts.statement,
      tightens: YamlValue.readAsText(entry.fields.get(RecordField.Tightens)),
      why: parts.why,
      with: YamlValue.listTexts(entry.fields.get(RecordField.With)),
    },
  };
};

export { buildRule };
