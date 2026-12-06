/* Catalog (index.html) and Buvvide page (buvvide.html). No network, no storage; loads only its own i18n file. */
(function () {
  'use strict';
  var LANGS = ['lv', 'ru', 'en', 'lt', 'et', 'pl'];
  var NAMES = { lv: 'Latviešu', ru: 'Русский', en: 'English', lt: 'Lietuvių', et: 'Eesti', pl: 'Polski' };
  var page = document.body.getAttribute('data-page');
  var SLUGS = [].map.call(document.querySelectorAll('[data-slug]'), function (e) { return e.getAttribute('data-slug'); })
    .filter(function (s, i, a) { return a.indexOf(s) === i; });
  var H = window.KHEIGHTS || {};
  var cs = document.currentScript;
  var base = cs && cs.src ? cs.src.replace(/catalog\.js(\?.*)?$/, '') : 'k/assets/';
  var m = /[?&]l=([a-z]{2})(?:&|$)/.exec(location.search);
  var lang = m && LANGS.indexOf(m[1]) >= 0 ? m[1] : 'lv';
  var calcLang = lang;
  var slug = SLUGS[0], mobile = false;
  var D;

  var BASE_URL = /^https?:$/.test(location.protocol) ? new URL('k/', location.href).href : 'https://vasylian.com/kalkulatori/k/';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function fixedHeight(s) { return (H[s] && H[s].h) || 900; }

  function loadLang(l, done) {
    if (window.KI18N && window.KI18N[l]) return done();
    var s = document.createElement('script');
    s.src = base + 'i18n/' + l + '.js';
    s.onload = done;
    s.onerror = function () { if (l !== 'lv') { lang = 'lv'; loadLang('lv', done); } };
    document.head.appendChild(s);
  }

  function applyStatic() {
    var C = D._cat;
    document.documentElement.lang = lang;
    document.title = page === 'buvvide' ? C.h1 : C.pageTitle;
    $$('[data-cat]').forEach(function (e) { var k = e.getAttribute('data-cat'); if (C[k] != null) e.textContent = C[k]; });
    $$('[data-slug]').forEach(function (e) {
      var s = e.getAttribute('data-slug'), T = D[s];
      var t = e.querySelector('[data-f=title]'), u = e.querySelector('[data-f=sub]');
      if (t) t.textContent = T.title;
      if (u) u.textContent = T.sub;
      var iframe = e.querySelector('iframe');
      if (iframe) iframe.setAttribute('title', T.title);
    });
    $$('.lbtn[data-l]').forEach(function (b) {
      if (b.getAttribute('data-l') === lang) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    var d = $('meta[name=description]');
    if (d) d.setAttribute('content', C.intro);
  }

  /* ---------- index ---------- */
  function snippetText() {
    var T = D[slug];
    return '<iframe src="' + BASE_URL + slug + '.html?l=' + calcLang + '" loading="lazy" style="width:100%;border:0" height="' + fixedHeight(slug) + '" title="' + T.title.replace(/"/g, '') + '"></iframe>';
  }
  var AUTOH = '<script>addEventListener("message",function(e){var d=e.data;if(d&&d.kalk==="h"&&typeof d.h==="number"&&d.h>0&&d.h<6000){var f=document.querySelectorAll("iframe");for(var i=0;i<f.length;i++)if(f[i].contentWindow===e.source)f[i].style.height=d.h+"px"}})<\/script>';

  function renderPreview() {
    var T = D[slug];
    $$('.card').forEach(function (c) { if (c.getAttribute('data-slug') === slug) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
    $('#pv-title').textContent = T.title;
    var fr = $('#pv-frame'), box = $('#pv-box');
    box.classList.toggle('mobile', mobile);
    var src = 'k/' + slug + '.html?l=' + calcLang;
    if (fr.getAttribute('data-src') !== src) { fr.setAttribute('data-src', src); fr.src = src; fr.style.height = fixedHeight(slug) + 'px'; }
    fr.setAttribute('title', T.title);
    $('#sn-code').value = snippetText();
    $('#sn-auto').value = AUTOH;
    $('#pv-open').href = src;
    $$('[data-w]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-w') === 'm') === mobile)); });
    $('#cl').value = calcLang;
  }
  function copy(ta, okEl) {
    var C = D._cat;
    function done(ok) { okEl.textContent = ok ? C.copied : C.copyFail; setTimeout(function () { okEl.textContent = ''; }, 2500); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(false); });
    else { ta.focus(); ta.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) { r = false; } done(r); }
  }
  function initIndex() {
    var cl = $('#cl');
    LANGS.forEach(function (l) { var o = document.createElement('option'); o.value = l; o.textContent = NAMES[l]; cl.appendChild(o); });
    cl.addEventListener('change', function () { calcLang = cl.value; renderPreview(); });
    $$('.card').forEach(function (c) {
      c.addEventListener('click', function (e) {
        e.preventDefault();
        slug = c.getAttribute('data-slug');
        history.replaceState(null, '', '#' + slug);
        renderPreview();
        $('#preview').scrollIntoView({ block: 'start' });
      });
    });
    $$('[data-w]').forEach(function (b) { b.addEventListener('click', function () { mobile = b.getAttribute('data-w') === 'm'; renderPreview(); }); });
    $('#sn-copy').addEventListener('click', function () { copy($('#sn-code'), $('#sn-ok')); });
    $('#sa-copy').addEventListener('click', function () { copy($('#sn-auto'), $('#sa-ok')); });
    var h = location.hash.replace('#', '');
    if (SLUGS.indexOf(h) >= 0) slug = h;
    window.addEventListener('message', function (e) {
      var d = e.data, fr = $('#pv-frame');
      if (d && d.kalk === 'h' && typeof d.h === 'number' && d.h > 0 && d.h < 6000 && e.source === fr.contentWindow) fr.style.height = d.h + 'px';
    });
  }

  /* ---------- buvvide ---------- */
  function renderBlocks() {
    $$('.block').forEach(function (b) {
      var s = b.getAttribute('data-slug'), fr = $('iframe', b);
      var src = 'k/' + s + '.html?l=' + lang;
      if (fr.getAttribute('data-src') !== src) { fr.setAttribute('data-src', src); fr.src = src; }
      $('a.own', b).href = src;
    });
    $$('.chip').forEach(function (c) { c.setAttribute('aria-label', D._cat.buvNav + ': ' + D[c.getAttribute('data-slug')].title); });
  }
  function initBuv() {
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (!(d && d.kalk === 'h' && typeof d.h === 'number' && d.h > 0 && d.h < 6000)) return;
      $$('.block iframe').forEach(function (f) { if (f.contentWindow === e.source) f.style.height = d.h + 'px'; });
    });
  }

  function setLang(l) {
    lang = l;
    loadLang(l, function () {
      D = window.KI18N[lang];
      applyStatic();
      if (page === 'index') { calcLang = lang; renderPreview(); } else renderBlocks();
    });
  }

  $$('.lbtn[data-l]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var l = b.getAttribute('data-l');
      history.replaceState(null, '', '?l=' + l + location.hash);
      setLang(l);
    });
  });
  if (page === 'index') initIndex(); else initBuv();
  setLang(lang);
})();
