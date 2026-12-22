/* vasylian.com, studio edition: the house turns, its windows are links, day and evening, the rail of sites */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var T; try { T = JSON.parse($('#st').textContent); } catch (e) { return; }
var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = $('.hero'), house = $('.house'), day = $('.house .day'), info = $('.info'), cur = 0, touched = false, eve = false;
if (!house) return;
var links = $$('svg a', house);
function show(i) {
  cur = (i + T.sites.length) % T.sites.length; var s = T.sites[cur];
  links.forEach(function (a) { a.classList.toggle('is-cur', a.getAttribute('data-k') === s.k); });
  info.href = s.u; if (s.k === 'you') info.removeAttribute('target'); else info.target = '_blank'; $('b', info).textContent = s.n; $('span', info).textContent = s.m; $('em span', info).textContent = s.h; $('i', info).textContent = s.k === 'you' ? '13' : (cur + 1) + ' / 12';
}
links.forEach(function (a) { var k = a.getAttribute('data-k'), i = T.sites.findIndex(function (s) { return s.k === k; }); if (i < 0) return; ['pointerenter', 'focus'].forEach(function (n) { a.addEventListener(n, function () { touched = true; show(i); }); }); });
$$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { touched = true; show(cur + +b.getAttribute('data-step')); }); });
show(0);
if (!calm) setInterval(function () { if (!touched && !document.hidden && scrollY < innerHeight) show(cur + 1); }, 2800);

/* day / evening */
$$('.seg button').forEach(function (b) { b.addEventListener('click', function () { eve = b.getAttribute('data-e') === '1'; $$('.seg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (eve) { rest(function () { hero.classList.add('is-eve'); snow(); }); } else hero.classList.remove('is-eve'); }); });

/* turning: 29 pictures, loaded after the page is ready */
var small = innerWidth < 768, N = T.turn.length, R = T.rest, pos = R, imgs = [], ready = 0, asked = false, drag = null, moved = false;
function load() { if (asked) return; asked = true; var order = []; for (var d = 0; d < N; d++) { if (small && d % 2) continue; if (R - d >= 0) order.push(R - d); if (d && R + d < N) order.push(R + d); } (function next(q) { if (!order.length) return; var i = order.shift(), im = new Image(); im.onload = function () { im.decode ? im.decode().then(done, done) : done(); }; im.onerror = done; function done() { imgs[i] = im; ready++; next(); } im.src = T.base + ('0' + i).slice(-2) + (small ? 's' : '') + '.webp'; })(); }
function set(p) {
  p = Math.max(0, Math.min(N - 1, p)); pos = p; var i = Math.round(p); while (!imgs[i] && i !== R) i += i < R ? 1 : -1; if (small && (i - R) % 2) i += i < R ? 1 : -1;
  var src = i === R ? null : imgs[i].src; if (src) { if (turn.src !== src) turn.src = src; turn.style.opacity = 1; day.style.opacity = 0; } else { turn.style.opacity = 0; day.style.opacity = 1; }
  var P = T.turn[i]; links.forEach(function (a) { a.firstElementChild.setAttribute('points', P[a.getAttribute('data-k')]); });
}
var turn = new Image(); turn.alt = ''; turn.draggable = false; turn.style.opacity = 0; house.insertBefore(turn, day.parentNode.nextSibling);
function rest(cb) { if (Math.round(pos) === R) { set(R); if (cb) cb(); return; } var s = pos, t0 = performance.now(); (function f(t) { var k = Math.min(1, (t - t0) / 360); set(s + (R - s) * (1 - Math.pow(1 - k, 3))); k < 1 ? requestAnimationFrame(f) : (set(R), cb && cb()); })(t0); }
house.addEventListener('pointerdown', function (e) { if (eve || e.button) return; load(); drag = { x: e.clientX, p: pos }; moved = false; });
addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 5 && !moved) { moved = true; touched = true; } if (moved) set(drag.p + dx / (house.offsetWidth / (N * 1.15))); });
['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { drag = null; }); });
house.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true); house.addEventListener('dragstart', function (e) { e.preventDefault(); });
var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1200); };
addEventListener('load', function () { setTimeout(function () { idle(function () { var c = navigator.connection || {}; if (!c.saveData && !/2g|3g/.test(c.effectiveType || '')) { load(); if (!calm) hello(); } }); }, 700); });
/* a small turn on arrival shows that the house moves */
function hello() { var t = setInterval(function () { if (ready < (small ? 5 : 7)) return; clearInterval(t); if (touched || eve || scrollY > 400) return; var t0 = performance.now(); (function f(n) { if (drag || eve) return; var k = Math.min(1, (n - t0) / 1900); set(R + Math.sin(k * Math.PI) * 4); if (k < 1) requestAnimationFrame(f); else set(R); })(t0); }, 200); }

/* quiet snow, only in the evening picture */
var cv, cx, fl, run;
function snow() {
  if (calm) return; if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); house.appendChild(cv); cv.style.pointerEvents = 'none'; cx = cv.getContext('2d'); fl = []; for (var i = 0; i < 70; i++) fl.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, p: Math.random() * 6 }); }
  if (run) return; run = true; (function f(t) { if (!eve) { cx.clearRect(0, 0, cv.width, cv.height); run = false; return; } requestAnimationFrame(f); if (document.hidden || scrollY > innerHeight) return; var w = house.offsetWidth, h = house.offsetHeight; if (cv.width !== w) { cv.width = w; cv.height = h; } cx.clearRect(0, 0, w, h); cx.fillStyle = '#fff'; fl.forEach(function (s) { s.y += .0009 * s.z; s.p += .01; if (s.y > .95) { s.y = 0; s.x = Math.random(); } var a = Math.min(1, s.y * 8, (.95 - s.y) * 8) * Math.min(1, s.x * 8, (1 - s.x) * 8); cx.globalAlpha = Math.max(0, a) * s.z * .85; cx.beginPath(); cx.arc((s.x + Math.sin(s.p) * .006) * w, s.y * h, .7 + s.z * 1.5, 0, 6.3); cx.fill(); }); })();
}

/* rail */
var rail = $('.rail'), line = $('.rail__c i'), pv = $('[data-r="-1"]'), nx = $('[data-r="1"]');
if (rail) { var upd = function () { var m = rail.scrollWidth - rail.clientWidth, k = rail.clientWidth / rail.scrollWidth, p = m ? rail.scrollLeft / m : 0; line.style.setProperty('--w', k * 100 + '%'); line.style.setProperty('--x', p * (1 - k) / k * 100 + '%'); pv.disabled = p < .01; nx.disabled = p > .99; }; rail.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); [pv, nx].forEach(function (b) { b.addEventListener('click', function () { rail.scrollBy({ left: +b.getAttribute('data-r') * (rail.firstElementChild.offsetWidth + 20) * (innerWidth > 900 ? 2 : 1), behavior: calm ? 'auto' : 'smooth' }); }); }); }
})();
