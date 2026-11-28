# Back Navigation (header back button)

The back button in `header-container` goes to the page's **parent** instead of the previous page in browser history. Pages with no parent (top-level pages like `/lists`, `/account`, and public pages) fall back to `window.history.back()`.

| Current page                  | Back goes to     |
|-------------------------------|------------------|
| `/list/:listId/item/:itemId`  | `/list/:listId`  |
| `/item/:itemId`               | `/lists`         |
| `/list/:listId`               | `/lists`         |
| `/user/:userId`               | `/users`         |
| `/group/:groupId`             | `/groups`        |
| `/events/:eventId`            | `/events`        |
| `/how-to-use/:section`        | `/how-to-use`    |
| `/admin/database`             | `/admin`         |

## Usage

```javascript
import {getParentPath} from '../../helpers/navigationHelpers.js';

const parent = getParentPath(window.location.pathname); // e.g. '/lists', or null
```

To give a new page a parent, add a rule to `PARENT_ROUTES` in `src/helpers/navigationHelpers.js`. Put more specific patterns before general ones.

The browser's own back button is unchanged and still follows history.

## Scroll position

`src/helpers/scrollRestoration.js` remembers the scroll position of every page (in `main-content-container`, which is the page's scroll container). When you come back to a page with the header back button or the browser back/forward buttons, its position is restored. Any other navigation starts the new page at the top.

Because pages load data asynchronously, the saved position keeps being re-applied while the content height changes, for up to 5 seconds. It stops as soon as the user scrolls vertically, clicks or presses a key. Horizontal wheel events are ignored, because a trackpad swipe-back keeps sending them after the page has changed.

```javascript
import {markBackNavigation} from '../../helpers/scrollRestoration.js';

markBackNavigation(); // restore the destination's saved scroll position
navigate('/lists');
```

Positions are kept in memory only, so a page reload clears them.
