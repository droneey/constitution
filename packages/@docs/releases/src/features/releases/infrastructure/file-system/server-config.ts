interface DocumentScripts {
  readonly hashes: readonly string[];
}

interface ServedDocument extends DocumentScripts {
  readonly path: string;
}

interface ServerConfigInput {
  readonly documents: readonly ServedDocument[];
  readonly latest: string;
  readonly notFound: DocumentScripts;
}

const latestAddresses = [
  '/',
  '/docs',
  '/llms.txt',
  '/llms-full.txt',
];

const INDEX_FILE = '/index.html';

// Why: the site uses no powerful feature, so each is allowed to no origin.
const permissionsPolicy = [
  'accelerometer=()',
  'camera=()',
  'display-capture=()',
  'geolocation=()',
  'gyroscope=()',
  'magnetometer=()',
  'microphone=()',
  'midi=()',
  'payment=()',
  'serial=()',
  'usb=()',
].join(', ');

const GLOB_SYNTAX = /[\\*?[\]{}]/g;

const formatTomlString = (text: string): string => JSON.stringify(text);

const buildContentSecurityPolicy = ({ hashes }: DocumentScripts): string =>
  [
    [
      'script-src',
      "'strict-dynamic'",
      ...hashes.map((hash) => `'${hash}'`),
    ].join(' '),
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
  ].join('; ');

// Why: the host matches an index file's headers against its folder's address joined to its name
// by a second slash, and the file's own address when it is asked for by name.
const convertPathToAddress = (path: string): string => {
  const address = encodeURI(path).replaceAll(GLOB_SYNTAX, '\\$&');

  return address.endsWith(INDEX_FILE)
    ? `${address.slice(0, -INDEX_FILE.length)}{${INDEX_FILE},/${INDEX_FILE}}`
    : address;
};

const buildHeadersBlock = (source: string, headers: Readonly<Record<string, string>>): string =>
  [
    '[[advanced.headers]]',
    `source = ${formatTomlString(source)}`,
    '',
    '[advanced.headers.headers]',
    ...Object.entries(headers).map(
      ([name, headerValue]) => `${name} = ${formatTomlString(headerValue)}`,
    ),
  ].join('\n');

const buildRedirectBlock = (source: string, destination: string): string =>
  [
    '[[advanced.redirects]]',
    `source = ${formatTomlString(source)}`,
    `destination = ${formatTomlString(destination)}`,
    'kind = 302',
  ].join('\n');

// Why: a later block's header replaces an earlier one's, so each document's policy follows the one
// every answer gets.
const buildServerConfig = ({ documents, latest, notFound }: ServerConfigInput): string =>
  `${[
    '[advanced]',
    ...latestAddresses.map((address) => buildRedirectBlock(address, `/v${latest}${address}`)),
    buildRedirectBlock('/docs/{**}', `/v${latest}/docs/$1`),
    buildHeadersBlock('**', {
      // Why: a file of a fixed name is checked again on every use,
      // so a tab never runs a stale release's.
      'Cache-Control': 'no-cache',
      'Content-Security-Policy': buildContentSecurityPolicy(notFound),
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Permissions-Policy': permissionsPolicy,
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    }),
    buildHeadersBlock('/v*/assets/**', {
      'Cache-Control': 'public, max-age=31536000, immutable',
    }),
    ...documents.map((document) =>
      buildHeadersBlock(convertPathToAddress(document.path), {
        'Content-Security-Policy': buildContentSecurityPolicy(document),
      }),
    ),
  ].join('\n\n')}\n`;

export type { ServedDocument };
export { buildServerConfig };
