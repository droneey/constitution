import type { Finding } from '../../finding/value-objects';
import { FindingCode } from '../../finding/value-objects';
import type { Place } from '../../record/value-objects';
import type { Fields } from './fields.value-object';
import { createRecordFinding } from './fields.value-object';
import { RecordField } from './record-shape.value-object';
import { YamlValue } from './yaml-value.value-object';

interface Entry {
  readonly fields: Fields;
  readonly place: Place;
  readonly where: string;
}

interface KeptEntry extends Entry {
  readonly id: string;
}

interface EntriesAt {
  readonly place: Place;
  readonly where: string;
}

const listRecordEntries = (
  raw: YamlValue,
  at: EntriesAt,
): {
  readonly entries: readonly Entry[];
  readonly findings: readonly Finding[];
} => {
  if (raw === undefined) {
    return {
      entries: [],
      findings: [],
    };
  }

  if (!Array.isArray(raw)) {
    return {
      entries: [],
      findings: [
        createRecordFinding(FindingCode.NotList, at.where, YamlValue.listKind(raw)),
      ],
    };
  }

  const entries: Entry[] = [];
  const findings: Finding[] = [];

  raw.forEach((member: YamlValue, index) => {
    const where = `${at.where}#${index + 1}`;

    if (YamlValue.checkIsMap(member)) {
      entries.push({
        fields: member,
        place: at.place,
        where,
      });
    } else {
      findings.push(createRecordFinding(FindingCode.NotRecord, where, YamlValue.listKind(member)));
    }
  });

  return {
    entries,
    findings,
  };
};

const keepById = <
  TEntry extends Entry & {
    readonly id: YamlValue;
  },
>(
  entries: readonly TEntry[],
): {
  readonly findings: readonly Finding[];
  readonly kept: readonly (TEntry & KeptEntry)[];
} => {
  const ids = new Set<string>();
  const findings: Finding[] = [];
  const kept: (TEntry & KeptEntry)[] = [];

  for (const entry of entries) {
    const { id } = entry;

    if (typeof id !== 'string') {
      findings.push(
        createRecordFinding(FindingCode.MissingField, entry.where, [
          RecordField.Id,
        ]),
      );
    } else if (ids.has(id)) {
      findings.push(
        createRecordFinding(FindingCode.DuplicateId, id, [
          entry.where,
        ]),
      );
    } else {
      ids.add(id);
      kept.push({
        ...entry,
        id,
      });
    }
  }

  return {
    findings,
    kept,
  };
};

export type { Entry, KeptEntry };
export { keepById, listRecordEntries };
