import { MarkNamespace, writeMark } from '../../document/value-objects';
import { escapeRegex } from '../../shared/utils';

const presetsVariable = writeMark(MarkNamespace.Constitution, 'presets');

const PRESETS_FOLDER = '.droneey/constitution/presets.gen';

const BOOK_PRESETS_FOLDER = 'presets';

const presetFilePattern = new RegExp(String.raw`(?:^|\/)${BOOK_PRESETS_FOLDER}\/[^/]+\.yaml$`);

const checkIsPresetFile = (path: string): boolean => presetFilePattern.test(path);

// Why: a marker that copies the folder's name as text fails its fixtures once the folder is renamed.
const RENAMED_PRESETS_FOLDER = 'zq-home/zq-presets';

// Stryker disable next-line StringLiteral: a split text always has a first part, so the default is never taken
const [presetsHome = '', ...presetsPath] = PRESETS_FOLDER.split('/');

const presetsLayout = new RegExp(
  String.raw`(?<![\w-])${escapeRegex(presetsHome)}(?![\w-])|${escapeRegex(presetsPath.join('/'))}`,
);

export {
  BOOK_PRESETS_FOLDER,
  checkIsPresetFile,
  PRESETS_FOLDER,
  presetsLayout,
  presetsVariable,
  RENAMED_PRESETS_FOLDER,
};
