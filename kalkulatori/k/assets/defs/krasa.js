(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.krasa = {
    slug: 'krasa', calc: 'krasa',
    fields: [
      { id: 'wl', type: 'num', lab: 'wl', unit: 'm', min: 0, max: 100000, ph: '18' },
      { id: 'wh', type: 'num', lab: 'wh', unit: 'm', min: 0, max: 100, ph: '2,5' },
      { id: 'ca', type: 'num', lab: 'ca', unit: 'm2', min: 0, max: 100000, ph: '20', hint: 'ca_h' },
      { id: 'open', type: 'num', lab: 'open', unit: 'm2', min: 0, max: 100000, ph: '5' },
      { id: 'c', type: 'num', lab: 'c', unit: 'pcs', req: true, int: true, min: 1, max: 10, def: '2', sec: 's_paint' },
      { id: 'cons', type: 'num', lab: 'cons', unit: 'lm2', req: true, min: 0.02, max: 1, def: '0,11', hint: 'cons_h' },
      { id: 'res', type: 'num', lab: 'res', unit: 'pct', req: true, min: 0, max: 50, def: '10', hint: 'res_h' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
