// =========================================================================
// --- LINGOFOX HIGH-PERFORMANCE SERVICE WORKER (PWA & NOTIFICATIONS) ---
// =========================================================================

const CACHE_NAME = 'lingofox-cache-v2';

// Pre-cached critical assets for instant, 60 FPS offline boot
const STATIC_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './css/base.css',
    './css/components.css',
    './css/practice-modes.css',
    './css/arcade-games.css',
    './js/main.js',
    './js/config/dbConfig.js',
    './js/data/vocabulary.js',
    './js/data/sentences.js',
    './js/utils/speechComparator.js',
    './js/services/audioService.js',
    './js/services/dbService.js',
    './js/services/progressService.js',
    './js/services/streakService.js',
    './js/services/questService.js',
    './js/services/mistakeService.js',
    './js/services/notificationService.js',
    './js/components/LevelCard.js',
    './js/components/LevelMap.js',
    './js/controllers/quizController.js',
    './js/controllers/dictationController.js',
    './js/controllers/speakingController.js',
    './js/controllers/scrambleController.js',
    './js/controllers/speedMatchController.js',
    './js/controllers/typingRushController.js',
    './js/controllers/foxManController.js',
    './js/controllers/streakModalController.js',
    './icons/icon.svg',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

// --- 1. INSTALL LIFECYCLE ---
self.addEventListener('install', (event) => {
    // Immediately take over from older versions
    self.skipWaiting();

    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[LingoFox SW] Pre-caching static assets for offline readiness...');
            return cache.addAll(STATIC_ASSETS).catch((err) => {
                console.warn('[LingoFox SW] Failed to cache some non-critical assets:', err);
            });
        })
    );
});

// --- 2. ACTIVATE LIFECYCLE ---
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        console.log('[LingoFox SW] Removing old cache version:', key);
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// --- 3. FETCH STRATEGY (CACHE-FIRST FOR MAXIMUM FLUIDITY) ---
self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);

    // Only cache GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Ignore Supabase, Google Analytics, .env files, or non-HTTP schemes
    if (!url.protocol.startsWith('http') || url.pathname.endsWith('/.env')) {
        return;
    }

    // Local static asset caching: Cache-First with Network Fallback
    if (url.origin === self.location.origin) {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                if (cachedResponse) {
                    // Update cache in the background (stale-while-revalidate)
                    fetch(request).then((networkResponse) => {
                        if (networkResponse && networkResponse.status === 200) {
                            const cloned = networkResponse.clone();
                            caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
                        }
                    }).catch(() => {
                        // Offline, silently ignore
                    });
                    return cachedResponse;
                }

                // If not in cache, fetch from network and store
                return fetch(request).then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const cloned = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
                    }
                    return networkResponse;
                }).catch(() => {
                    // If navigation request fails, return cached index.html
                    if (request.mode === 'navigate') {
                        return caches.match('./index.html');
                    }
                });
            })
        );
        return;
    }

    // External assets (Google Fonts, CDN): Stale-While-Revalidate
    if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com') || url.hostname.includes('cdn.jsdelivr.net')) {
        event.respondWith(
            caches.match(request).then((cached) => {
                const networkFetch = fetch(request).then((res) => {
                    if (res && res.status === 200) {
                        const cloned = res.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
                    }
                    return res;
                }).catch(() => cached);

                return cached || networkFetch;
            })
        );
    }
});

// --- 4. BACKGROUND REMINDER NOTIFICATION ENGINE ---
let reminderTimerId = null;

self.addEventListener('message', (event) => {
    const data = event.data;
    if (!data) return;

    if (data.type === 'SCHEDULE_REMINDER') {
        const delayMs = data.delayMs;
        if (reminderTimerId) clearTimeout(reminderTimerId);

        if (delayMs > 0 && delayMs < 2147483647) {
            console.log(`[LingoFox SW] Background reminder timer scheduled: in ${(delayMs / 60000).toFixed(1)} mins`);
            reminderTimerId = setTimeout(() => {
                trigger2000Notification();
            }, delayMs);
        }
    } else if (data.type === 'SHOW_NOTIFICATION') {
        const { title, options } = data;
        self.registration.showNotification(title, options);
    } else if (data.type === 'CANCEL_REMINDER') {
        if (reminderTimerId) {
            clearTimeout(reminderTimerId);
            reminderTimerId = null;
        }
    }
});

/**
 * 20:00 Günlük Pratik Bildirimini Tetikle
 */
function trigger2000Notification() {
    const title = '🦊 LingoFox: Günlük Pratik Zamanı!';
    const options = {
        body: 'Bugünkü serini (streak) korumak için 3 dakikanı ayır. Kelimeler seni bekliyor! 🔥',
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        tag: 'lingofox-daily-reminder',
        renotify: true,
        vibrate: [200, 100, 200],
        data: {
            url: './index.html'
        },
        actions: [
            { action: 'open_practice', title: '🚀 Pratik Yap' },
            { action: 'close', title: 'Sonra' }
        ]
    };

    self.registration.showNotification(title, options);
}

// --- 5. NOTIFICATION CLICK HANDLER ---
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'close') {
        return;
    }

    // Açık olan LingoFox penceresini bul ve öne getir, yoksa index.html aç
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            for (let i = 0; i < windowClients.length; i++) {
                const client = windowClients[i];
                if ((client.url.includes('index.html') || client.url.endsWith('/')) && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow('./index.html');
            }
        })
    );
});
