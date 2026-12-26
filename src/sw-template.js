// Keeps a copy of the whole web, so it opens without a connection.
// vite.config.js fills in the list of files and a version that changes with them.
const VERSION = "__VERSION__";
const FILES = __FILES__;
const PREFIX = "mind-the-slip-";
const CACHE = PREFIX + VERSION;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))));
});

// A new version takes over when every page of the old one is closed, so no page loses its files.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)))),
  );
});

const kept = async (request) => (await caches.open(CACHE)).match(request, { ignoreSearch: true });

// The page itself comes from the internet when it can, to get new games at once.
async function page(request) {
  const saved = await kept("./");
  const slow = new Promise((resolve) => setTimeout(resolve, 3000, saved));
  const fresh = fetch(request).then((response) => (response.ok ? response : (saved ?? response)));
  return saved ? Promise.race([fresh.catch(() => saved), slow]) : fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  if (request.mode === "navigate") return event.respondWith(page(request));
  event.respondWith(kept(request).then((saved) => saved ?? fetch(request)));
});
