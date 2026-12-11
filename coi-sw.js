/* Arcade smooth-audio worker (2026-12-10).
   GitHub Pages can't send response headers, and the games' audio only runs off the main thread in the threaded
   Godot engine, which needs the page to be "cross-origin isolated" (COOP + COEP headers). This worker adds them:
   - play.html / play-game.html page loads get COOP same-origin + COEP require-corp;
   - every same-origin file gets COEP + CORP same-origin (harmless on every other page);
   - anything from another site, and every other page, passes through untouched.
   play.js falls back to the no-threads engine whenever the page is not isolated, so this worker failing never
   breaks a game — it only means the old (choppier) audio. */
var PLAY = /\/play(-game)?(\.html)?$/;
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var r = e.request, u;
  try { u = new URL(r.url); } catch (x) { return; }
  if (u.origin !== self.location.origin || r.method !== 'GET') return;
  if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
  var nav = r.mode === 'navigate';
  if (nav && !PLAY.test(u.pathname)) return;            // other pages: not touched at all
  e.respondWith(fetch(r).then(function(res){
    if (!res || res.status === 0 || res.type === 'opaque') return res;
    var h = new Headers(res.headers);
    h.set('Cross-Origin-Embedder-Policy', 'require-corp');
    h.set('Cross-Origin-Resource-Policy', 'same-origin');
    if (nav) h.set('Cross-Origin-Opener-Policy', 'same-origin');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  }));
});
