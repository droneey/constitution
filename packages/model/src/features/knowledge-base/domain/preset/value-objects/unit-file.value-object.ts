import { YamlValue } from '../../document/value-objects';
import type { BookId } from '../../shelf/value-objects';
import { checkIsFormatTag, PresetTag } from './preset-vocabulary.value-object';

/** The format a generated file is written in, each member's value its name. */
enum FileFormat {
  Ini = 'ini',
  Json = 'json',
  Jsonc = 'jsonc',
  Lines = 'lines',
  Text = 'text',
  Toml = 'toml',
  Yaml = 'yaml',
}

const formatExtensions: ReadonlyMap<string, FileFormat> = new Map([
  [
    '.ini',
    FileFormat.Ini,
  ],
  [
    '.json',
    FileFormat.Json,
  ],
  [
    '.jsonc',
    FileFormat.Jsonc,
  ],
  [
    '.toml',
    FileFormat.Toml,
  ],
  [
    '.yaml',
    FileFormat.Yaml,
  ],
  [
    '.yml',
    FileFormat.Yaml,
  ],
]);

const formatTags: ReadonlyMap<string, FileFormat> = new Map([
  [
    PresetTag.Ini,
    FileFormat.Ini,
  ],
  [
    PresetTag.Json,
    FileFormat.Json,
  ],
  [
    PresetTag.Toml,
    FileFormat.Toml,
  ],
  [
    PresetTag.Yaml,
    FileFormat.Yaml,
  ],
]);

/**
 * Reads the format of the file at a path from what an entry writes there: text for a `!copy`, whatever its name, since
 * a copy is its bytes; else by the name's extension, else by a format tag on a map or a list, else lines for a list,
 * else text for a `!default` of a text; none for anything else.
 */
const readFileFormat = (path: string, raw: YamlValue): FileFormat | undefined => {
  // Why: each known extension starts with a dot and holds no slash, so the path's tail from its last dot is one only
  // where the file's own name ends in it.
  const extension = path.slice(path.lastIndexOf('.')).toLowerCase();
  const tagged = YamlValue.asTagged(raw);
  const built = YamlValue.untag(raw);
  const byExtension = formatExtensions.get(extension);

  if (tagged?.tag === PresetTag.Copy) {
    return FileFormat.Text;
  }

  if (byExtension !== undefined) {
    return byExtension;
  }

  if (tagged === undefined) {
    return Array.isArray(built) ? FileFormat.Lines : undefined;
  }

  if (checkIsFormatTag(tagged.tag)) {
    return Array.isArray(built) || YamlValue.checkIsMap(built)
      ? formatTags.get(tagged.tag)
      : undefined;
  }

  return tagged.tag === PresetTag.Default && typeof built === 'string'
    ? FileFormat.Text
    : undefined;
};

/** Where a generated file lies, each member's value its name: a path from its unit's folder. */
enum FileKeyKind {
  Path = 'path',
}

/** A generated file's key: its path from its unit's folder, its unit start set aside. */
interface FileKey {
  readonly kind: FileKeyKind.Path;
  readonly path: string;
}

/** What a generated file holds, each member's value its name: settings, settings written only where absent, or a copy. */
enum FileBodyKind {
  Copy = 'copy',
  Default = 'default',
  Settings = 'settings',
}

/** A file a book copies verbatim: its book, and its path from the book's top. */
interface CopyReference {
  readonly book: BookId;
  readonly path: string;
}

/**
 * The tag of a list item a setting key `<list>[<field>=<value>]` made or filled, kept in its list as
 * `{ tag, value: { field, item } }`: the key's field, and the item, which holds that field.
 */
const KEYED_ITEM_TAG = 'keyed-item';

/**
 * What a generated file holds: its merged settings, a leaf written `!default v` kept as that tagged value and an item
 * a key made or filled tagged {@link KEYED_ITEM_TAG}; the settings the project's file takes only where absent, the
 * file key's whole value being `!default`; or a book's file copied verbatim.
 */
type FileBody =
  | {
      readonly copy: CopyReference;
      readonly kind: FileBodyKind.Copy;
    }
  | {
      readonly kind: FileBodyKind.Default | FileBodyKind.Settings;
      readonly settings: YamlValue;
    };

/** A file a unit's applying entries write: where it lies, what it holds, and its format. */
interface UnitFile {
  readonly body: FileBody;
  readonly format: FileFormat;
  readonly key: FileKey;
}

export type { CopyReference, FileBody, FileKey, UnitFile };
export { FileBodyKind, FileFormat, FileKeyKind, KEYED_ITEM_TAG, readFileFormat };
