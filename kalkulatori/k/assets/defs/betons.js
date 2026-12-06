(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.betons = {
    slug: 'betons', calc: 'betons', illBy: 'mode',
    fields: [
      { id: 'mode', type: 'seg', lab: 'mode', def: 'strip', opts: [
        { v: 'strip', l: 'o_strip' }, { v: 'slab', l: 'o_slab' }, { v: 'pier', l: 'o_pier' }] },
      { id: 'sl', type: 'num', lab: 'sl', unit: 'm', req: true, min: 0.01, max: 10000, ph: '40', show: { mode: 'strip' } },
      { id: 'sw', type: 'num', lab: 'sw', unit: 'cm', req: true, min: 1, max: 1000, ph: '40', show: { mode: 'strip' } },
      { id: 'sh', type: 'num', lab: 'sh', unit: 'cm', req: true, min: 1, max: 1000, ph: '80', show: { mode: 'strip' } },
      { id: 'pl', type: 'num', lab: 'pl', unit: 'm', req: true, min: 0.01, max: 1000, ph: '10', show: { mode: 'slab' } },
      { id: 'pw', type: 'num', lab: 'pw', unit: 'm', req: true, min: 0.01, max: 1000, ph: '8', show: { mode: 'slab' } },
      { id: 'pt', type: 'num', lab: 'pt', unit: 'cm', req: true, min: 1, max: 500, ph: '20', show: { mode: 'slab' } },
      { id: 'n', type: 'num', lab: 'n', unit: 'pcs', req: true, int: true, min: 1, max: 10000, ph: '12', show: { mode: 'pier' } },
      { id: 'shape', type: 'sel', lab: 'shape', def: 'round', show: { mode: 'pier' }, opts: [
        { v: 'round', l: 'o_round' }, { v: 'square', l: 'o_square' }] },
      { id: 'd', type: 'num', lab: 'd', unit: 'cm', req: true, min: 1, max: 500, ph: '30', show: { mode: 'pier' } },
      { id: 'ph', type: 'num', lab: 'ph', unit: 'm', req: true, min: 0.01, max: 100, ph: '1,2', show: { mode: 'pier' } },
      { id: 'res', type: 'num', lab: 'res', unit: 'pct', req: true, min: 0, max: 50, def: '5', hint: 'res_h', sec: 's_params' },
      { id: 'cls', type: 'sel', lab: 'cls', def: 'c20', opts: [
        { v: 'c16', l: 'C16/20' }, { v: 'c20', l: 'C20/25' }, { v: 'c25', l: 'C25/30' }] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
