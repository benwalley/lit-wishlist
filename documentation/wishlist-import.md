# Wishlist Import (from a URL)

Imports every item from a wishlist or product listing page. The user reviews the items, picks which to keep, and they're saved with `bulkCreateItems`. Components: `import-wishlist-container` (form + progress), `import-container` (review + save), `import-items-display` (item grid).

## Usage

```javascript
import { importWishlistFromUrl, processImportImages } from '../helpers/api/import.js';

// 1. Fetch the items (starts a backend job and polls it)
const response = await importWishlistFromUrl(url, {
    onProgress: (percent, message) => { this.progressMessage = message; } // e.g. "Loaded 36 items…"
});
// response.data: { wishlistTitle, totalItems, items: [{ name, price, imageUrl, linkUrl, linkLabel, description?, priority? }] }

// 2. When saving, download images only for the selected items
const imageIdsByUrl = await processImportImages(selected.map(item => item.imageUrl));
```

Items carry the store's original `imageUrl` (shown directly on the review screen). Images are downloaded and saved only when the user imports, so unselected items never create image records.

## How the backend reads the list

`wishlist-backend/services/wishlistImportService.js`:

- **Amazon wishlists**: reads Amazon's own pages over plain HTTP, following its "show more" pagination (about 1s per 12 items). No browser or AI. Item comments become notes and Amazon priorities carry over. Falls back to Chrome with scrolling if Amazon blocks the request.
- **Other sites**: in order:
  1. Structured data (JSON-LD product lists)
  2. Chrome with scrolling
  3. Gemini, given a compact text outline of the page in parallel chunks. Links and images it returns must appear in the page, so it can't invent URLs.

Jobs report progress as they go, time out after 4 minutes, and are marked failed if they go silent for 3 minutes (e.g. after a server restart).
