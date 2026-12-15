(function () {
'use strict';
var D = {}; try { D = JSON.parse(document.getElementById('data').textContent); } catch (e) {}
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var store = { set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
var hdr = $('#hdr');
var onScroll = function () { if (hdr) hdr.classList.toggle('is-dark', window.scrollY > 24); };
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
var lang = $('#lang');
if (lang) {
document.addEventListener('click', function (e) { if (lang.open && !lang.contains(e.target)) lang.open = false; });
document.addEventListener('keydown', function (e) {
if (e.key === 'Escape' && lang.open) { lang.open = false; var s = $('summary', lang); if (s) s.focus(); }
});
}
$$('a[hreflang]').forEach(function (a) {
a.addEventListener('click', function () { store.set('lang', a.getAttribute('hreflang')); });
});
var dock = $('#dock'), cta = $('#heroCta') || $('.phero'), contact = $('#contact');
if (dock && 'IntersectionObserver' in window) {
var past = false, atContact = false;
var sync = function () { dock.classList.toggle('is-on', past && !atContact); };
if (cta) new IntersectionObserver(function (es) { past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; sync(); }).observe(cta);
else { past = true; sync(); }
if (contact) new IntersectionObserver(function (es) { atContact = es[0].isIntersecting; sync(); }, { rootMargin: '0px 0px -30% 0px' }).observe(contact);
}
var form = $('#brief');
if (form && D.tail) {
var note = $('#briefNote'), noteText = note ? note.textContent : '';
var val = function (n) { var i = form.elements[n]; return i ? i.value.replace(/\s+/g, ' ').trim() : ''; };
var text = function () {
var v = { a: val('a'), b: val('b'), c: val('c') }, parts = [];
D.tail.forEach(function (p, i) {
var k = ['a', 'b', 'c'][i];
if (k === 'c' && !v.c) return;
parts.push(p.replace('{' + k + '}', v[k] || '...'));
});
return form.getAttribute('data-intro') + ' ' + parts.join('. ');
};
var hrefs = function () {
var m = encodeURIComponent(text());
$$('[data-send]', form).forEach(function (a) {
var k = a.getAttribute('data-send');
if (k === 'wa') a.href = 'https://wa.me/' + D.wa + '?text=' + m;
if (k === 'mail') a.href = 'mailto:' + D.mail + '?subject=' + encodeURIComponent(D.subject) + '&body=' + m;
});
};
form.addEventListener('input', hrefs);
var sendWa = function () { hrefs(); var w = $('[data-send=wa]', form); if (w) w.click(); };
form.addEventListener('submit', function (e) { e.preventDefault(); sendWa(); });
var fields = $$('input', form);
fields.forEach(function (f, i) {
f.addEventListener('keydown', function (e) {
if (e.key !== 'Enter' || e.isComposing) return;
e.preventDefault();
if (i < fields.length - 1) fields[i + 1].focus(); else sendWa();
});
});
var ml = $('[data-send=mail]', form);
if (ml && note && note.getAttribute('data-mailcopied')) ml.addEventListener('click', function () {
var t = text();
var show = function () { note.textContent = note.getAttribute('data-mailcopied'); note.classList.add('is-ok'); setTimeout(function () { note.textContent = noteText; note.classList.toggle('is-ok', false); }, 15000); };
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(show, show); else show();
});
var tg = $('[data-send=tg]', form);
if (tg) tg.addEventListener('click', function () {
var t = text();
var done = function () { if (note) { note.textContent = note.getAttribute('data-copied'); note.classList.add('is-ok'); setTimeout(function () { note.textContent = noteText; note.classList.remove('is-ok'); }, 6000); } };
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
});
hrefs();
}
var chips = $$('#chips .chip');
if (chips.length) {
var apply = function (f) {
chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-f') === f ? 'true' : 'false'); });
$$('[data-filter]').forEach(function (list) {
var shown = 0;
$$('[data-type]', list).forEach(function (li) {
var ok = f === 'all' || (' ' + li.getAttribute('data-type') + ' ').indexOf(' ' + f + ' ') > -1;
li.hidden = !ok; if (ok) shown += 1;
});
var sec = list.closest('section'); if (sec) sec.hidden = !shown;
});
};
chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.getAttribute('data-f')); }); });
}
})();
(function () {
'use strict';
if (!/[?&](gclid|gbraid|wbraid)=/.test(location.search)) return;
var ID = 'AW-18554717189', SEND = ID + '/bB3BCOKl0LYdEIWIyo9F';
window.dataLayer = window.dataLayer || [];
var gtag = function () { window.dataLayer.push(arguments); };
window.gtag = gtag;
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
gtag('set', 'url_passthrough', true);
gtag('js', new Date());
gtag('config', ID);
var s = document.createElement('script');
s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
document.head.appendChild(s);
var sent = false;
document.addEventListener('click', function (e) {
var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
if (!a || sent) return;
var h = a.getAttribute('href') || '';
if (/^(mailto:|tel:|viber:)|wa\.me\/|api\.whatsapp\.com|t\.me\/|vasylian\.com\/start\//.test(h)) {
sent = true;
gtag('event', 'conversion', { send_to: SEND, value: 1.0, currency: 'UAH', transport_type: 'beacon' });
}
}, true);
})();
