import type { ComponentPropsWithRef, ReactElement } from 'react';

import { Popover as BasePopover } from '@base-ui/react/popover';

type PopoverTriggerProps = ComponentPropsWithRef<'button'>;

// Why: a caller styles the open trigger by the package's own attribute, never by Base UI's.
function PopoverTrigger(props: PopoverTriggerProps): ReactElement {
  return (
    <BasePopover.Trigger
      {...props}
      render={(triggerProps, { open }): ReactElement => (
        <button
          {...triggerProps}
          data-popover-open={open ? '' : undefined}
        />
      )}
    />
  );
}

export { PopoverTrigger };
