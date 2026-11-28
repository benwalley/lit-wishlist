/**
 * Remembers the scroll position of each page in the main content scroll
 * container and restores it when the user comes back to that page (header
 * back button or browser back/forward). Any other navigation starts at the top.
 */

const RESTORE_TIMEOUT_MS = 5000;
const USER_SCROLL_EVENTS = ['touchstart', 'mousedown'];

const positions = new Map();
let restoreOnNextNavigation = false;

/**
 * Call right before navigating "back" programmatically so the destination
 * page gets its saved scroll position restored.
 */
export function markBackNavigation() {
    restoreOnNextNavigation = true;
}

/**
 * Starts tracking/restoring scroll positions for the given scroll container.
 * @param {HTMLElement} container - the element that scrolls the page content
 * @returns {Function} cleanup function that removes all listeners
 */
export function initScrollRestoration(container) {
    let currentPath = window.location.pathname;
    let cancelRestore = null;

    const onPopState = (event) => {
        // Vaadin Router fires a synthetic popstate on every pushState; ignore those.
        if (event.state === 'vaadin-router-ignore') return;
        markBackNavigation();
    };

    const onLocationChanged = (event) => {
        // Fired before the old page is removed, so scrollTop still belongs to it.
        positions.set(currentPath, container.scrollTop);
        cancelRestore?.();

        currentPath = event.detail.location.pathname;
        const target = restoreOnNextNavigation ? positions.get(currentPath) : undefined;
        restoreOnNextNavigation = false;

        if (target) {
            cancelRestore = restoreScroll(container, target, () => {
                cancelRestore = null;
            });
        } else {
            container.scrollTop = 0;
        }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('vaadin-router-location-changed', onLocationChanged);

    return () => {
        cancelRestore?.();
        window.removeEventListener('popstate', onPopState);
        window.removeEventListener('vaadin-router-location-changed', onLocationChanged);
    };
}

/**
 * Pages load their data asynchronously, so the content may not be tall enough
 * yet. Keep re-applying the target whenever the content height changes until
 * the timeout passes or the user scrolls themselves.
 */
function restoreScroll(container, target, onDone) {
    const start = performance.now();
    let lastHeight = -1;
    let frameId = null;

    const stop = () => {
        cancelAnimationFrame(frameId);
        USER_SCROLL_EVENTS.forEach((type) => container.removeEventListener(type, stop));
        container.removeEventListener('wheel', onWheel);
        window.removeEventListener('keydown', stop);
        onDone();
    };

    // A trackpad swipe-back keeps sending mostly horizontal wheel events after
    // the page changes. Only a vertical wheel means the user is scrolling.
    const onWheel = (event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) stop();
    };

    const tick = () => {
        if (container.scrollHeight !== lastHeight) {
            lastHeight = container.scrollHeight;
            container.scrollTop = target;
        }
        if (performance.now() - start > RESTORE_TIMEOUT_MS) {
            stop();
            return;
        }
        frameId = requestAnimationFrame(tick);
    };

    USER_SCROLL_EVENTS.forEach((type) => container.addEventListener(type, stop, {passive: true}));
    container.addEventListener('wheel', onWheel, {passive: true});
    window.addEventListener('keydown', stop);
    frameId = requestAnimationFrame(tick);

    return stop;
}
