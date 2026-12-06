/* Būvkalkulatori runtime: renders a calculator from KDEFS[slug] + KI18N[lang].
   No network except loading its own i18n file, no storage, no innerHTML. */
(function () {
  'use strict';
  var LANGS = ['lv', 'ru', 'en', 'lt', 'et', 'pl'];
  var slug = document.body.getAttribute('data-slug');
  var def = window.KDEFS && window.KDEFS[slug];
  var K = window.KCalc;
  if (!def || !K) return;

  function pickLang() {
    var m = /[?&]l=([a-z]{2})(?:&|$)/.exec(location.search);
    if (m && LANGS.indexOf(m[1]) >= 0) return m[1];
    if (!m) {
      var nl = (navigator.language || '').slice(0, 2).toLowerCase();
      if (LANGS.indexOf(nl) >= 0) return nl;
    }
    return 'lv';
  }
  var lang = pickLang();
  var cs = document.currentScript;
  var base = cs && cs.src ? cs.src.replace(/k\.js(\?.*)?$/, '') : 'assets/';

  function loadLang(l, done) {
    if (window.KI18N && window.KI18N[l]) return done(l);
    var s = document.createElement('script');
    s.src = base + 'i18n/' + l + '.js';
    s.onload = function () { done(l); };
    s.onerror = function () { if (l !== 'lv') loadLang('lv', done); };
    document.head.appendChild(s);
  }
  loadLang(lang, function (l) { lang = l; init(); });

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'class') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function txt(s) { return document.createTextNode(s); }

  function init() {
    var D = window.KI18N[lang];
    var T = D[slug], UI = D._ui, UN = D._units;
    var decComma = lang !== 'en';
    document.documentElement.lang = lang;
    document.title = T.title;
    function tr(k) { return Object.prototype.hasOwnProperty.call(T, k) ? T[k] : (Object.prototype.hasOwnProperty.call(UI, k) ? UI[k] : k); }
    function unit(u) { return u && Object.prototype.hasOwnProperty.call(UN, u) ? UN[u] : (u || ''); }
    function loc(s) { return decComma ? String(s) : String(s).replace(',', '.'); }          // authored values use a comma
    function fnum(n, d) { return K.fmt(n, d, lang); }

    var app = document.getElementById('app');
    app.textContent = '';
    var els = {};            // id -> {wrap, input|radios, err}
    var form = el('form', { class: 'form', novalidate: '', autocomplete: 'off' });
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    var head = el('header', { class: 'head' }, [el('h1', { text: T.title }), el('p', { class: 'sub', text: T.sub })]);

    var illBox = null;
    if (def.illBy) { illBox = el('div', { class: 'ill', 'aria-hidden': 'true' }); form.appendChild(illBox); }

    var secEl = null;
    def.fields.forEach(function (f) {
      if (f.sec) { secEl = el('h2', { class: 'sec', text: tr(f.sec) }); secEl.setAttribute('data-for', f.id); form.appendChild(secEl); }
      var wrap = el('div', { class: 'f f-' + f.type, 'data-f': f.id });
      var hint = f.hint ? el('p', { class: 'hint', id: 'h_' + f.id, text: tr(f.hint) }) : null;
      var err = el('p', { class: 'err', id: 'e_' + f.id, role: 'alert' });
      var rec = { wrap: wrap, err: err, f: f, sec: f.sec ? secEl : null };
      if (f.type === 'num') {
        var input = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', id: 'f_' + f.id, name: f.id,
          maxlength: '14', spellcheck: 'false', 'aria-describedby': (hint ? 'h_' + f.id + ' ' : '') + 'e_' + f.id });
        if (f.ph) input.setAttribute('placeholder', loc(f.ph));
        var box = el('div', { class: 'in' }, [input, f.unit ? el('span', { class: 'u', text: unit(f.unit) }) : null]);
        wrap.appendChild(el('label', { for: 'f_' + f.id, text: tr(f.lab) }));
        wrap.appendChild(box);
        input.addEventListener('beforeinput', function (e) {
          if (e.inputType && e.inputType.indexOf('insert') === 0 && typeof e.data === 'string' && !/^[0-9.,\s]*$/.test(e.data)) e.preventDefault();
        });
        input.addEventListener('input', update);
        rec.input = input;
      } else if (f.type === 'sel') {
        var sel = el('select', { id: 'f_' + f.id, name: f.id, 'aria-describedby': (hint ? 'h_' + f.id + ' ' : '') + 'e_' + f.id });
        f.opts.forEach(function (o) { sel.appendChild(el('option', { value: o.v, text: tr(o.l) + (o.u ? ' ' + unit(o.u) : '') })); });
        wrap.appendChild(el('label', { for: 'f_' + f.id, text: tr(f.lab) }));
        wrap.appendChild(el('div', { class: 'in sel' }, [sel]));
        sel.addEventListener('change', function () { applySet(f, sel.value); update(); });
        rec.input = sel;
      } else {
        var fs = el('fieldset', { class: 'seg' }, [el('legend', { text: tr(f.lab) })]);
        var row = el('div', { class: 'segrow', role: 'radiogroup', 'aria-label': tr(f.lab) });
        rec.radios = [];
        f.opts.forEach(function (o) {
          var r = el('input', { type: 'radio', name: f.id, value: o.v, id: 'f_' + f.id + '_' + o.v });
          r.addEventListener('change', update);
          rec.radios.push(r);
          row.appendChild(el('label', { class: 'segopt' }, [r, el('span', { text: tr(o.l) })]));
        });
        fs.appendChild(row);
        wrap.appendChild(fs);
      }
      if (hint) wrap.appendChild(hint);
      wrap.appendChild(err);
      els[f.id] = rec;
      form.appendChild(wrap);
    });

    var clear = el('button', { type: 'button', class: 'btn', text: UI.clear });
    form.appendChild(el('div', { class: 'actions' }, [clear]));

    var res = el('section', { class: 'res', 'aria-labelledby': 'res_h' });
    var resBody = el('div', { class: 'resbody', 'aria-live': 'polite' });
    res.appendChild(el('h2', { id: 'res_h', class: 'rtitle', text: UI.result }));
    res.appendChild(resBody);

    var grid = el('div', { class: 'grid' }, [form, res]);
    var utm = 'https://vasylian.com/?utm_source=kalkulators&utm_medium=' + slug;
    var credit = el('p', { class: 'credit' }, [txt(UI.footer + ': '),
      el('a', { href: utm, target: '_blank', rel: 'noopener', text: 'vasylian.com' }), txt(' · '),
      el('a', { href: utm, target: '_blank', rel: 'noopener', text: UI.custom, class: 'custom' })]);
    app.appendChild(head); app.appendChild(grid); app.appendChild(credit);

    function setDefault(f) {
      var r = els[f.id];
      if (f.type === 'num') r.input.value = f.def != null ? loc(f.def) : '';
      else if (f.type === 'sel') r.input.value = f.def != null ? f.def : f.opts[0].v;
      else r.radios.forEach(function (x) { x.checked = x.value === (f.def != null ? f.def : f.opts[0].v); });
    }
    function applySet(f, v) {
      f.opts.forEach(function (o) {
        if (o.v === v && o.set) for (var k in o.set) if (els[k]) els[k].input.value = loc(o.set[k]);
      });
    }
    def.fields.forEach(setDefault);
    clear.addEventListener('click', function () {
      def.fields.forEach(setDefault);
      update();
      var first = form.querySelector('.f:not([hidden]) input[type=text]');
      if (first) first.focus();
    });

    function raw() {
      var o = {};
      def.fields.forEach(function (f) {
        var r = els[f.id];
        if (f.type === 'seg') { o[f.id] = f.opts[0].v; r.radios.forEach(function (x) { if (x.checked) o[f.id] = x.value; }); }
        else o[f.id] = r.input.value;
      });
      return o;
    }

    function limitMsg(kind, f) {
      var v = kind === 'min' ? f.min : f.max;
      return UI[kind].replace('{0}', fnum(v, v % 1 ? 2 : 0) + (f.unit && unit(f.unit) ? '\u00a0' + unit(f.unit) : ''));
    }

    var lastH = 0;
    function report() {
      if (window.parent === window) return;
      var h = Math.ceil(app.getBoundingClientRect().height);
      if (h === lastH) return;
      lastH = h;
      try { window.parent.postMessage({ kalk: 'h', slug: slug, h: h }, '*'); } catch (e) { /* ignore */ }
    }

    function renderIll(vals) {
      if (!illBox) return;
      var id = 'ill-' + (def.illPrefix || '') + vals[def.illBy];
      if (illBox.getAttribute('data-id') === id) return;
      illBox.textContent = '';
      illBox.setAttribute('data-id', id);
      var t = document.getElementById(id);
      if (t && t.content) illBox.appendChild(t.content.cloneNode(true));
    }

    function renderResult(r) {
      resBody.textContent = '';
      if (r.ok) {
        var bigs = el('div', { class: 'bigs' });
        var dl = el('dl', { class: 'rows' });
        r.rows.forEach(function (row) {
          if (row.sec) { dl.appendChild(el('dt', { class: 'rsec', text: tr(row.sec) })); dl.appendChild(el('dd', { class: 'rsec' })); return; }
          var val;
          if (row.items) val = el('span', { class: 'v', 'data-k': row.k, text: row.items.map(function (i) { return i.n + ' \u00d7 ' + fnum(i.size, i.size % 1 ? 1 : 0) + '\u00a0' + unit('l'); }).join(' + ') });
          else if (row.txt) val = el('span', { class: 'v', 'data-k': row.k, text: tr(row.txt) });
          else {
            val = el('span', { class: 'v', 'data-k': row.k, 'data-v': String(row.v), text: fnum(row.v, row.d) });
          }
          var u = row.u ? el('span', { class: 'ru', text: (row.u === 'deg' ? '' : '\u00a0') + unit(row.u) }) : null;
          if (row.big) {
            bigs.appendChild(el('div', { class: 'big' }, [el('div', { class: 'bl', text: tr(row.k) }), el('div', { class: 'bv' }, [val, u])]));
          } else {
            dl.appendChild(el('dt', { text: tr(row.k) }));
            dl.appendChild(el('dd', null, [val, u]));
          }
        });
        resBody.appendChild(bigs);
        resBody.appendChild(dl);
        r.warn.forEach(function (k) { resBody.appendChild(el('p', { class: 'note warn', text: tr(k) })); });
        r.notes.forEach(function (k) { resBody.appendChild(el('p', { class: 'note', text: tr(k) })); });
      } else if (r.error) {
        resBody.appendChild(el('p', { class: 'msg bad', text: tr(r.error) }));
      } else {
        resBody.appendChild(el('p', { class: 'msg', text: UI.empty }));
      }
    }

    function update() {
      var rawv = raw();
      var r = K.run(def, rawv);
      var vals = {};
      def.fields.forEach(function (f) {
        if (f.type === 'num') return;
        vals[f.id] = rawv[f.id];
        var ok = f.opts.some(function (o) { return o.v === rawv[f.id]; });
        if (!ok) vals[f.id] = f.def != null ? f.def : f.opts[0].v;
      });
      def.fields.forEach(function (f) {
        var rec = els[f.id];
        var shown = K.isShown(f, vals);
        rec.wrap.hidden = !shown;
        if (rec.sec) rec.sec.hidden = !shown;
        var code = r.errors && r.errors[f.id];
        var msg = '';
        if (code && shown) msg = code === 'min' || code === 'max' ? limitMsg(code, f) : UI[code] || UI.bad;
        rec.err.textContent = msg;
        rec.wrap.classList.toggle('invalid', !!msg);
        if (rec.input && f.type === 'num') { if (msg) rec.input.setAttribute('aria-invalid', 'true'); else rec.input.removeAttribute('aria-invalid'); }
      });
      renderIll(vals);
      renderResult(r);
      report();
    }
    update();
    if (window.ResizeObserver) new ResizeObserver(report).observe(app);
    window.addEventListener('load', report);
    report();
  }
})();
