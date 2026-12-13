'use strict';
var CACHE = 'dreams-core-v3';
var CORE = [
  './', 'index.html', 'offline.html', 'manifest.webmanifest',
  'assets/css/site.css', 'assets/js/legacy.js', 'assets/js/app.js',
  'assets/js/storage.js', 'assets/js/search.js',
  'assets/images/icon-192.png', 'assets/images/icon-512.png', 'assets/images/hero.webp',
  'data/checklists.json', 'data/resources.json', 'data/budget.json',
  'data/journey.json', 'data/emergency-plan.json'
];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(CORE); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf('dreams-core-') === 0 && key !== CACHE;
    }).map(function (key) { return caches.delete(key); }));
  }));
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  var url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(request, {ignoreSearch: request.mode === 'navigate'}).then(function (cached) {
      if (cached) return cached;
      return fetch(request).catch(function () {
        if (request.mode === 'navigate') return cache.match('offline.html');
        return Response.error();
      });
    });
  }));
});
