import type { ReactElement } from 'react';
import { useState } from 'react';

import {
  Icon,
  IconName,
  Popover,
  PopoverAlign,
  PopoverCollision,
  PopoverPositionMethod,
  PopoverWidth,
} from '@droneey/design-browser/react-dom';

import { ON_THIS_PAGE_LABEL } from '../../constants';
import { DocsTocList } from '../docs-toc-list';
import { DocsTocDropdownHeading, DocsTocDropdownProgress } from './components';

export function DocsTocDropdown(): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <Popover.Trigger className='flex min-w-0 items-center rounded-control-base text-start font-label text-text-muted text-label-sm transition-colors duration-(--motion-feedback-base--duration) ease-(--motion-feedback-base--timing-function) hover:bg-fill-tint hover:text-text-primary data-popover-open:bg-fill-tint data-popover-open:text-text-primary'>
        <DocsTocDropdownProgress />
        <DocsTocDropdownHeading fallback={ON_THIS_PAGE_LABEL} />
        <Icon
          className='transition-transform duration-(--motion-move-base--duration) ease-(--motion-move-base--timing-function) in-data-popover-open:rotate-180'
          name={IconName.Expand}
        />
      </Popover.Trigger>
      <Popover.Panel
        align={PopoverAlign.Start}
        collision={PopoverCollision.KeepAxisAndAlign}
        data-toc-dropdown=''
        positionMethod={PopoverPositionMethod.Fixed}
        width={PopoverWidth.Available}
      >
        <DocsTocList onSelect={(): void => setIsOpen(false)} />
      </Popover.Panel>
    </Popover>
  );
}
