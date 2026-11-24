# Item Fetch (paste a link → product details)

Fills in an item's name, price, image and link label from a product URL. Used by `item-form` (the "Fetch item details" field) and the share-target flow on `add-item-page`.

## Usage

```javascript
import { asyncItemFetch } from '../helpers/api/asyncItemFetch.js';

const data = await asyncItemFetch.fetchItem(url);
// { name, price, currency, imageUrl, linkLabel, imageId }
// price is a plain decimal string, e.g. "1299.99"; any field may be null
```

Throws an `Error` with a user-friendly message if nothing could be found (e.g. the store blocks bots).

## How the backend finds the data

`wishlist-backend/services/itemFetchService.js` tries the cheapest method first and stops as soon as it has a name plus a price or image:

1. **Cache**: results are kept in memory for 24h, keyed by the cleaned-up URL (tracking params removed, Amazon reduced to `/dp/{ASIN}`).
2. **Plain HTTP fetch**: reads JSON-LD, Open Graph and microdata tags (`productExtractionService.js`). Usually under 2s. When this works, `POST /itemFetch/start` returns the data directly.
3. **Headless Chrome**: same extraction, for sites that block plain requests or render with JavaScript. Runs as a background job; the client polls.
4. **Gemini**: last resort, given a cleaned copy of the HTML capped at 40k characters.

Some stores (e.g. Best Buy, Etsy, REI) block all automated requests. Users have to enter those items manually.
