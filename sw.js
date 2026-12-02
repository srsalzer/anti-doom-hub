// Offline support. Bump VERSION whenever app files change so phones pick up the update.
var VERSION = 'hub-v4';
var SHELL = ['./', 'index.html', 'config.js', 'questions.js', 'picks.js', 'icon-180.png', 'manifest.webmanifest'];
var PHOTOS = 'hub-photos';

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== VERSION && k !== PHOTOS; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;

  // Background photos: cache as they load so the daily place still shows offline.
  if (url.hostname === 'images.unsplash.com'){
    e.respondWith(caches.open(PHOTOS).then(function(c){
      return c.match(req).then(function(hit){
        return hit || fetch(req).then(function(res){ c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // App files: answer from cache right away (works offline, ignores ?from=... in the URL),
  // and refresh the cache in the background for next time.
  var key = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(caches.open(VERSION).then(function(c){
    return c.match(key, { ignoreSearch: true }).then(function(hit){
      var net = fetch(req).then(function(res){
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(function(){ return hit; });
      return hit || net;
    });
  }));
});
