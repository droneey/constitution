import {
  CHAPTER_MARK,
  MARKDOWN_EXTENSION,
  PATH_SEPARATOR,
  SLICE_MARK,
} from '../../shared/constants';
import { siteLayers } from '../../source/constants';
import { stripMarkdownExtension } from './markdown.utils';

const RULES_FOLDER = 'rules';

const VOCABULARY_FILE = '/vocabulary.yaml';

interface BookTarget {
  readonly hash: string;
  readonly page: string;
}

const SLICE_SEPARATOR = ':';

// Why: an address names a chapter and a slice as a declaration does,
// both bare and the slice after a colon, so a slice and a chapter inside never share one;
// core's chapter fills its whole layer.
const formatBookPage = (
  layer: string,
  chapters: readonly string[],
  slice: string | undefined,
): string =>
  `${[
    layer,
    ...chapters,
  ].join(
    PATH_SEPARATOR,
  )}${slice === undefined ? '' : `${SLICE_SEPARATOR}${slice.slice(SLICE_MARK.length)}`}`;

// Why: a page shows a folder from a layer down to a slice's rules, a rule's file at its anchor,
// and a term of the folder's vocabulary at its id; GitHub, the rest.
const parseBookTarget = (bookPath: string, hash: string): BookTarget | undefined => {
  const isTerm = hash !== '' && bookPath.endsWith(VOCABULARY_FILE);
  // Stryker disable next-line StringLiteral: a split holds at least one part, so the layer's default is never read
  const [layer = '', ...below] = (
    isTerm ? bookPath.slice(0, -VOCABULARY_FILE.length) : bookPath
  ).split(PATH_SEPARATOR);
  const chapterCount = below.findIndex((segment) => !segment.startsWith(CHAPTER_MARK));
  const chapters = chapterCount === -1 ? below : below.slice(0, chapterCount);
  const [slice, folder, file, ...deeper] = below.slice(chapters.length);

  if (
    !siteLayers.includes(layer) ||
    deeper.length > 0 ||
    (slice !== undefined && !slice.startsWith(SLICE_MARK)) ||
    (folder !== undefined && (isTerm || folder !== RULES_FOLDER)) ||
    (file !== undefined && !file.endsWith(MARKDOWN_EXTENSION))
  ) {
    return;
  }

  return {
    hash: file === undefined ? hash : stripMarkdownExtension(file),
    page: formatBookPage(
      layer,
      chapters.map((chapter) => chapter.slice(CHAPTER_MARK.length)),
      slice,
    ),
  };
};

export { formatBookPage, parseBookTarget };
