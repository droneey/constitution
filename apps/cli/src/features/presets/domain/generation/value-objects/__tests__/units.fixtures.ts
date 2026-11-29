import type { BookId, UnitFile, WrittenUnit, YamlValue } from '@droneey/constitution-model';
import { FileBodyKind, FileFormat, FileKeyKind } from '@droneey/constitution-model';

/** A unit's file of settings at a path from the unit, in a format. */
const settingsAt = (
  path: string,
  settings: YamlValue,
  format: FileFormat = FileFormat.Json,
): UnitFile => ({
  body: {
    kind: FileBodyKind.Settings,
    settings,
  },
  format,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

/** A unit's whole file a book writes `!default`. */
const defaultAt = (path: string, settings: YamlValue): UnitFile => ({
  body: {
    kind: FileBodyKind.Default,
    settings,
  },
  format: FileFormat.Text,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

/** A unit's file a book copies from one of its own. */
const copyAt = (path: string, book: string, copied: string): UnitFile => ({
  body: {
    copy: {
      // biome-ignore lint/nursery/noUnsafeTypeAssertion: the model brands a book's id only when it reads the book
      book: book as BookId,
      path: copied,
    },
    kind: FileBodyKind.Copy,
  },
  format: FileFormat.Text,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

/** A unit by its folder, its files and its declined files, with no finding. */
const unitOf = (
  folder: string,
  files: readonly UnitFile[],
  declined: readonly UnitFile[] = [],
): WrittenUnit => ({
  declined,
  files,
  findings: [],
  folder,
});

export { copyAt, defaultAt, settingsAt, unitOf };
