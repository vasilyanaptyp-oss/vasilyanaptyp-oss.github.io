(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.bloki = {
    slug: 'bloki', calc: 'bloki',
    fields: [
      { id: 'wl', type: 'num', lab: 'wl', unit: 'm', req: true, min: 0.01, max: 10000, ph: '36' },
      { id: 'wh', type: 'num', lab: 'wh', unit: 'm', req: true, min: 0.01, max: 100, ph: '2,7' },
      { id: 'open', type: 'num', lab: 'open', unit: 'm2', min: 0, max: 100000, ph: '8', hint: 'open_h' },
      { id: 'blk', type: 'sel', lab: 'blk', def: 'b65', sec: 's_block', opts: [
        { v: 'b65', l: 'o_b65', set: { j: '10' } }, { v: 'b88', l: 'o_b88', set: { j: '10' } },
        { v: 'k38', l: 'o_k38', set: { j: '10' } }, { v: 'k25', l: 'o_k25', set: { j: '10' } },
        { v: 'g20', l: 'o_g20', set: { j: '3' } }, { v: 'g30', l: 'o_g30', set: { j: '3' } },
        { v: 'custom', l: 'o_custom' }] },
      { id: 'bl', type: 'num', lab: 'bl', unit: 'mm', req: true, min: 20, max: 2000, ph: '250', show: { blk: 'custom' } },
      { id: 'bt', type: 'num', lab: 'bt', unit: 'mm', req: true, min: 20, max: 1000, ph: '120', show: { blk: 'custom' } },
      { id: 'bh', type: 'num', lab: 'bh', unit: 'mm', req: true, min: 20, max: 1000, ph: '65', show: { blk: 'custom' } },
      { id: 'j', type: 'num', lab: 'j', unit: 'mm', req: true, min: 0, max: 30, def: '10', hint: 'j_h' },
      { id: 'lay', type: 'sel', lab: 'lay', def: '1', hint: 'lay_h', opts: [
        { v: '1', l: 'o_l1' }, { v: '2', l: 'o_l2' }, { v: '3', l: 'o_l3' }] },
      { id: 'res', type: 'num', lab: 'res', unit: 'pct', req: true, min: 0, max: 50, def: '5', hint: 'res_h' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
