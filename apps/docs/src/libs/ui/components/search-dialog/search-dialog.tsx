import type { ComponentProps, ReactElement } from 'react';

import {
  SearchDialog as FumadocsSearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search';

type SearchDialogProps = ComponentProps<typeof FumadocsSearchDialog>;

function SearchDialogRoot(props: SearchDialogProps): ReactElement {
  return <FumadocsSearchDialog {...props} />;
}

// Why: the dialog opens from the keyboard many times a day, so its backdrop does not animate.
// Stryker disable next-line BlockStatement: without stylesheets the library's own backdrop renders alike
function SearchDialogBackdrop(props: ComponentProps<typeof SearchDialogOverlay>): ReactElement {
  return (
    <SearchDialogOverlay
      className='data-open:animate-none data-closed:animate-none'
      {...props}
    />
  );
}

// Why: the site's own styles and lists find the results by this attribute, not by the library's id.
function SearchDialogResults(props: ComponentProps<typeof SearchDialogList>): ReactElement {
  return (
    <SearchDialogList
      data-search-list=''
      {...props}
    />
  );
}

const SearchDialog: typeof SearchDialogRoot & {
  Close: typeof SearchDialogClose;
  Content: typeof SearchDialogContent;
  Header: typeof SearchDialogHeader;
  Icon: typeof SearchDialogIcon;
  Input: typeof SearchDialogInput;
  List: typeof SearchDialogResults;
  Overlay: typeof SearchDialogBackdrop;
} = Object.assign(SearchDialogRoot, {
  Close: SearchDialogClose,
  Content: SearchDialogContent,
  Header: SearchDialogHeader,
  Icon: SearchDialogIcon,
  Input: SearchDialogInput,
  List: SearchDialogResults,
  Overlay: SearchDialogBackdrop,
});

export { SearchDialog };
