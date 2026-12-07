import type { ReactElement } from 'react';
import { use } from 'react';

import { Releases } from '../../../domain/release/value-objects';
import { useListReleases } from '../../bindings';
import { ReleasesMenu, ReleasesNotice } from '../../components';
import { PageHrefContext, ServedBaseContext } from '../../providers';
import { readServedVersion } from '../../utils';
import { releasesNotes } from './releases-widget.constants';

export function ReleasesWidget(): ReactElement | undefined {
  const pageHref = use(PageHrefContext);
  const servedBase = use(ServedBaseContext);
  const releasesRead = useListReleases();

  if (servedBase === undefined) {
    return;
  }

  const currentVersion = readServedVersion(servedBase);
  const releases = releasesRead.data;

  return (
    <>
      <ReleasesMenu
        currentVersion={currentVersion}
        note={releasesNotes[releasesRead.status]}
        pageHref={pageHref}
        releases={releases}
      />
      {releases !== undefined && !Releases.checkIsLatest(releases, currentVersion) && (
        <ReleasesNotice
          latestVersion={releases.latest}
          pageHref={pageHref}
        />
      )}
    </>
  );
}
