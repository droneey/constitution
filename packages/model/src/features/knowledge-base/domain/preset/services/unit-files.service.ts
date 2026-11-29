import type { ReadBook } from '../../book/value-objects';
import { OverrideLevel } from '../../declaration/value-objects';
import { YamlValue } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { listDistinctFindings } from '../../finding/value-objects';
import type { UnitMarking } from '../../marker/services';
import { findUnitValueInForce } from '../../parameter/services';
import type { Value } from '../../parameter/value-objects';
import { ParameterStatus } from '../../parameter/value-objects';
import type { Join } from '../../place/value-objects';
import { createJoinView, TranslationStatus } from '../../place/value-objects';
import { RecordId } from '../../record/value-objects';
import { compareCodePoints, requireDefined } from '../../shared/utils';
import { ChapterId } from '../../shelf/value-objects';
import { UnitFolder } from '../../unit/value-objects';
import type { CopyReference, UnitFile } from '../value-objects';
import {
  FileBodyKind,
  FileKeyKind,
  PresetTag,
  readFileFormat,
  readSplice,
  splitUnitStart,
  UnitStart,
  unwrapFormat,
} from '../value-objects';
import type { ApplyingUnit, ProjectUnit, Writer } from './applying-records.service';
import { listApplyingUnit, listShelfBooks } from './applying-records.service';
import { listPlaceFindings } from './place-laws.service';
import { translateRegexPlace } from './place-translation.service';
import { resolveCopy } from './preset-vocabulary-check.service';
import type { SettingFill } from './setting-fill.service';
import { fillSetting, fillText } from './setting-fill.service';
import type { SettingWrite } from './setting-merge.service';
import { decideWrites, mergeWrites } from './setting-merge.service';

/** A project's units, the books they may list, read, and the program's path (`${constitution.path}`). */
interface Project {
  readonly library: readonly ReadBook[];
  readonly programPath: string;
  readonly units: readonly ProjectUnit[];
}

/**
 * What a unit writes: its folder, each file its applying bases and entries write, the clashes of their merge, and
 * those files as they would be written were no rule `off` in any unit.
 */
interface WrittenUnit {
  readonly declined: readonly UnitFile[];
  readonly files: readonly UnitFile[];
  readonly findings: readonly Finding[];
  readonly folder: string;
}

/** What every unit of a project writes, in the order of their folders. */
interface UnitFiles {
  readonly units: readonly WrittenUnit[];
}

interface UnitView {
  readonly members: readonly string[];
  readonly project: Project;
  readonly reading: UnitMarking;
  readonly unit: ApplyingUnit;
  readonly units: readonly ApplyingUnit[];
}

const checkIsWrittenHere = (
  view: UnitView,
  writer: Writer,
  start: UnitStart | undefined,
): boolean => {
  const { folder } = view.unit;
  const others = view.units.filter((other) =>
    start === UnitStart.Top
      ? UnitFolder.checkHolds(other.folder, folder)
      : UnitFolder.checkHolds(folder, other.folder),
  );

  return start === undefined || !others.some((other) => other.records.has(writer.record));
};

const readWriterJoin = (view: UnitView, writer: Writer): Join =>
  createJoinView(view.reading.join, (concept) => RecordId.qualify(concept, writer.book.id));

const createFill = (view: UnitView, writer: Writer, join: Join): SettingFill => {
  const { contents, declaration } = view.reading;

  return {
    findValue: (id): Value | undefined => {
      const inForce = findUnitValueInForce(contents, declaration, {
        conditions: new Set(ChapterId.readAll(writer.conditions)),
        join,
        parameter: RecordId.qualify(id, writer.book.id),
        path: undefined,
      });

      return inForce.status === ParameterStatus.Known && inForce.values.length === 1
        ? inForce.values[0]
        : undefined;
    },
    members: view.members,
    programPath: view.project.programPath,
    splice: (concept, form): readonly string[] | undefined => {
      const spliced = readSplice(join, concept, form);

      return spliced.isUnwritable ? undefined : spliced.globs;
    },
    translate: (place): string | undefined => {
      const translation = translateRegexPlace(place, join);

      // Stryker disable next-line ConditionalExpression: a translation to no place holds no regex to read
      return translation.status === TranslationStatus.Translated ? translation.regex : undefined;
    },
  };
};

const fillFile = (raw: YamlValue, fill: SettingFill): readonly YamlValue[] => {
  const tagged = YamlValue.asTagged(raw);

  if (tagged?.tag === PresetTag.Copy) {
    return [
      raw,
    ];
  }

  return fillSetting(unwrapFormat(raw), fill);
};

interface FileWrites {
  readonly copies: Map<SettingWrite, CopyReference | undefined>;
  readonly file: Omit<UnitFile, 'body'>;
  readonly writes: SettingWrite[];
}

const readCopy = (writer: Writer, raw: YamlValue): CopyReference | undefined => {
  const tagged = YamlValue.asTagged(raw);

  return tagged?.tag === PresetTag.Copy
    ? {
        book: writer.book.id,
        path: resolveCopy(writer.record.presetFile, String(tagged.value)) ?? '',
      }
    : undefined;
};

interface FileWritten {
  readonly fill: SettingFill;
  readonly key: string;
  readonly raw: YamlValue;
  readonly writer: Writer;
}

const addFileWrites = (
  files: Map<string, FileWrites>,
  view: UnitView,
  written: FileWritten,
): void => {
  const { fill, key, raw, writer } = written;
  const { path, start } = splitUnitStart(key);
  const id = fillText(path, fill);
  const format = readFileFormat(path, raw);

  if (id === undefined || !checkIsWrittenHere(view, writer, start) || format === undefined) {
    return;
  }

  const known: FileWrites = files.get(id) ?? {
    copies: new Map(),
    file: {
      format,
      key: {
        kind: FileKeyKind.Path,
        path: id,
      },
    },
    writes: [],
  };
  const copy = readCopy(writer, raw);

  for (const filled of fillFile(raw, fill)) {
    const write: SettingWrite = {
      conditions: writer.conditions,
      file: writer.record.file,
      key,
      rule: writer.entry?.rule,
      selector: undefined,
      value: filled,
    };

    known.writes.push(write);
    known.copies.set(write, copy);
  }

  files.set(id, known);
};

const listFileWrites = (view: UnitView): readonly FileWrites[] => {
  const files = new Map<string, FileWrites>();

  for (const writer of view.unit.writers) {
    const fill = createFill(view, writer, readWriterJoin(view, writer));

    for (const [key, raw] of writer.record.files) {
      addFileWrites(files, view, {
        fill,
        key,
        raw,
        writer,
      });
    }
  }

  return [
    ...files.values(),
  ];
};

const readBodyKind = (write: SettingWrite): FileBodyKind.Default | FileBodyKind.Settings =>
  YamlValue.asTagged(write.value)?.tag === PresetTag.Default
    ? FileBodyKind.Default
    : FileBodyKind.Settings;

const writeFile = (
  file: FileWrites,
): {
  readonly files: readonly UnitFile[];
  readonly findings: readonly Finding[];
} => {
  const decided = decideWrites([], file.writes, (write) => {
    const copy = file.copies.get(write);

    return copy === undefined ? readBodyKind(write) : JSON.stringify(copy);
  });
  const [first] = decided.held;

  if (first === undefined) {
    return {
      files: [],
      findings: decided.findings,
    };
  }

  const copy = file.copies.get(first);

  if (copy !== undefined) {
    return {
      files: [
        {
          ...file.file,
          body: {
            copy,
            kind: FileBodyKind.Copy,
          },
        },
      ],
      findings: decided.findings,
    };
  }

  const kind = readBodyKind(first);
  const isDefault = kind === FileBodyKind.Default;
  const merged = mergeWrites(
    [],
    decided.held.map((write) => ({
      ...write,
      value: isDefault ? YamlValue.untag(write.value) : write.value,
    })),
  );

  return {
    files: merged.values.map((settings) => ({
      ...file.file,
      body: {
        kind,
        settings,
      },
    })),
    findings: merged.findings,
  };
};

const writeUnit = (view: UnitView): Omit<WrittenUnit, 'declined'> => {
  const written = listFileWrites(view).map(writeFile);
  const placeFindings = view.unit.writers.flatMap((writer) =>
    writer.entry === undefined
      ? []
      : listPlaceFindings(
          writer.book.preset,
          [
            writer.entry,
          ],
          {
            join: readWriterJoin(view, writer),
            markers: view.reading.markers,
          },
        ),
  );

  return {
    files: written
      .flatMap((each) => each.files)
      .sort((a, b) => compareCodePoints(a.key.path, b.key.path)),
    findings: listDistinctFindings([
      ...written.flatMap((each) => each.findings),
      ...placeFindings,
    ]),
    folder: view.unit.folder,
  };
};

const writeUnits = (project: Project): readonly Omit<WrittenUnit, 'declined'>[] => {
  const books = listShelfBooks(project.library);
  const units = project.units.map((unit) => listApplyingUnit(unit, books, project.library));

  return units
    .flatMap((unit) =>
      unit.reading === undefined
        ? []
        : [
            writeUnit({
              members: units
                .filter((other) => UnitFolder.checkHolds(unit.folder, other.folder))
                .map((other) => UnitFolder.writeFrom(unit.folder, other.folder))
                .sort(compareCodePoints),
              project,
              reading: unit.reading,
              unit,
              units,
            }),
          ],
    )
    .sort((a, b) => compareCodePoints(a.folder, b.folder));
};

const liftOff = (unit: ProjectUnit): ProjectUnit => ({
  folder: unit.folder,
  record:
    unit.record === undefined
      ? undefined
      : {
          ...unit.record,
          overrides: unit.record.overrides.filter(
            // Stryker disable next-line ArrowFunction,ConditionalExpression: a `should` override writes no file, so lifting it too changes no answer
            ({ level }) => level !== OverrideLevel.Off,
          ),
        },
});

/**
 * Lists what every unit of a project writes: for each, the files its applying bases and entries write, each with its
 * key, format and merged settings, and the clashes of the merge and the place findings of its joins. A unit writes a
 * file at a unit start only where it is the outermost, or an innermost, of the units the record applies in. Its
 * `declined` files are the same answer over the same units with every `off` override lifted in each of them, the
 * findings of that answer left out.
 */
const listUnitFiles = (project: Project): UnitFiles => {
  const declined = writeUnits({
    ...project,
    units: project.units.map(liftOff),
  });

  return {
    units: writeUnits(project).map((unit, index) => ({
      ...unit,
      declined: requireDefined(declined[index], 'lifting an override keeps every unit').files,
    })),
  };
};

export type { UnitFiles, WrittenUnit };
export { listUnitFiles };
