const ARCHIVE = 'constitution-docs.tar.gz';
const checksumName = `${ARCHIVE}.sha256`;
// Why: GitHub serves a release's assets from hosts it moves between and does not document,
// so the list holds each one it has redirected to.
const assetOrigins: ReadonlySet<string> = new Set([
  'https://objects.githubusercontent.com',
  'https://release-assets.githubusercontent.com',
]);
const API_TIMEOUT_MS = 30_000;
const ASSET_TIMEOUT_MS = 300_000;
const MAX_REDIRECTS = 5;
const MAX_ANSWER_BYTES = 1_048_576;
const MAX_ARCHIVE_BYTES = 67_108_864;
const MAX_CHECKSUM_BYTES = 1024;
const MAX_TOKEN_BYTES = 4096;
// Why: GitHub lists at most 100 releases a page, and one page is all that is read.
const PAGE_SIZE = 100;

export {
  API_TIMEOUT_MS,
  ARCHIVE,
  ASSET_TIMEOUT_MS,
  assetOrigins,
  checksumName,
  MAX_ANSWER_BYTES,
  MAX_ARCHIVE_BYTES,
  MAX_CHECKSUM_BYTES,
  MAX_REDIRECTS,
  MAX_TOKEN_BYTES,
  PAGE_SIZE,
};
