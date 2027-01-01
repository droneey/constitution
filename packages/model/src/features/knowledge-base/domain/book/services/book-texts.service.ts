import { cutRuleFile } from '../../rule/value-objects';
import { requireDefined } from '../../shared/utils';
import type { BookDraft, BookFile, BookFiles, CutRule } from '../value-objects';
import { BookFileAt, FileReading } from '../value-objects';
import { readBookTree } from './tree-reading.service';

interface FileText {
  readonly at: BookFileAt;
  readonly text: string;
}

const listRead = (files: readonly FileText[], reading: FileReading): readonly FileText[] =>
  files.filter((file) => BookFileAt.getReading(file.at) === reading);

const draftBook = (book: BookFiles): BookDraft => {
  const tree = readBookTree(
    book.name,
    [
      ...book.files,
      ...book.grammars,
    ].map((file) => file.path),
  );
  const texts = new Map(
    book.files.map((file) => [
      file.path,
      file.text,
    ]),
  );
  // Why: the tree is read from the book's own paths,
  // so a file of the tree without its text is a defect.
  const files = tree.files.map((at) => ({
    at,
    // Stryker disable next-line StringLiteral: the message only a person reads
    text: requireDefined(texts.get(at.path), "a book's tree holds a path the book lacks"),
  }));
  const rules: readonly CutRule[] = listRead(files, FileReading.Cut).map((file) => ({
    file: file.at,
    parts: cutRuleFile(file.text),
  }));
  const decoding: readonly BookFile[] = [
    ...listRead(files, FileReading.Decode).map((file) => ({
      path: file.at.path,
      text: file.text,
    })),
    ...rules.flatMap((rule) =>
      rule.parts.frontMatter === undefined
        ? []
        : [
            {
              path: rule.file.path,
              text: rule.parts.frontMatter,
            },
          ],
    ),
  ];

  return {
    decoding,
    grammars: book.grammars,
    rules,
    texts,
    tree,
  };
};

export { draftBook };
