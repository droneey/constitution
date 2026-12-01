const ABSENT = 'absent';
const DECLINED = 'declined, nothing written';
const DIFFERS = 'differs';
const EXIT = 'exit';
const FROM = 'from';
const HELD = 'held, as git cannot restore what a write would destroy:';
const HELD_HINT =
  'nothing written; commit them and write again, or run `constitution presets write --force` to destroy them';
const HOOK_FAILED = 'presets-written failed, the files it ran after stay written, in';
const INPUT_REFUSED = 'the project cannot be read:';
const LEFT = "left as the project's";
const NOTE = 'note';
const NO_EXIT = 'no exit code';
const NO_PROJECT = 'not a project: no constitution.yaml at the root of';
const NO_REPOSITORY = 'not in a git repository:';
const OVERRIDING = 'overriding';
const OVERWRITE = 'overwrite';
const OVERWRITTEN = 'overwritten';
const READ_AGAIN = 'fix what the lines above name, then run the command again';
const REFUSED = 'refused, nothing written:';
const REMOVE = 'remove';
const REMOVED = 'removed';
const ROOT_UNIT = '.';
const RUN_FROM_PROJECT =
  'run the command from the root of a project in git, or name one with --project';
const RUN_WRITE = 'run `constitution presets write`';
const TO = 'to';
const WRITTEN = 'written';

export {
  ABSENT,
  DECLINED,
  DIFFERS,
  EXIT,
  FROM,
  HELD,
  HELD_HINT,
  HOOK_FAILED,
  INPUT_REFUSED,
  LEFT,
  NO_EXIT,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  OVERRIDING,
  OVERWRITE,
  OVERWRITTEN,
  READ_AGAIN,
  REFUSED,
  REMOVE,
  REMOVED,
  ROOT_UNIT,
  RUN_FROM_PROJECT,
  RUN_WRITE,
  TO,
  WRITTEN,
};
