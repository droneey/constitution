import type { ReactElement } from 'react';

import type { Version } from '../../../domain/release/value-objects';
import { formatReleaseAddress } from '../../utils';

interface ReleasesNoticeProps {
  latestVersion: Version;
  pageHref: string;
}

export function ReleasesNotice({ latestVersion, pageHref }: ReleasesNoticeProps): ReactElement {
  return (
    <p className='flex flex-wrap gap-x-gap-xs px-inset-xs font-body text-body-xs text-text-muted'>
      Not the latest release.
      <a
        className='text-text-accent underline'
        href={formatReleaseAddress(latestVersion, pageHref)}
      >
        Read v{latestVersion}
      </a>
    </p>
  );
}
