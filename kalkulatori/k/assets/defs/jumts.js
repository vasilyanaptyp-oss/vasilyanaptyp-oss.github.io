(function (g) {
  g.KDEFS = g.KDEFS || {};
  g.KDEFS.jumts = {
    slug: 'jumts', calc: 'jumts', illBy: 'type',
    fields: [
      { id: 'type', type: 'seg', lab: 'type', def: 'gable', opts: [{ v: 'gable', l: 'o_gable' }, { v: 'hip', l: 'o_hip' }] },
      { id: 'L', type: 'num', lab: 'L', unit: 'm', req: true, min: 1, max: 200, ph: '10' },
      { id: 'W', type: 'num', lab: 'W', unit: 'm', req: true, min: 1, max: 200, ph: '8' },
      { id: 'o', type: 'num', lab: 'o', unit: 'm', req: true, min: 0, max: 3, def: '0,4', hint: 'o_h' },
      { id: 'inp', type: 'sel', lab: 'inp', def: 'angle', opts: [{ v: 'angle', l: 'o_angle' }, { v: 'height', l: 'o_height' }] },
      { id: 'alpha', type: 'num', lab: 'alpha', unit: 'deg', req: true, min: 5, max: 75, def: '30', show: { inp: 'angle' } },
      { id: 'hr', type: 'num', lab: 'hr', unit: 'm', req: true, min: 0.1, max: 100, ph: '2,3', show: { inp: 'height' }, hint: 'hr_h' },
      { id: 'sw', type: 'num', lab: 'sw', unit: 'm', req: true, min: 0.2, max: 3, def: '1,1', sec: 's_sheet', hint: 'sw_h' },
      { id: 'cut', type: 'sel', lab: 'cut', def: 'full', opts: [{ v: 'full', l: 'o_full' }, { v: 'fixed', l: 'o_fixed' }] },
      { id: 'sl', type: 'num', lab: 'sl', unit: 'm', req: true, min: 0.5, max: 12, def: '2,5', show: { cut: 'fixed' }, hint: 'sl_h' },
      { id: 'scr', type: 'num', lab: 'scr', unit: 'pcsm2', req: true, min: 1, max: 30, def: '7', hint: 'scr_h' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
