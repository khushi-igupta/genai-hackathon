const CACHE_NAME = 'trip-planner-cache-v1';

// A minimal list of URLs to pre-cache for the app shell to load.
// The rest will be cached on demand by the fetch handler.
const APP_SHELL_URLS = [
    '/',
    '/index.html',
];

// Install event: Fires when the browser installs the service worker.
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Pre-caching app shell');
                // addAll is atomic: if one file fails, the whole operation fails.
                return cache.addAll(APP_SHELL_URLS);
            })
    );
});

// Activate event: Fires when the service worker becomes active.
// This is a good place to clean up old caches.
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // If a cache is not in our whitelist, delete it.
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log(`[Service Worker] Deleting old cache: ${cacheName}`);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Fetch event: Fires for every network request made by the page.
self.addEventListener('fetch', (event) => {
    // We only want to cache GET requests. Other requests (POST, etc.) are not cacheable.
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        // Strategy: Cache, falling back to network.
        // This means we first check the cache for a response. If found, we return it.
        // If not found, we fetch from the network, add the response to the cache for next time, and then return it.
        caches.open(CACHE_NAME).then(async (cache) => {
            const cachedResponse = await cache.match(event.request);
            
            if (cachedResponse) {
                // Return the cached response immediately.
                return cachedResponse;
            }

            // If not in cache, fetch from the network.
            try {
                const networkResponse = await fetch(event.request);
                
                // Check if we received a valid response.
                if (networkResponse && networkResponse.ok) {
                    // Clone the response because a response is a stream and can only be consumed once.
                    // We need one for the cache and one for the browser.
                    const responseToCache = networkResponse.clone();
                    cache.put(event.request, responseToCache);
                }
                
                return networkResponse;
            } catch (error) {
                // This will happen if the network request fails, e.g., when the user is offline.
                console.error(`[Service Worker] Fetch failed for ${event.request.url}; user is likely offline.`, error);
                // The request will fail, as there is no cached response.
            }
        })
    );
});
