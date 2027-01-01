import type { YamlRead, YamlRefusal, YamlValue } from '../../../document/value-objects';
import { YamlReadStatus } from '../../../document/value-objects';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { joinRequiredBooks } from '../../../library/value-objects';
import { requireDefined } from '../../../shared/utils';
import { draftBook, readDraftedBook } from '../../services';
import type { BookFiles } from '../book-files.value-object';
import type { ReadBook } from '../read-book.value-object';

interface RuleFileText {
  readonly body: string;
  readonly front: YamlValue;
}

type FileOf =
  | {
      readonly yaml: YamlValue;
    }
  | {
      readonly rule: RuleFileText;
    }
  | {
      readonly text: string;
    }
  | {
      readonly unreadable: YamlRefusal;
    };

type BookFilesOf = Readonly<Record<string, FileOf>>;

const buildYamlFile = (text: string): FileOf => ({
  yaml: readYaml(text),
});

interface RuleFileOf {
  readonly examples?: string;
  readonly front: string;
  readonly statement: string;
  readonly why?: string;
}

const buildRuleFile = (rule: RuleFileOf): FileOf => ({
  rule: {
    body: `${rule.statement}\n\n## Why\n\n${rule.why ?? 'It is kept.'}\n\n## Examples\n\n\`\`\`text title="Prefer"\n${rule.examples ?? 'kept'}\n\`\`\`\n`,
    front: readYamlMap(rule.front),
  },
});

const writeYamlText = (book: string, path: string): string => `yaml:${book}/${path}`;

const writeFrontMatter = (book: string, path: string): string => `front:${book}/${path}`;

const writeFileText = (book: string, path: string, file: FileOf): string => {
  if ('rule' in file) {
    return `---\n${writeFrontMatter(book, path)}\n---\n\n${file.rule.body}`;
  }

  return 'text' in file ? file.text : writeYamlText(book, path);
};

const listFileReads = (
  book: string,
  path: string,
  file: FileOf,
): readonly (readonly [
  string,
  YamlRead,
])[] => {
  if ('rule' in file) {
    return [
      [
        writeFrontMatter(book, path),
        {
          status: YamlReadStatus.Read,
          value: file.rule.front,
        },
      ],
    ];
  }

  if ('yaml' in file) {
    return [
      [
        writeYamlText(book, path),
        {
          status: YamlReadStatus.Read,
          value: file.yaml,
        },
      ],
    ];
  }

  return 'unreadable' in file
    ? [
        [
          writeYamlText(book, path),
          {
            cause: file.unreadable,
            status: YamlReadStatus.Refused,
          },
        ],
      ]
    : [];
};

const writeBookFiles = (name: string, files: BookFilesOf): BookFiles => ({
  files: Object.entries(files).map(([path, file]) => ({
    path,
    text: writeFileText(name, path, file),
  })),
  grammars: [],
  name,
});

const listBookReads = (
  name: string,
  files: BookFilesOf,
): readonly (readonly [
  string,
  YamlRead,
])[] => Object.entries(files).flatMap(([path, file]) => listFileReads(name, path, file));

// Why: each file's text names its book and path, so one map of reads decodes every book's files.
const buildReadBook = (name: string, files: BookFilesOf): ReadBook => {
  const draft = draftBook(writeBookFiles(name, files));
  const reads = new Map(listBookReads(name, files));

  return readDraftedBook(
    draft,
    new Map(
      draft.decoding.map((file) => [
        file.path,
        requireDefined(reads.get(file.text), 'a file the book decodes has no read'),
      ]),
    ),
  );
};

const buildJoinedBook = (
  own: ReadBook,
  library: readonly ReadBook[],
): ReturnType<typeof joinRequiredBooks> => joinRequiredBooks(own, library);

export type { BookFilesOf, FileOf };
export {
  buildJoinedBook,
  buildReadBook,
  buildRuleFile,
  buildYamlFile,
  listBookReads,
  writeBookFiles,
  writeYamlText,
};
