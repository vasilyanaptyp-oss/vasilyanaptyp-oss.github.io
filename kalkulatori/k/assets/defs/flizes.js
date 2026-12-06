(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.flizes = {
    slug: 'flizes', calc: 'flizes',
    fields: [
      { id: 'len', type: 'num', lab: 'len', unit: 'm', req: true, min: 0.01, max: 1000, ph: '4' },
      { id: 'wid', type: 'num', lab: 'wid', unit: 'm', req: true, min: 0.01, max: 1000, ph: '3' },
      { id: 'tw', type: 'num', lab: 'tw', unit: 'mm', req: true, min: 10, max: 3000, def: '300', sec: 's_tile' },
      { id: 'th', type: 'num', lab: 'th', unit: 'mm', req: true, min: 10, max: 3000, def: '300' },
      { id: 'thick', type: 'num', lab: 'thick', unit: 'mm', req: true, min: 3, max: 50, def: '9', hint: 'thick_h' },
      { id: 'j', type: 'num', lab: 'j', unit: 'mm', req: true, min: 0, max: 20, def: '3' },
      { id: 'lay', type: 'sel', lab: 'lay', def: 'straight', opts: [{ v: 'straight', l: 'o_straight' }, { v: 'diag', l: 'o_diag' }] },
      { id: 'res', type: 'sel', lab: 'res', def: '10', hint: 'res_h', opts: [{ v: '5', l: 'o_r5' }, { v: '10', l: 'o_r10' }, { v: '15', l: 'o_r15' }] },
      { id: 'ppp', type: 'num', lab: 'ppp', unit: 'pcs', req: true, int: true, min: 1, max: 200, def: '10', hint: 'ppp_h', sec: 's_mat' },
      { id: 'glue', type: 'num', lab: 'glue', unit: 'kgm2', req: true, min: 0.5, max: 15, def: '4,5', hint: 'glue_h' },
      { id: 'bag', type: 'num', lab: 'bag', unit: 'kg', req: true, min: 1, max: 100, def: '25' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
