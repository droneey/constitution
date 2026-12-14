const MAX_DOCUMENT_BYTES = 4_194_304;
const MAX_MANIFEST_BYTES = 65_536;
const NOT_FOUND_PAGE = '404.html';
const SERVER_CONFIG = 'server.toml';
const SHELL_PAGE = '_shell.html';
// Why: a base no address of a site's own resolves outside, so a script's address resolves as the
// host serves it, the site at its root.
const SITE_BASE = 'https://site.invalid/';
const SITE_FOLDER = 'site';
const STAGING_PREFIX = '.releases-';
const VERSIONS_FILE = 'versions.json';

export {
  MAX_DOCUMENT_BYTES,
  MAX_MANIFEST_BYTES,
  NOT_FOUND_PAGE,
  SERVER_CONFIG,
  SHELL_PAGE,
  SITE_BASE,
  SITE_FOLDER,
  STAGING_PREFIX,
  VERSIONS_FILE,
};
