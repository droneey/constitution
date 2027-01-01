import {
  ReleaseSourceFailure,
  SiteArchiveFailure,
  SiteOutputFailure,
} from '../../application/errors';
import type { Progress } from '../../application/types';
import { ProgressKind } from '../../application/types';
import { MAX_KEPT_RELEASES } from '../../domain/release/constants';

const USAGE = 'releases <current build> <package manifest> <output folder>';

const formatProgress = ({ kind, version }: Progress): string =>
  ({
    [ProgressKind.Latest]: `Latest: v${version}.`,
    [ProgressKind.NoLatest]: `GitHub names no latest release the site serves: v${version}, the current build, is the latest.`,
    [ProgressKind.ServingCurrent]: `Serving the current build under v${version}.`,
    [ProgressKind.Unpacking]: `Unpacking v${version}.`,
  })[kind];

const formatUsageFailure = (problems: readonly string[]): string =>
  `releases: ${problems.join(' and ')} malformed
→ run \`${USAGE}\` with KEPT_RELEASES a whole number from 0 to ${MAX_KEPT_RELEASES}, and each GITHUB_* variable as GitHub names it\n`;

const RELEASE_SOURCE_MESSAGES = {
  [ReleaseSourceFailure.DigestMismatch]:
    'a release archive does not match its checksum; check the release on GitHub',
  [ReleaseSourceFailure.Forbidden]:
    'GitHub refused the token; give one that may read the repository',
  [ReleaseSourceFailure.Malformed]:
    'GitHub answered in a form the program does not read; run it again later',
  [ReleaseSourceFailure.Redirected]:
    'GitHub redirected to a host it does not serve releases from; run it again later',
  [ReleaseSourceFailure.Refused]:
    'GitHub refused the request; check GITHUB_REPOSITORY and run it again later',
  [ReleaseSourceFailure.TimedOut]: 'GitHub did not answer in time; run it again later',
  [ReleaseSourceFailure.TooLarge]:
    'GitHub answered with more than a release can hold; check the release on GitHub',
  [ReleaseSourceFailure.Unauthenticated]:
    'GitHub refused the token; give a valid one in GITHUB_TOKEN_FILE',
  [ReleaseSourceFailure.Unreachable]:
    'GitHub could not be reached; check the network and run it again',
} as const satisfies Record<ReleaseSourceFailure, string>;

const SITE_ARCHIVE_MESSAGES = {
  [SiteArchiveFailure.EntryOutside]:
    'a release archive names a file outside itself; check the release on GitHub',
  [SiteArchiveFailure.TooLarge]:
    'a release archive unpacks past its bound; check the release on GitHub',
  [SiteArchiveFailure.Unreadable]: 'a release archive cannot be read; check the release on GitHub',
} as const satisfies Record<SiteArchiveFailure, string>;

const SITE_OUTPUT_MESSAGES = {
  [SiteOutputFailure.DocumentTooLarge]: 'a document, or a script it loads, is too large to serve',
  [SiteOutputFailure.EntryClash]: 'two files of a release take one path',
  [SiteOutputFailure.ManifestUnreadable]: 'the package manifest names no release version',
  [SiteOutputFailure.OutputExists]: 'the output folder exists; remove it, or name a new one',
  [SiteOutputFailure.ScriptOutside]: 'a document loads a script from outside the site',
} as const satisfies Record<SiteOutputFailure, string>;

const formatFailure = (text: string): string => `✗ releases: ${text}\n`;

const formatReleaseSourceFailure = (code: ReleaseSourceFailure): string =>
  formatFailure(RELEASE_SOURCE_MESSAGES[code]);

const formatSiteArchiveFailure = (code: SiteArchiveFailure): string =>
  formatFailure(SITE_ARCHIVE_MESSAGES[code]);

const formatSiteOutputFailure = (code: SiteOutputFailure, path: string): string =>
  formatFailure(`${SITE_OUTPUT_MESSAGES[code]}: ${JSON.stringify(path)}`);

const formatStopped = (): string => formatFailure('stopped before the site was published');

const formatDefect = (kind: string): string =>
  formatFailure(`a defect stopped the run (${kind}); report it with the command line that ran it`);

export {
  formatDefect,
  formatProgress,
  formatReleaseSourceFailure,
  formatSiteArchiveFailure,
  formatSiteOutputFailure,
  formatStopped,
  formatUsageFailure,
};
