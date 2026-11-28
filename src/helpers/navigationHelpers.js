/**
 * Parent-page rules for the header back button. Each rule maps a URL pattern
 * to the page one level up. Order matters: the more specific pattern goes first.
 */
const PARENT_ROUTES = [
    {pattern: /^\/list\/([^/]+)\/item\/[^/]+\/?$/, parent: (match) => `/list/${match[1]}`},
    {pattern: /^\/item\/[^/]+\/?$/, parent: () => '/lists'},
    {pattern: /^\/list\/[^/]+\/?$/, parent: () => '/lists'},
    {pattern: /^\/user\/[^/]+\/?$/, parent: () => '/users'},
    {pattern: /^\/group\/[^/]+\/?$/, parent: () => '/groups'},
    {pattern: /^\/events\/[^/]+\/?$/, parent: () => '/events'},
    {pattern: /^\/how-to-use\/[^/]+\/?$/, parent: () => '/how-to-use'},
    {pattern: /^\/admin\/database\/?$/, parent: () => '/admin'},
];

/**
 * Returns the parent page path for the given pathname, or null if the page
 * has no defined parent (top-level pages, public pages, etc.).
 * @param {string} pathname
 * @returns {string|null}
 */
export function getParentPath(pathname = window.location.pathname) {
    for (const {pattern, parent} of PARENT_ROUTES) {
        const match = pathname.match(pattern);
        if (match) return parent(match);
    }
    return null;
}
