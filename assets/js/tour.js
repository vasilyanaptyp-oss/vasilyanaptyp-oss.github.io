/* the room tour. Desktop: the scroll position picks a room. Phone: rooms are turned with a swipe or the arrows, the page scrolls freely.
   Between two rooms a short clip flies the camera; a sharp still and the client's live site on the wall take over at the end. */
(function () {
'use strict';
var root = document.querySelector('.tour'); if (!root) return;
var T; try { T = JSON.parse(document.getElementById('tour').textContent); } catch (e) { return; }
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, conn = navigator.connection || {}, slow = conn.saveData || /(^|-)2g/.test(conn.effectiveType || ''), mq = matchMedia('(max-width: 900px), (max-height: 560px)');
var stage = $('.tour__m', root), box = $('.tour__s', root), cards = $('.tour__c', root), stills = $$('img', stage), stories = $$('.story', root), dots = $$('.tour__n u', root), nav = $('.tour__n', root), prev = $('[data-t="-1"]', root), next = $('[data-t="1"]', root);
var N = stories.length, cur = 0, want = 0, busy = false, near = false, opened = false, vids = {}, avif = true, ticket = 0;
var phone = function () { return mq.matches; };
root.classList.add('is-live'); root.style.setProperty('--n', N - 1); nav.hidden = false;
(function () { var t = new Image(); t.onerror = function () { avif = false; }; t.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A='; })();

/* pictures and clips: only the neighbours of the current room are loaded */
function load(i) { var im = stills[i]; if (im && im.dataset.src) { var s = $('source', im.parentNode); if (s) s.srcset = s.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } return im; }
function clip(a, b) {
  if (calm || slow || b < 0 || b >= N) return null; var k = (b > a ? 'f' : 'b') + ('0' + Math.min(a, b)).slice(-2); if (vids[k]) return vids[k];
  var v = document.createElement('video'); v.muted = v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disableRemotePlayback = true; v.tabIndex = -1; v.preload = 'auto'; v.src = T.base + k + (phone() ? 's' : '') + '.mp4'; stage.appendChild(v); return (vids[k] = v);
}
function warm() { if (!near) return; load(cur); load(cur + 1); clip(cur, cur + 1); if (cur) { load(cur - 1); if (cur > 1 || !phone()) clip(cur, cur - 1); } }

/* the client's site as a sharp picture exactly on the wall screen (homography from the camera of the render) */
var wall = document.createElement('a'), pic = new Image(); wall.className = 'tour__w'; wall.href = '#tour-rooms'; wall.target = '_blank'; wall.rel = 'noopener'; wall.tabIndex = -1; wall.setAttribute('aria-hidden', 'true'); pic.alt = ''; pic.draggable = false; wall.appendChild(pic); stage.appendChild(wall);
function fit() {
  var c = T.corners[T.keys[cur - 1]]; if (!c) return; var w = stage.clientWidth, h = stage.clientHeight, s = Math.max(w / 16, h / 9), ox = (w - 16 * s) * (phone() ? .27 : .30), oy = (h - 9 * s) / 2, W = 1280, H = 800;
  var p = c.map(function (q) { return [ox + q[0] / 100 * 16 * s, oy + q[1] / 100 * 9 * s]; }), x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
  var a1 = x1 - x2, a2 = x3 - x2, a3 = x0 - x1 + x2 - x3, b1 = y1 - y2, b2 = y3 - y2, b3 = y0 - y1 + y2 - y3, d = a1 * b2 - a2 * b1, g = (a3 * b2 - a2 * b3) / d, q = (a1 * b3 - a3 * b1) / d;
  wall.style.transform = 'matrix3d(' + [(x1 - x0 + g * x1) / W, (y1 - y0 + g * y1) / W, 0, g / W, (x3 - x0 + q * x3) / H, (y3 - y0 + q * y3) / H, 0, q / H, 0, 0, 1, 0, x0, y0, 0, 1].join(',') + ')';
}
function live(i) {
  var k = T.keys[i - 1], me = ticket; if (!k || !T.corners[k]) return; var a = $('.story__l a', stories[i]); wall.href = a ? a.href : '#tour-rooms'; var src = T.base + 'hd-' + k + (avif ? '.avif' : '.jpg'), t = new Image();
  t.onload = function () { var on = function () { if (me === ticket && cur === i && !busy) { pic.src = src; fit(); wall.classList.add('is-on'); } }; t.decode ? t.decode().then(on, on) : on(); }; t.src = src;
}

function card(i) { var k = phone() ? Math.max(1, i) : i; stories.forEach(function (s, n) { var on = n === k; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', !on); s.inert = !on; }); dots.forEach(function (d, n) { d.classList.toggle('is-on', n === k); }); if (phone()) { prev.disabled = k <= 1; next.disabled = k >= N - 1; } else prev.disabled = next.disabled = false; }
function still(i) { load(i); stills.forEach(function (m, k) { m.classList.toggle('is-on', k === i); }); }
function arrive(i) { cur = i; busy = false; still(i); card(i); warm(); if (want !== cur) go(); else live(i); }
function go() {
  if (busy || want === cur) return; busy = true; ticket++; wall.classList.remove('is-on');
  var d = want > cur ? 1 : -1, one = Math.abs(want - cur) === 1, to = want, v = one ? clip(cur, to) : null, im = load(to); if (phone()) { if (cur > 0) card(to); } else stories[cur].classList.remove('is-on');
  var plain = function () { var ok = false, f = function () { if (!ok) { ok = true; arrive(to); } }; if (im.complete && im.naturalWidth) setTimeout(f, 120); else { im.addEventListener('load', f, { once: true }); setTimeout(f, 900); } };
  if (!v || v.error) return plain();
  var state = 0, guard = setTimeout(function () { if (!state) { state = 2; v.pause(); plain(); } }, cur === 0 ? 4000 : 1100);
  var end = function () { if (state === 2) return; state = 2; clearTimeout(guard); v.removeEventListener('ended', end); arrive(to); setTimeout(function () { v.classList.remove('is-on'); setTimeout(function () { try { v.currentTime = 0; } catch (e) {} }, 60); }, 240); };
  var shown = function () { if (state) return; state = 1; clearTimeout(guard); v.classList.add('is-on'); setTimeout(end, (v.duration || 2) * 1000 + 900); };
  v.addEventListener('ended', end); try { if (v.currentTime) v.currentTime = 0; } catch (e) {}
  /* the clip covers the still only when its first frame is really on the screen */
  if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(shown); else v.addEventListener('timeupdate', shown, { once: true });
  var p = v.play(); if (p && p.catch) p.catch(function () { if (!state) { state = 2; clearTimeout(guard); plain(); } });
}

/* desktop: scroll */
function span() { return (root.offsetHeight - innerHeight) / N; }
function onScroll() {
  var b = root.getBoundingClientRect(); document.documentElement.classList.toggle('in-tour', b.top < innerHeight * .4 && b.bottom > innerHeight * .7);
  if (!near && b.top < innerHeight * (phone() ? 1 : 1.6) && b.bottom > -innerHeight) { near = true; warm(); }
  if (phone()) { if (!opened) { var m = stage.getBoundingClientRect(); if (m.top < innerHeight * .45 && m.bottom > innerHeight * .3) { opened = true; want = 1; go(); } } return; }
  if (b.bottom < 0 || b.top > innerHeight) return; want = Math.max(0, Math.min(N - 1, Math.floor((72 - b.top) / span()))); go();
}
function jump(i) {
  if (phone()) { if (!busy || Math.abs(i - want) <= 1) { want = Math.max(1, Math.min(N - 1, i)); opened = true; go(); } return; }
  i = Math.max(0, Math.min(N - 1, i)); scrollTo({ top: root.offsetTop - 72 + span() * (i + .5), behavior: calm ? 'auto' : 'smooth' });
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', function () { fit(); onScroll(); });
var mode = function () { Object.keys(vids).forEach(function (k) { vids[k].remove(); }); vids = {}; busy = false; if (phone()) { want = cur = Math.max(opened ? 1 : 0, cur); } arrive(cur); }; mq.addEventListener ? mq.addEventListener('change', mode) : mq.addListener(mode);
[prev, next].forEach(function (b) { b.addEventListener('click', function () { jump(want + +b.getAttribute('data-t')); }); });
$$('[data-tour]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); phone() ? root.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) : jump(+a.getAttribute('data-tour')); }); });

/* phone: the card follows the finger, a swipe opens the next room */
var s0 = null;
box.addEventListener('touchstart', function (e) { if (!phone() || e.touches.length > 1) return; var t = e.touches[0]; s0 = { x: t.clientX, y: t.clientY, dx: 0, lock: 0, t: Date.now() }; cards.classList.remove('is-back'); }, { passive: true });
box.addEventListener('touchmove', function (e) { if (!s0) return; var t = e.touches[0], dx = t.clientX - s0.x, dy = t.clientY - s0.y; if (!s0.lock && Math.abs(dx) + Math.abs(dy) > 9) s0.lock = Math.abs(dx) > Math.abs(dy) * 1.15 ? 1 : 2; if (s0.lock !== 1) return; s0.dx = dx; var edge = (want <= 1 && dx > 0) || (want >= N - 1 && dx < 0); cards.style.setProperty('--dx', dx * (edge ? .12 : .34) + 'px'); }, { passive: true });
['touchend', 'touchcancel'].forEach(function (n) { box.addEventListener(n, function () { if (!s0) return; var s = s0; s0 = null; cards.classList.add('is-back'); cards.style.setProperty('--dx', '0px'); if (s.lock === 1) { var fast = Math.abs(s.dx) / Math.max(1, Date.now() - s.t) > .35; if (Math.abs(s.dx) > 54 || (fast && Math.abs(s.dx) > 22)) jump(want + (s.dx < 0 ? 1 : -1)); box.dataset.swiped = 1; setTimeout(function () { delete box.dataset.swiped; }, 60); } }); });
box.addEventListener('click', function (e) { if (box.dataset.swiped) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (busy) { var v = $('video.is-on', stage); if (v && v.paused) { v.play().catch(function () {}); } } });
still(0); card(0); onScroll();
})();
/* sections come in quietly */
(function () {
if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var g = [['.goods__h,.sec h2,.how__i,.facts,.trust,.ask'], ['.good'], ['.site'], ['.steps li'], ['.faq__list details']], io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -7% 0px', threshold: .06 });
g.forEach(function (q) { document.querySelectorAll(q[0]).forEach(function (el, i) { if (el.closest('.tour') || el.closest('.goods__h') !== null && el.tagName === 'H2' || el.getBoundingClientRect().top < innerHeight) return; el.classList.add('rv'); var sib = Array.prototype.indexOf.call(el.parentNode.children, el); el.style.setProperty('--d', q[0].charAt(0) === '.' && q[0].indexOf(',') < 0 ? sib % 4 : 0); io.observe(el); }); });
})();
