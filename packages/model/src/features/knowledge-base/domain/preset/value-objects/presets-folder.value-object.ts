import { MarkNamespace, writeMark } from '../../document/value-objects';
import { escapeRegex, requireDefined } from '../../shared/utils';

const presetsVariable = writeMark(MarkNamespace.Constitution, 'presets');

/**
 * The folder of a unit that `${constitution.presets}` names,
 * where the program writes the books' preset files.
 */
const PRESETS_FOLDER = '.droneey/constitution/presets.gen';

const BOOK_PRESETS_FOLDER = 'presets';

const presetFilePattern = new RegExp(String.raw`(?:^|\/)${BOOK_PRESETS_FOLDER}\/[^/]+\.yaml$`);

const checkIsPresetFile = (path: string): boolean => presetFilePattern.test(path);

// Why: a marker that copies the folder's name as text fails its fixtures
// once the folder is renamed.
const RENAMED_PRESETS_FOLDER = 'zq-home/zq-presets';

const [presetsHome, ...presetsPath] = PRESETS_FOLDER.split('/');

// Stryker disable next-line StringLiteral: the message only a person reads
const presetsHomeName = requireDefined(presetsHome, 'A split text has a first part');

const presetsLayout = new RegExp(
  String.raw`(?<![\w-])${escapeRegex(presetsHomeName)}(?![\w-])|${escapeRegex(presetsPath.join('/'))}`,
);

export {
  BOOK_PRESETS_FOLDER,
  checkIsPresetFile,
  PRESETS_FOLDER,
  presetsLayout,
  presetsVariable,
  RENAMED_PRESETS_FOLDER,
};
