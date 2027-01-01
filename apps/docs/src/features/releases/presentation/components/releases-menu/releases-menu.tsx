import type { ReactElement } from 'react';

import {
  Icon,
  IconName,
  Popover,
  PopoverAlign,
  PopoverCollision,
  PopoverWidth,
} from '@droneey/design-browser/react-dom';

import type { Version } from '../../../domain/release/value-objects';
import { Releases } from '../../../domain/release/value-objects';
import { formatReleaseAddress } from '../../utils';

interface ReleasesMenuProps {
  currentVersion: Version;
  note: string | undefined;
  pageHref: string;
  releases: Releases | undefined;
}

const checkIsLatestIn = (releases: Releases | undefined, version: Version): boolean =>
  releases !== undefined && Releases.checkIsLatest(releases, version);

export function ReleasesMenu({
  currentVersion,
  note,
  pageHref,
  releases,
}: ReleasesMenuProps): ReactElement {
  const versions = releases?.versions ?? [
    currentVersion,
  ];

  return (
    <Popover>
      <Popover.Trigger
        className='text-text-primary'
        data-sidebar-field=''
      >
        <Icon
          className='text-text-muted'
          name={IconName.Version}
        />
        <span>v{currentVersion}</span>
        {checkIsLatestIn(releases, currentVersion) && (
          <span className='font-label text-text-accent text-label-xs'>latest</span>
        )}
        <Icon
          className='ms-auto text-text-muted'
          name={IconName.Switch}
        />
      </Popover.Trigger>
      <Popover.Panel
        align={PopoverAlign.Start}
        collision={PopoverCollision.KeepAxis}
        width={PopoverWidth.Anchor}
      >
        <nav
          aria-label='Versions'
          data-releases-list=''
        >
          <ul>
            {versions.map((version) => (
              <li key={version}>
                <a
                  aria-current={version === currentVersion ? 'page' : undefined}
                  className='flex h-control-md items-center gap-gap-xs rounded-control-base px-inset-xs'
                  href={formatReleaseAddress(version, pageHref)}
                >
                  <span>v{version}</span>
                  {checkIsLatestIn(releases, version) && (
                    <span className='font-label text-text-muted text-label-xs'>latest</span>
                  )}
                  {version === currentVersion && (
                    <Icon
                      className='ms-auto text-text-accent'
                      data-testid='selected'
                      name={IconName.Selected}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>
          {note !== undefined && (
            <p className='flex h-control-md items-center px-inset-xs text-text-muted'>{note}</p>
          )}
        </nav>
      </Popover.Panel>
    </Popover>
  );
}
