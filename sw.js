// Offline support. Bump VERSION whenever app files change so phones pick up the update.
var VERSION = 'hub-v8';
var SHELL = ['./', 'index.html', 'config.js', 'questions.js', 'picks.js', 'shortcuts.js', 'icon-180.png', 'manifest.webmanifest'];
var PHOTOS = 'hub-photos';
var WAIT_MS = 3000;

self.addEventListener('install', function(e){
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores an old config.js.
  e.waitUntil(caches.open(VERSION).then(function(c){
    return c.addAll(SHELL.map(function(u){ return new Request(u, { cache: 'reload' }); }));
  }).then(function(){ return self.skipWaiting(); }));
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

  // App files: network first, so changes to the site show up on the next open.
  // Offline, or no answer within a few seconds: use the cached copy (ignores ?from=... in the URL).
  var key = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(caches.open(VERSION).then(function(c){
    var net = fetch(req, { cache: 'no-cache' }).then(function(res){
      if (res && res.ok) c.put(key, res.clone());
      return res;
    });
    var cached = function(){ return c.match(key, { ignoreSearch: true }); };
    var slow = new Promise(function(done){ setTimeout(done, WAIT_MS); }).then(cached);
    return Promise.race([net.catch(cached), slow.then(function(hit){ return hit || net; })])
      .then(function(res){ return res || net; });
  }));
});
