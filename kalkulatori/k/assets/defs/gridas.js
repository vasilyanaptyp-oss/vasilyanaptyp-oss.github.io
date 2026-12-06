(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.gridas = {
    slug: 'gridas', calc: 'gridas',
    fields: [
      { id: 'len', type: 'num', lab: 'len', unit: 'm', req: true, min: 0.01, max: 1000, ph: '5' },
      { id: 'wid', type: 'num', lab: 'wid', unit: 'm', req: true, min: 0.01, max: 1000, ph: '4' },
      { id: 'pl', type: 'num', lab: 'pl', unit: 'mm', req: true, min: 100, max: 5000, def: '1285', sec: 's_plank' },
      { id: 'pw', type: 'num', lab: 'pw', unit: 'mm', req: true, min: 50, max: 1000, def: '192' },
      { id: 'ppp', type: 'num', lab: 'ppp', unit: 'pcs', req: true, int: true, min: 1, max: 100, def: '8', hint: 'ppp_h' },
      { id: 'res', type: 'num', lab: 'res', unit: 'pct', req: true, min: 0, max: 50, def: '5', hint: 'res_h' },
      { id: 'roll', type: 'num', lab: 'roll', unit: 'm2', req: true, min: 1, max: 100, def: '10', sec: 's_acc' },
      { id: 'doors', type: 'num', lab: 'doors', unit: 'pcs', req: true, int: true, min: 0, max: 50, def: '1' },
      { id: 'doorw', type: 'num', lab: 'doorw', unit: 'm', req: true, min: 0, max: 5, def: '0,9' },
      { id: 'sk', type: 'num', lab: 'sk', unit: 'm', req: true, min: 0.5, max: 6, def: '2,4' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
