import type { ComponentProps, ReactElement } from 'react';

import { Popover } from '../popover';

export const createPopover = (
  popoverProps: Omit<ComponentProps<typeof Popover>, 'children'> = {},
  panelProps: Omit<ComponentProps<typeof Popover.Panel>, 'children'> = {},
): ReactElement => (
  <Popover {...popoverProps}>
    <Popover.Trigger>Versions</Popover.Trigger>
    <Popover.Panel {...panelProps}>0.80.0</Popover.Panel>
  </Popover>
);

export const createOpenPopover = (
  panelProps: Omit<ComponentProps<typeof Popover.Panel>, 'children'> = {},
): ReactElement =>
  createPopover(
    {
      defaultOpen: true,
    },
    panelProps,
  );
