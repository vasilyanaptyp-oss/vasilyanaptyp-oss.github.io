/* Būvkalkulatori: pure formulas + input validation. No DOM, no network.
   Works in the browser (window.KCalc) and in node (globalThis.KCalc). */
(function (g) {
  'use strict';
  var EPS = 1e-9;
  var PI = Math.PI;

  function ceil(x) { return Math.ceil(x - EPS); }
  function floor(x) { return Math.floor(x + EPS); }
  function round(x, d) {
    var m = Math.pow(10, d || 0);
    return Math.round(x * m + (x >= 0 ? 1e-7 : -1e-7)) / m;
  }
  function ceilTo(x, d) {
    var m = Math.pow(10, d || 0);
    return Math.ceil(x * m - 1e-7) / m;
  }

  /* Parse what a person typed. Only digits and one decimal separator (, or .) are numbers. */
  function parseNum(s) {
    if (typeof s === 'number') {
      if (!isFinite(s)) return { st: 'bad', v: null };
      return s < 0 ? { st: 'neg', v: null } : { st: 'ok', v: s };
    }
    s = String(s == null ? '' : s).replace(/[\s  ]/g, '');
    if (s === '') return { st: 'empty', v: null };
    if (/^-\d*[.,]?\d*$/.test(s) && /\d/.test(s)) return { st: 'neg', v: null };
    if (!/^\d*[.,]?\d*$/.test(s) || !/\d/.test(s)) return { st: 'bad', v: null };
    return { st: 'ok', v: parseFloat(s.replace(',', '.')) };
  }

  /* Display: comma decimal, narrow no-break space thousands (same for lv and ru). */
  function fmt(n, d, lang) {
    d = d || 0;
    var en = lang === 'en';
    var s = round(n, d).toFixed(d);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : ' ');
    return p.join(en ? '.' : ',');
  }

  function isShown(f, vals) {
    if (!f.show) return true;
    for (var k in f.show) {
      if (!Object.prototype.hasOwnProperty.call(f.show, k)) continue;
      var allowed = [].concat(f.show[k]);
      if (allowed.indexOf(vals[k]) < 0) return false;
    }
    return true;
  }

  /* raw: {fieldId: string}. Returns {ok, rows, notes, warn} or {ok:false, errors, missing, error} */
  function run(def, raw) {
    var vals = {}, errors = {}, missing = false;
    raw = raw || {};
    def.fields.forEach(function (f) {
      var shown = isShown(f, vals);
      if (f.type === 'num') {
        var p = parseNum(raw[f.id]);
        var empty = f.empty != null ? f.empty : 0;
        if (p.st === 'empty') {
          if (f.req && shown) missing = true;
          vals[f.id] = empty;
          return;
        }
        if (p.st !== 'ok') {
          if (shown) errors[f.id] = p.st;
          vals[f.id] = empty;
          return;
        }
        var v = p.v;
        if (shown) {
          if (f.min != null && v < f.min - EPS) errors[f.id] = 'min';
          else if (f.max != null && v > f.max + EPS) errors[f.id] = 'max';
          else if (f.int && Math.abs(v - Math.round(v)) > 1e-9) errors[f.id] = 'int';
        }
        vals[f.id] = v;
      } else {
        var ok = null;
        for (var i = 0; i < f.opts.length; i++) if (f.opts[i].v === raw[f.id]) ok = f.opts[i].v;
        vals[f.id] = ok != null ? ok : f.def != null ? f.def : f.opts[0].v;
      }
    });
    if (Object.keys(errors).length) return { ok: false, errors: errors };
    if (missing) return { ok: false, missing: true, errors: {} };
    var r = calcs[def.calc](vals);
    if (r.empty) return { ok: false, missing: true, errors: {} };
    if (r.error) return { ok: false, errors: {}, error: r.error };
    for (var j = 0; j < r.rows.length; j++) {
      var row = r.rows[j];
      if (row.v != null && !isFinite(row.v)) return { ok: false, errors: {}, error: 'overflow' };
    }
    r.ok = true;
    r.notes = r.notes || [];
    r.warn = r.warn || [];
    return r;
  }

  var calcs = {};

  /* ---------- 1. Betons ---------- */
  var MIX = {
    c16: { c: 300, s: 790, g: 1100, w: 190 },
    c20: { c: 350, s: 750, g: 1100, w: 190 },
    c25: { c: 400, s: 720, g: 1090, w: 190 }
  };
  var CONCRETE_DENSITY = 2400; // kg/m3, fresh normal-weight concrete
  calcs.betons = function (v) {
    var vol;
    if (v.mode === 'strip') vol = v.sl * (v.sw / 100) * (v.sh / 100);
    else if (v.mode === 'slab') vol = v.pl * v.pw * (v.pt / 100);
    else {
      var a = v.shape === 'round' ? PI * Math.pow(v.d / 100, 2) / 4 : Math.pow(v.d / 100, 2);
      vol = v.n * a * v.ph;
    }
    var tot = ceilTo(vol * (1 + v.res / 100), 2);
    var m = MIX[v.cls];
    var cement = ceil(m.c * tot);
    return {
      rows: [
        { k: 'volnet', v: vol, d: 2, u: 'm3' },
        { k: 'vol', v: tot, d: 2, u: 'm3', big: true },
        { k: 'mass', v: tot * CONCRETE_DENSITY / 1000, d: 2, u: 't' },
        { sec: 'mix' },
        { k: 'cement', v: cement, d: 0, u: 'kg' },
        { k: 'bags', v: ceil(cement / 25), d: 0, u: 'pcs' },
        { k: 'sand', v: ceil(m.s * tot), d: 0, u: 'kg' },
        { k: 'gravel', v: ceil(m.g * tot), d: 0, u: 'kg' },
        { k: 'water', v: ceil(m.w * tot), d: 0, u: 'l' }
      ],
      notes: ['approx']
    };
  };

  /* ---------- 2. Mura bloki / kiegeli ---------- */
  var BLOCKS = {
    b65: [250, 120, 65], b88: [250, 120, 88],
    k38: [250, 380, 238], k25: [375, 250, 238],
    g20: [600, 200, 300], g30: [600, 300, 200]
  };
  var MORTAR_WASTE = 0.10;
  calcs.bloki = function (v) {
    var L, T, H;
    if (v.blk === 'custom') { L = v.bl; T = v.bt; H = v.bh; }
    else { L = BLOCKS[v.blk][0]; T = BLOCKS[v.blk][1]; H = BLOCKS[v.blk][2]; }
    var area = v.wl * v.wh - v.open;
    if (area <= 0) return { error: 'netArea' };
    var j = v.j, n = parseInt(v.lay, 10);
    var perM2 = n * 1e6 / ((L + j) * (H + j));       // pieces per m2 of wall face
    var count = ceil(area * perM2 * (1 + v.res / 100));
    var thick = n * T + (n - 1) * j;                 // mm
    var exact = area * perM2;                         // pieces without reserve
    var mortarNet = area * thick / 1000 - exact * L * H * T / 1e9;   // m3
    if (mortarNet < 0) mortarNet = 0;
    var mortar = mortarNet * (1 + MORTAR_WASTE);
    return {
      rows: [
        { k: 'area', v: area, d: 2, u: 'm2' },
        { k: 'thick', v: thick, d: 0, u: 'mm' },
        { k: 'per', v: perM2, d: 1, u: 'pcsm2' },
        { k: 'count', v: count, d: 0, u: 'pcs', big: true },
        { k: 'mortar', v: mortar, d: 2, u: 'm3' },
        { k: 'mortarL', v: mortar * 1000, d: 0, u: 'l' }
      ],
      notes: ['mortar_n']
    };
  };

  /* ---------- 3. Jumta segums ---------- */
  var LAP = 0.15;          // m, end lap of two sheets stacked up the slope
  var EAVE_EXTRA = 0.05;   // m, sheet sticks out over the gutter
  var HIP_WASTE = 0.12;
  calcs.jumts = function (v) {
    var Lb = v.L, Wb = v.W;
    var hip = v.type === 'hip';
    var span = hip ? Math.min(Lb, Wb) : Wb;          // building width the pitch is measured over
    var tan = v.inp === 'angle' ? Math.tan(v.alpha * PI / 180) : v.hr / (span / 2);
    var alpha = Math.atan(tan) * 180 / PI;
    if (alpha < 5 - 1e-6 || alpha > 75 + 1e-6) return { error: 'pitch' };
    var cos = Math.cos(alpha * PI / 180);
    var Lp = Lb + 2 * v.o, Wp = Wb + 2 * v.o;
    var area = Lp * Wp / cos;
    var half = (hip ? Math.min(Lp, Wp) : Wp) / 2;
    var slope = half / cos;                           // rafter length eave to ridge, with overhang
    var sw = v.sw, sheets, shLen = null;
    var rows = [];
    if (!hip) {
      var cols = ceil(Lp / sw);
      var rowsUp = 1;
      if (v.cut === 'fixed') {
        if (v.sl <= LAP + 0.1) return { error: 'sheetShort' };
        shLen = v.sl;
        rowsUp = slope <= v.sl + EPS ? 1 : ceil((slope - LAP) / (v.sl - LAP));
      } else {
        shLen = ceilTo(slope + EAVE_EXTRA, 2);
      }
      sheets = 2 * cols * rowsUp;
    } else {
      var effLen = v.cut === 'fixed' ? v.sl : slope;
      if (v.cut === 'fixed' && v.sl <= LAP + 0.1) return { error: 'sheetShort' };
      sheets = ceil(area * (1 + HIP_WASTE) / (sw * effLen));
      shLen = v.cut === 'fixed' ? v.sl : ceilTo(slope + EAVE_EXTRA, 2);
    }
    var ridge, hipLen = 0, verge = 0;
    if (!hip) {
      ridge = Lp;
      verge = 4 * slope;
    } else {
      var mn = Math.min(Lp, Wp);
      ridge = Math.abs(Lp - Wp);
      var tn = Math.tan(alpha * PI / 180);
      hipLen = 4 * (mn / 2) * Math.sqrt(2 + tn * tn);
    }
    rows.push({ k: 'area', v: area, d: 2, u: 'm2' });
    rows.push({ k: 'pitch', v: alpha, d: 1, u: 'deg' });
    rows.push({ k: 'rafter', v: slope, d: 2, u: 'm' });
    rows.push({ k: 'sheets', v: sheets, d: 0, u: 'pcs', big: true });
    rows.push({ k: 'shlen', v: shLen, d: 2, u: 'm' });
    rows.push({ k: 'ridge', v: ridge, d: 2, u: 'm' });
    if (hip) rows.push({ k: 'hips', v: hipLen, d: 2, u: 'm' });
    else rows.push({ k: 'verge', v: verge, d: 2, u: 'm' });
    rows.push({ k: 'screws', v: ceil(area * v.scr), d: 0, u: 'pcs' });
    var notes = [hip ? 'hipNote' : 'gableNote'];
    var warn = [];
    if (v.cut !== 'fixed' && shLen > 6.0) warn.push('longSheet');
    return { rows: rows, notes: notes, warn: warn };
  };

  /* ---------- 4. Krasas patērins ---------- */
  calcs.krasa = function (v) {
    var area = v.wl * v.wh + v.ca - v.open;
    if (v.wl * v.wh + v.ca <= 0) return { empty: true };
    if (area <= 0) return { error: 'netArea' };
    var litres = area * v.c * v.cons * (1 + v.res / 100);
    var units = ceil(litres / 2.5);               // number of 2.5 l units to buy
    var n10 = Math.floor(units / 4), r = units - 4 * n10;
    var items = [];
    if (n10) items.push({ n: n10, size: 10 });
    if (r === 3) { items.push({ n: 1, size: 5 }); items.push({ n: 1, size: 2.5 }); }
    else if (r === 2) items.push({ n: 1, size: 5 });
    else if (r === 1) items.push({ n: 1, size: 2.5 });
    var cans = n10 + (r === 3 ? 2 : r ? 1 : 0);
    return {
      rows: [
        { k: 'area', v: area, d: 2, u: 'm2' },
        { k: 'litres', v: litres, d: 1, u: 'l', big: true },
        { k: 'cans', items: items },
        { k: 'bought', v: units * 2.5, d: 1, u: 'l' },
        { k: 'cancount', v: cans, d: 0, u: 'pcs' }
      ],
      notes: ['paint']
    };
  };

  /* ---------- 5. Flizes ---------- */
  var GROUT_DENSITY = 1.6;  // kg/dm3
  var GROUT_WASTE = 1.1;
  calcs.flizes = function (v) {
    var area = v.len * v.wid;
    var res = parseInt(v.res, 10);
    if (v.lay === 'diag') res = Math.max(res, 15);
    var cell = ((v.tw + v.j) / 1000) * ((v.th + v.j) / 1000);
    var tiles = ceil(area * (1 + res / 100) / cell);
    var packs = ceil(tiles / v.ppp);
    var glue = area * v.glue;
    var groutPerM2 = ((v.tw + v.th) / (v.tw * v.th)) * v.thick * v.j * GROUT_DENSITY * GROUT_WASTE;
    return {
      rows: [
        { k: 'area', v: area, d: 2, u: 'm2' },
        { k: 'resUsed', v: res, d: 0, u: 'pct' },
        { k: 'tiles', v: tiles, d: 0, u: 'pcs', big: true },
        { k: 'packs', v: packs, d: 0, u: 'pcs' },
        { k: 'glue_r', v: ceilTo(glue, 1), d: 1, u: 'kg' },
        { k: 'gluebags', v: ceil(glue / v.bag), d: 0, u: 'pcs' },
        { k: 'grout', v: ceilTo(area * groutPerM2, 1), d: 1, u: 'kg' }
      ],
      notes: ['tileNote']
    };
  };

  /* ---------- 6. Regipsis ---------- */
  var SHEET_H = { s2000: 2.0, s2500: 2.5, s3000: 3.0 };
  var SCREWS_PER_M2 = 25;
  var PUTTY_JOINTS = 0.35, PUTTY_FULL = 1.0;   // kg/m2
  calcs.regipsis = function (v) {
    var wall = v.kind === 'wall';
    var area = wall ? v.wl * v.wh - v.open : v.cl * v.cw;
    if (area <= 0) return { error: 'netArea' };
    var layers = parseInt(v.lay, 10);
    var sheetArea = 1.2 * SHEET_H[v.sheet];
    var sheets = ceil(area * layers * (1 + v.waste / 100) / sheetArea);
    var rows = [
      { k: 'area', v: area, d: 2, u: 'm2' },
      { k: 'sheets', v: sheets, d: 0, u: 'pcs', big: true }
    ];
    if (wall) {
      var studs = ceil(v.wl / 0.6) + 1;
      rows.push({ k: 'cw_r', v: studs * ceil(v.wh / 3), d: 0, u: 'pcs' });
      rows.push({ k: 'uw', v: ceil(2 * v.wl / 3), d: 0, u: 'pcs' });
    } else {
      var lines = ceil(v.cw / 0.4) + 1;
      rows.push({ k: 'cd', v: lines * ceil(v.cl / 3), d: 0, u: 'pcs' });
      rows.push({ k: 'ud', v: ceil(2 * (v.cl + v.cw) / 3), d: 0, u: 'pcs' });
    }
    rows.push({ k: 'screws', v: ceil(area * layers * SCREWS_PER_M2), d: 0, u: 'pcs' });
    rows.push({ k: 'putty_r', v: ceil(area * (PUTTY_JOINTS + (v.putty === 'full' ? PUTTY_FULL : 0))), d: 0, u: 'kg' });
    return { rows: rows, notes: [wall ? 'frameWall' : 'frameCeil'] };
  };

  /* ---------- 7. Grīdas segumi ---------- */
  calcs.gridas = function (v) {
    var area = v.len * v.wid;
    var packArea = (v.pl / 1000) * (v.pw / 1000) * v.ppp;
    var packs = ceil(area * (1 + v.res / 100) / packArea);
    var under = area * 1.05;
    var perim = Math.max(2 * (v.len + v.wid) - v.doors * v.doorw, 0);
    return {
      rows: [
        { k: 'area', v: area, d: 2, u: 'm2' },
        { k: 'packs', v: packs, d: 0, u: 'pcs', big: true },
        { k: 'packarea', v: packArea, d: 2, u: 'm2' },
        { k: 'planks', v: packs * v.ppp, d: 0, u: 'pcs' },
        { k: 'rolls', v: ceil(under / v.roll), d: 0, u: 'pcs' },
        { k: 'perim', v: perim, d: 2, u: 'm' },
        { k: 'skirt', v: ceil(perim * 1.05 / v.sk), d: 0, u: 'pcs' }
      ],
      notes: ['floorNote']
    };
  };

  /* ---------- 8. Tapetes ---------- */
  var GLUE_G_PER_M2 = 7.5, GLUE_PACK_G = 200;
  calcs.tapetes = function (v) {
    var rl, rw;
    if (v.roll === 'r53') { rl = 10.05; rw = 0.53; }
    else if (v.roll === 'r106') { rl = 10; rw = 1.06; }
    else { rl = v.rl; rw = v.rw; }
    var base = v.h + v.trim / 100;
    var rap = v.rap / 100;
    var strLen = rap > 0 ? ceil(base / rap) * rap : base;
    var perRoll = floor(rl / strLen);
    if (perRoll < 1) return { error: 'rollShort' };
    var strips = ceil(v.per / rw);
    var rolls = ceil(strips / perRoll);
    var glue = rolls * rl * rw * GLUE_G_PER_M2;
    return {
      rows: [
        { k: 'strips', v: strips, d: 0, u: 'pcs' },
        { k: 'strlen', v: strLen, d: 2, u: 'm' },
        { k: 'perroll', v: perRoll, d: 0, u: 'pcs' },
        { k: 'rolls', v: rolls, d: 0, u: 'pcs', big: true },
        { k: 'glue', v: ceil(glue), d: 0, u: 'g' },
        { k: 'gluepacks', v: ceil(glue / GLUE_PACK_G), d: 0, u: 'pcs' }
      ],
      notes: ['wallpaperNote']
    };
  };

  /* ---------- 9. Armatura ---------- */
  var KGM = { 6: 0.222, 8: 0.395, 10: 0.617, 12: 0.888, 14: 1.21, 16: 1.58 };
  var WIRE_KG_M = 0.00888, TIE_LEN = 0.3;
  // number of lap joints for a bar line of length len made of stock bars
  function joints(len, stock, lap) {
    if (len <= stock + EPS) return 0;
    return Math.max(ceil((len - lap) / (stock - lap)) - 1, 0);
  }
  calcs.armatura = function (v) {
    var dl = parseInt(v.mode === 'strip' ? v.dl : v.pd, 10);
    var lap = v.lap * dl / 1000;
    var c = v.cover / 100;
    if (lap >= v.stock - 0.5) return { error: 'lapStock' };
    var rows = [];
    if (v.mode === 'strip') {
      var a = v.sw / 100 - 2 * c, b = v.sh / 100 - 2 * c;
      if (a < 0.05 || b < 0.05) return { error: 'cover' };
      var nb = parseInt(v.nb, 10), ds = parseInt(v.ds, 10);
      var jn = joints(v.sl, v.stock, lap);
      var lineLen = v.sl + jn * lap;
      var longLen = nb * lineLen;
      var nStir = ceil(v.sl / (v.st / 100)) + 1;
      var stirLen = 2 * (a + b) + 20 * ds / 1000;
      var perBar = Math.max(floor(v.stock / stirLen), 1);
      var stirTotal = nStir * stirLen;
      var mLong = longLen * KGM[dl], mStir = stirTotal * KGM[ds];
      var ties = nStir * nb;
      rows.push({ k: 'lenlong', v: longLen, d: 1, u: 'm' });
      rows.push({ k: 'pcslong', v: nb * (jn + 1), d: 0, u: 'pcs' });
      rows.push({ k: 'nstir', v: nStir, d: 0, u: 'pcs' });
      rows.push({ k: 'stirlen', v: stirLen, d: 2, u: 'm' });
      rows.push({ k: 'lenstir', v: stirTotal, d: 1, u: 'm' });
      rows.push({ k: 'pcsstir', v: ceil(nStir / perBar), d: 0, u: 'pcs' });
      rows.push({ k: 'masslong', v: mLong, d: 1, u: 'kg' });
      rows.push({ k: 'massstir', v: mStir, d: 1, u: 'kg' });
      rows.push({ k: 'mass', v: mLong + mStir, d: 1, u: 'kg', big: true });
      rows.push({ k: 'wire', v: ceilTo(ties * TIE_LEN * WIRE_KG_M, 1), d: 1, u: 'kg' });
    } else {
      var s = v.ps / 100, layers = parseInt(v.layers, 10);
      var Lx = v.pl - 2 * c, Wy = v.pw - 2 * c;
      if (Lx < 0.1 || Wy < 0.1) return { error: 'cover' };
      var nx = floor(Wy / s) + 1, ny = floor(Lx / s) + 1;   // bars along L, bars along W
      var jx = joints(Lx, v.stock, lap), jy = joints(Wy, v.stock, lap);
      var layerLen = nx * (Lx + jx * lap) + ny * (Wy + jy * lap);
      var total = layerLen * layers;
      var pcs = layers * (nx * (jx + 1) + ny * (jy + 1));
      var tiesS = ceil(nx * ny * layers / 2);
      rows.push({ k: 'nbars', v: layers * (nx + ny), d: 0, u: 'pcs' });
      rows.push({ k: 'lenlong', v: total, d: 1, u: 'm' });
      rows.push({ k: 'pcslong', v: pcs, d: 0, u: 'pcs' });
      rows.push({ k: 'mass', v: total * KGM[dl], d: 1, u: 'kg', big: true });
      rows.push({ k: 'wire', v: ceilTo(tiesS * TIE_LEN * WIRE_KG_M, 1), d: 1, u: 'kg' });
    }
    // tonnes row derived from the mass row
    for (var i = 0; i < rows.length; i++) if (rows[i].k === 'mass') {
      rows.splice(i + 1, 0, { k: 'tonnes', v: rows[i].v / 1000, d: 3, u: 't' });
      break;
    }
    return { rows: rows, notes: ['rebarNote'] };
  };

  /* ---------- 10. Dzesēšanas / apkures jauda ---------- */
  var Q_ORIENT = { n: 30, ew: 35, s: 40 };               // W per m3, cooling, average insulation
  var K_INS = { good: 0.9, avg: 1.0, poor: 1.15 };       // cooling factor
  var Q_HEAT = { good: 35, avg: 50, poor: 70 };          // W per m3, design outdoor about -20 C
  var W_PERSON = 100;                                    // W sensible heat per person
  var CLASSES = [2.0, 2.6, 3.5, 5.0, 7.0, 9.0, 12.0];    // kW nominal cooling, typical split sizes
  calcs.jauda = function (v) {
    var vol = v.area * v.h;
    var cool = vol * Q_ORIENT[v.orient] * K_INS[v.ins] + v.people * W_PERSON + v.equip;   // W
    var heat = vol * Q_HEAT[v.ins];                                                         // W
    var kw = cool / 1000, cls = null;
    for (var i = 0; i < CLASSES.length; i++) if (CLASSES[i] >= kw - EPS) { cls = CLASSES[i]; break; }
    var rows = [
      { k: 'vol', v: vol, d: 1, u: 'm3' },
      { k: 'cool', v: kw, d: 2, u: 'kw' }
    ];
    var warn = [];
    if (cls == null) { rows.push({ k: 'coolclass', txt: 'over', big: true }); warn.push('overCls'); }
    else rows.push({ k: 'coolclass', v: cls, d: 1, u: 'kw', big: true });
    rows.push({ k: 'heat', v: heat / 1000, d: 2, u: 'kw', big: true });
    return { rows: rows, notes: ['coolNote', 'heatNote'], warn: warn };
  };

  g.KCalc = { calcs: calcs, run: run, isShown: isShown, parseNum: parseNum, fmt: fmt, round: round, ceil: ceil, joints: joints,
    CONST: { MIX: MIX, BLOCKS: BLOCKS, KGM: KGM, CLASSES: CLASSES } };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.KCalc;
})(typeof window !== 'undefined' ? window : globalThis);
