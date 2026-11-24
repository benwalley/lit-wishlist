# Async API Pattern

## Overview

The async API pattern is used for long-running operations that may exceed the 30-second timeout limit. Instead of waiting synchronously, the client immediately receives a job ID and polls for completion status.

## Usage

### Basic Item Fetch

```javascript
import { asyncItemFetch } from '../helpers/api/asyncItemFetch.js';

// Fetch item data from a URL
try {
    const itemData = await asyncItemFetch.fetchItem('https://example.com/product');
} catch (error) {
    console.error('Failed to fetch item:', error.message);
}
```

### Wishlist Import (Async)

```javascript
import { importWishlistFromUrl } from '../helpers/api/import.js';

const response = await importWishlistFromUrl(url, {
    onProgress: (percent, message) => { this.progressMessage = message; }
});
if (response.success) {
    // response.data.items
} else {
    // response.error is a user-friendly message
}
```

See `wishlist-import.md` for details.

## How It Works

1. **Start Job**: Client calls the start endpoint and gets immediate `jobId` response
   - Item fetch only: if the backend's fast path succeeds, the start response already has `status: 'completed'` and `data` — no polling needed (see `item-fetch.md`)
2. **Poll Status**: Client polls the status endpoint (item fetch: 0.7s, backing off to 2.5s)
3. **Handle Completion**: When status is `completed`, return data; if `failed`, throw error

## API Endpoints

### Item Fetch (Single URLs)
- `POST /itemFetch/start` - Fetch item data (returns data directly, or a `jobId` to poll)
- `GET /itemFetch/status/:jobId` - Get job status  
- `DELETE /itemFetch/cancel/:jobId` - Cancel job
- `GET /itemFetch/jobs` - Get user jobs

### Wishlist Import (Amazon/Other Sites)
- `POST /wishlistImport/start` - Start async wishlist import job
- `GET /wishlistImport/status/:jobId` - Get job status (includes `progress` and `progressMessage`)
- `POST /wishlistImport/images` - Download images for the items being imported
- `DELETE /wishlistImport/cancel/:jobId` - Cancel job  
- `GET /wishlistImport/jobs` - Get user jobs

## Benefits

- **No Timeouts**: Eliminates 30-second timeout issues on slow operations
- **Better Error Handling**: Clear error messages instead of generic timeout failures

## Implementation Details

The `AsyncItemFetch` class handles:
- Returning inline results from the start response
- Backoff polling (0.7s → 2.5s max delay)
- Giving up after 100 seconds (backend item fetch jobs time out at 70s)
- Error handling for network issues and job failures
- Job cancellation and status monitoring

## Components Using Async Pattern

- **import-wishlist-container**: Uses `importWishlistFromUrl()` for wishlist imports
- **add-to-list-modal**: Uses `asyncItemFetch.fetchItem()` for URL-based item fetching
