import type { Finding, FindingCode } from '../../finding/value-objects';
import { createFinding, LawFamily } from '../../finding/value-objects';
import type { MarkerForm } from './record-shape.value-object';
import { MARKER_FORMS } from './record-shape.value-object';
import type { YamlMap } from './yaml-value.value-object';

type Fields = YamlMap;

const createRecordFinding = (
  code: FindingCode,
  subject: string,
  detail: readonly string[],
): Finding =>
  createFinding(LawFamily.Records, code, {
    detail,
    subject,
  });

const listWrittenForms = (fields: Fields): readonly MarkerForm[] =>
  MARKER_FORMS.filter((form) => fields.has(form));

const findMarkerForm = (fields: Fields): MarkerForm | undefined => {
  const [written, ...others] = Fields.listWrittenForms(fields);

  return others.length === 0 ? written : undefined;
};

interface Built<T> {
  readonly findings: readonly Finding[];
  readonly record: T;
}

const Fields = {
  checkHasExactly: (fields: Fields, keys: readonly string[]): boolean =>
    fields.size === keys.length && keys.every((key) => fields.has(key)),
  findMarkerForm,
  listWrittenForms,
};

export type { Built };
export { createRecordFinding, Fields };
