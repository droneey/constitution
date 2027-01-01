const ABSENT = 'absent';
const BOOK_BREAKS = 'breaks the laws of a book:';
const BOOK_MENDED =
  'fix what the lines above name, or list the folder under `exclude` where it holds no book of rules';
const BOOK_PLACES =
  "a book named by its id lies in a folder of that id, its `book.yaml` naming the same one, in its unit's `.droneey/constitution/books/` or in `books/` beside the `bin/` of the program, as a release unpacks them; a declaration lists any other by its path, and a book finds any other of the project by its id";
const DECLINED = 'declined, no preset written';
const DIFFERS = 'differs';
const EXIT = 'exit';
const FROM = 'from';
const HELD = 'held, as git cannot restore what a write would destroy:';
const HELD_HINT =
  'no preset written; commit them and write again, or run `constitution write --force` to destroy them';
const HOOK_FAILED = 'the `written` hook failed, the files it ran after stay written, in';
const INPUT_REFUSED = 'the project cannot be read:';
const LEFT = "left as the project's";
const LIST_CHAPTERS =
  'list the chapters of the project in `constitution.yaml`, then run `constitution write`';
const NOTE = 'note';
const NOTES_LISTED = ', listed by --json';
const NOTES_ON = 'notes on';
const NO_EXIT = 'no exit code';
const NO_PROJECT =
  'not a project, which `constitution init` starts: no constitution.yaml at the root of';
const NO_REPOSITORY = 'not in a git repository:';
const OVERRIDING = 'overriding';
const OVERWRITE = 'overwrite';
const OVERWRITTEN = 'overwritten';
const PATH_OUTSIDE =
  'a path above goes through a link, or a book sets it where no book may write: take the link away or mend the book, then run the command again';
const PATH_WRITTEN_TWICE =
  'the books set a path above twice, or as a file and as the folder of another: leave the chapter of one out or mend the book, then run the command again; where one is the folder of the other, turning the rule of one `off` is enough';
const READ_AGAIN = 'fix what the lines above name, then run the command again';
const REFUSED = 'refused:';
const REMOVE = 'remove';
const REMOVED = 'removed';
const ROOT_UNIT = '.';
const RUN_FROM_PROJECT =
  'run the command from the root of a project in git, or name one with --project';
const RUN_WRITE = 'run `constitution write`';
const STOP_IGNORING =
  'git ignores the path above, so no command would see it: take it out of what git ignores, then run the command again';
const TO = 'to';
const UNREADABLE =
  'a path above holds a link, a folder or a text that breaks its format, or a file lies where it needs a folder: put that right, then run the command again';
const WRITTEN = 'written';

export {
  ABSENT,
  BOOK_BREAKS,
  BOOK_MENDED,
  BOOK_PLACES,
  DECLINED,
  DIFFERS,
  EXIT,
  FROM,
  HELD,
  HELD_HINT,
  HOOK_FAILED,
  INPUT_REFUSED,
  LEFT,
  LIST_CHAPTERS,
  NO_EXIT,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  NOTES_LISTED,
  NOTES_ON,
  OVERRIDING,
  OVERWRITE,
  OVERWRITTEN,
  PATH_OUTSIDE,
  PATH_WRITTEN_TWICE,
  READ_AGAIN,
  REFUSED,
  REMOVE,
  REMOVED,
  ROOT_UNIT,
  RUN_FROM_PROJECT,
  RUN_WRITE,
  STOP_IGNORING,
  TO,
  UNREADABLE,
  WRITTEN,
};
