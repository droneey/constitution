import type { ReactElement } from 'react';

import type { SearchDialogSlotProps } from '#/libs/ui';
import { SearchDialog } from '#/libs/ui';

import { useSearchPages } from '../../bindings';

export function SearchWidget(props: SearchDialogSlotProps): ReactElement {
  const search = useSearchPages();

  return (
    <SearchDialog
      {...search}
      {...props}
    >
      <SearchDialog.Overlay />
      <SearchDialog.Content>
        <SearchDialog.Header>
          <SearchDialog.Icon />
          <SearchDialog.Input />
          <SearchDialog.Close />
        </SearchDialog.Header>
        <SearchDialog.List />
      </SearchDialog.Content>
    </SearchDialog>
  );
}
