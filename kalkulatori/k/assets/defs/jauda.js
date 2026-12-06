(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.jauda = {
    slug: 'jauda', calc: 'jauda',
    fields: [
      { id: 'area', type: 'num', lab: 'area', unit: 'm2', req: true, min: 1, max: 2000, ph: '20' },
      { id: 'h', type: 'num', lab: 'h', unit: 'm', req: true, min: 2, max: 10, def: '2,5' },
      { id: 'orient', type: 'sel', lab: 'orient', def: 'ew', hint: 'orient_h', sec: 's_room', opts: [
        { v: 'n', l: 'o_n' }, { v: 'ew', l: 'o_ew' }, { v: 's', l: 'o_s' }] },
      { id: 'ins', type: 'sel', lab: 'ins', def: 'avg', hint: 'ins_h', opts: [
        { v: 'good', l: 'o_good' }, { v: 'avg', l: 'o_avg' }, { v: 'poor', l: 'o_poor' }] },
      { id: 'people', type: 'num', lab: 'people', unit: 'pcs', req: true, int: true, min: 0, max: 200, def: '2', sec: 's_load' },
      { id: 'equip', type: 'num', lab: 'equip', unit: 'W', min: 0, max: 100000, ph: '300', hint: 'equip_h' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
