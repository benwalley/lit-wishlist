import {customFetch} from "../fetchHelpers.js";

const MAX_WAIT_MS = 5 * 60 * 1000; // Backend jobs time out at 4 minutes
const BASE_DELAY_MS = 1000;
const DELAY_STEP_MS = 250;
const MAX_DELAY_MS = 2500;

/**
 * Import items from a wishlist or product listing URL (Amazon wishlists and most other sites).
 * Starts a backend job and polls until it finishes.
 *
 * @param {string} wishlistUrl - The wishlist URL to import from
 * @param {Object} [options]
 * @param {function(number, string):void} [options.onProgress] - Called with (percent, message) while the job runs
 * @returns {Promise<{success: true, data: Object}|{success: false, error: string}>}
 */
export async function importWishlistFromUrl(wishlistUrl, { onProgress } = {}) {
    try {
        if (!wishlistUrl) {
            throw new Error('Wishlist URL is required');
        }

        const startResponse = await customFetch('/wishlistImport/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: wishlistUrl })
        }, true);

        if (!startResponse?.success) {
            throw new Error(startResponse?.message || startResponse?.error || 'Failed to start the import');
        }

        const jobId = startResponse.jobId;
        const deadline = Date.now() + MAX_WAIT_MS;
        let attempts = 0;

        while (Date.now() < deadline) {
            const response = await customFetch(`/wishlistImport/status/${jobId}`, {}, true);

            if (!response?.success) {
                throw new Error(response?.message || response?.error || 'Failed to check import status');
            }

            if (response.status === 'completed') {
                return { success: true, data: response.data };
            }

            if (response.status === 'failed') {
                throw new Error(response.error || 'The import failed');
            }

            if (onProgress && response.progressMessage) {
                onProgress(response.progress || 0, response.progressMessage);
            }

            const delay = Math.min(BASE_DELAY_MS + attempts * DELAY_STEP_MS, MAX_DELAY_MS);
            await new Promise(resolve => setTimeout(resolve, delay));
            attempts++;
        }

        throw new Error('The import took too long. Please try again, or export the list to CSV and import that.');

    } catch (error) {
        console.error('Error importing wishlist:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Download and store images for items being imported.
 * @param {string[]} imageUrls
 * @returns {Promise<Object<string, number|null>>} Map of image URL -> imageId (null if it failed)
 */
export async function processImportImages(imageUrls) {
    if (!imageUrls.length) return {};

    const response = await customFetch('/wishlistImport/images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrls })
    }, true);

    if (!response?.success) {
        console.error('Error processing import images:', response);
        return {};
    }
    return response.data || {};
}
