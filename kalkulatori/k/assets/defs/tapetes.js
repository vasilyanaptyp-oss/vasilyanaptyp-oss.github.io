(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.tapetes = {
    slug: 'tapetes', calc: 'tapetes',
    fields: [
      { id: 'per', type: 'num', lab: 'per', unit: 'm', req: true, min: 0.1, max: 1000, ph: '18', hint: 'per_h' },
      { id: 'h', type: 'num', lab: 'h', unit: 'm', req: true, min: 0.5, max: 10, ph: '2,5' },
      { id: 'roll', type: 'sel', lab: 'roll', def: 'r53', sec: 's_roll', opts: [
        { v: 'r53', l: 'o_r53' }, { v: 'r106', l: 'o_r106' }, { v: 'custom', l: 'o_custom' }] },
      { id: 'rl', type: 'num', lab: 'rl', unit: 'm', req: true, min: 1, max: 100, ph: '10', show: { roll: 'custom' } },
      { id: 'rw', type: 'num', lab: 'rw', unit: 'm', req: true, min: 0.2, max: 3, ph: '0,7', show: { roll: 'custom' } },
      { id: 'rap', type: 'num', lab: 'rap', unit: 'cm', req: true, min: 0, max: 100, def: '0', hint: 'rap_h' },
      { id: 'trim', type: 'num', lab: 'trim', unit: 'cm', req: true, min: 0, max: 50, def: '10', hint: 'trim_h' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
