(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.regipsis = {
    slug: 'regipsis', calc: 'regipsis',
    fields: [
      { id: 'kind', type: 'seg', lab: 'kind', def: 'wall', opts: [{ v: 'wall', l: 'o_wall' }, { v: 'ceil', l: 'o_ceil' }] },
      { id: 'wl', type: 'num', lab: 'wl', unit: 'm', req: true, min: 0.01, max: 10000, ph: '5', show: { kind: 'wall' } },
      { id: 'wh', type: 'num', lab: 'wh', unit: 'm', req: true, min: 0.01, max: 100, ph: '2,6', show: { kind: 'wall' } },
      { id: 'open', type: 'num', lab: 'open', unit: 'm2', min: 0, max: 100000, ph: '2', show: { kind: 'wall' }, hint: 'open_h' },
      { id: 'cl', type: 'num', lab: 'cl', unit: 'm', req: true, min: 0.01, max: 1000, ph: '5', show: { kind: 'ceil' } },
      { id: 'cw', type: 'num', lab: 'cw', unit: 'm', req: true, min: 0.01, max: 1000, ph: '4', show: { kind: 'ceil' } },
      { id: 'sheet', type: 'sel', lab: 'sheet', def: 's2500', sec: 's_board', opts: [
        { v: 's2000', l: 'o_s2000' }, { v: 's2500', l: 'o_s2500' }, { v: 's3000', l: 'o_s3000' }] },
      { id: 'lay', type: 'sel', lab: 'lay', def: '1', opts: [{ v: '1', l: 'o_l1' }, { v: '2', l: 'o_l2' }] },
      { id: 'waste', type: 'num', lab: 'waste', unit: 'pct', req: true, min: 0, max: 50, def: '10', hint: 'waste_h' },
      { id: 'putty', type: 'sel', lab: 'putty', def: 'joints', opts: [{ v: 'joints', l: 'o_joints' }, { v: 'full', l: 'o_full' }] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
