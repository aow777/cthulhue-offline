/*
 * CthulHue service worker (AGPL-3.0).
 * Original app: https://github.com/LabcraftStudio/CthulHue by Sarah at Labcraft Studio.
 * build.py copies this file to sw.js and fills in the cache version and precache list.
 * A new cache name drops every previous cthulhue- cache on activate, so an update replaces it.
 */
const CACHE = 'cthulhue-5c6203e45e8c2d01';
const PRECACHE = [
  "./",
  "./apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./lib/jszip/LICENSE.markdown",
  "./lib/jszip/jszip.min.js",
  "./lib/three-mesh-bvh/LICENSE",
  "./lib/three-mesh-bvh/index.module.js",
  "./lib/three/LICENSE",
  "./lib/three/addons/controls/OrbitControls.js",
  "./lib/three/addons/controls/TrackballControls.js",
  "./lib/three/addons/lines/Line2.js",
  "./lib/three/addons/lines/LineGeometry.js",
  "./lib/three/addons/lines/LineMaterial.js",
  "./lib/three/addons/lines/LineSegments2.js",
  "./lib/three/addons/lines/LineSegmentsGeometry.js",
  "./lib/three/three.module.min.js",
  "./manifest.webmanifest",
  "./samples/octopus.zip",
  "./swatches/CthulHue-swatch-prints.zip"
];

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('cthulhue-') && key !== CACHE).map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;
  event.respondWith(fromCacheOrNetwork(request));
});

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(PRECACHE.map(async (url) => {
    const response = await fetch(new Request(url, { cache: 'reload' }));
    if (!response.ok) throw new Error('precache ' + response.status + ' ' + url);
    // Store a fresh response so a redirect cannot make cache.put reject.
    const body = await response.blob();
    const stored = new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: new Headers(response.headers)
    });
    await cache.put(url, stored);
  }));
}

async function fromCacheOrNetwork(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok && (fresh.type === 'basic' || fresh.type === 'default')) {
      await cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (err) {
    if (request.mode === 'navigate') {
      const fallback = await cachedIndex(cache);
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function cachedIndex(cache) {
  for (const key of ['./index.html', 'index.html', './', '.']) {
    const hit = await cache.match(key, { ignoreSearch: true });
    if (hit) return hit;
  }
  return null;
}
