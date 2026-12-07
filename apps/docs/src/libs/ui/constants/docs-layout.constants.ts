// Why: the library turns its sidebar into a drawer below 768 pixels and asks for it by this query;
// the site keeps one layout at every width, so the query is answered by one that matches nothing.
const DRAWER_QUERY = '(width < 768px)';

const QUERY_MATCHING_NOTHING = 'not all';

// Why: below this width the open sidebar pushes the page out of view, and the frame's styles show
// it collapsed until the page marks it; spelled in rem, never as the library's drawer query, which
// the site answers with one that matches nothing.
const NARROW_SCREEN_QUERY = '(width < 48rem)';

enum SidebarState {
  Collapsed = 'collapsed',
  Open = 'open',
}

export { DRAWER_QUERY, NARROW_SCREEN_QUERY, QUERY_MATCHING_NOTHING, SidebarState };
