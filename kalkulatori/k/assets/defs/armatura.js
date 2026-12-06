(function (g) {
  g.KDEFS = g.KDEFS || {};
  var D = function (a) { return a.map(function (x) { return { v: String(x), l: String(x), u: 'mm' }; }); };
  g.KDEFS.armatura = {
    slug: 'armatura', calc: 'armatura', illBy: 'mode', illPrefix: 'r',
    fields: [
      { id: 'mode', type: 'seg', lab: 'mode', def: 'strip', opts: [{ v: 'strip', l: 'o_strip' }, { v: 'slab', l: 'o_slab' }] },
      { id: 'sl', type: 'num', lab: 'sl', unit: 'm', req: true, min: 0.01, max: 10000, ph: '40', show: { mode: 'strip' } },
      { id: 'sw', type: 'num', lab: 'sw', unit: 'cm', req: true, min: 10, max: 300, ph: '40', show: { mode: 'strip' } },
      { id: 'sh', type: 'num', lab: 'sh', unit: 'cm', req: true, min: 10, max: 500, ph: '80', show: { mode: 'strip' } },
      { id: 'pl', type: 'num', lab: 'pl', unit: 'm', req: true, min: 0.3, max: 1000, ph: '10', show: { mode: 'slab' } },
      { id: 'pw', type: 'num', lab: 'pw', unit: 'm', req: true, min: 0.3, max: 1000, ph: '8', show: { mode: 'slab' } },
      { id: 'nb', type: 'sel', lab: 'nb', def: '4', sec: 's_bars', show: { mode: 'strip' }, opts: [
        { v: '4', l: 'o_n4' }, { v: '6', l: 'o_n6' }, { v: '8', l: 'o_n8' }] },
      { id: 'dl', type: 'sel', lab: 'dl', def: '12', show: { mode: 'strip' }, opts: D([10, 12, 14, 16]) },
      { id: 'ds', type: 'sel', lab: 'ds', def: '8', show: { mode: 'strip' }, opts: D([6, 8, 10]) },
      { id: 'st', type: 'num', lab: 'st', unit: 'cm', req: true, min: 10, max: 60, def: '30', show: { mode: 'strip' } },
      { id: 'pd', type: 'sel', lab: 'pd', def: '12', sec: 's_bars', show: { mode: 'slab' }, opts: D([8, 10, 12, 14, 16]) },
      { id: 'ps', type: 'num', lab: 'ps', unit: 'cm', req: true, min: 5, max: 60, def: '20', show: { mode: 'slab' } },
      { id: 'layers', type: 'sel', lab: 'layers', def: '2', show: { mode: 'slab' }, opts: [{ v: '1', l: 'o_ly1' }, { v: '2', l: 'o_ly2' }] },
      { id: 'cover', type: 'num', lab: 'cover', unit: 'cm', req: true, min: 1, max: 15, def: '5', hint: 'cover_h', sec: 's_more' },
      { id: 'lap', type: 'num', lab: 'lap', unit: 'x', req: true, min: 20, max: 80, def: '40', hint: 'lap_h' },
      { id: 'stock', type: 'num', lab: 'stock', unit: 'm', req: true, min: 3, max: 12, def: '11,7' }
    ],
    t: {
      lv: {
        title: 'Armatūras kalkulators',
        sub: 'Armatūras garums, svars un stieņu skaits joslveida pamatam un plātnei.',
        mode: 'Konstrukcija', o_strip: 'Joslveida pamats', o_slab: 'Plātne',
        sl: 'Pamata kopējais garums', sw: 'Pamata platums', sh: 'Pamata augstums',
        pl: 'Plātnes garums', pw: 'Plātnes platums',
        s_bars: 'Armatūra', nb: 'Garenstieņi', o_n4: '4 stieņi (2 augšā, 2 apakšā)', o_n6: '6 stieņi', o_n8: '8 stieņi',
        dl: 'Garenstieņu diametrs', ds: 'Apskavu diametrs', st: 'Apskavu solis',
        pd: 'Stieņu diametrs', ps: 'Tīkla solis', layers: 'Tīkla slāņi', o_ly1: '1 slānis (apakšā)', o_ly2: '2 slāņi (augšā un apakšā)',
        s_more: 'Papildu', cover: 'Betona aizsargkārta', cover_h: 'Parasti 4–5 cm pamatiem.',
        lap: 'Savienojuma pārlaidums', lap_h: 'Reizes pret stieņa diametru. Parasti 40 d, bet precīzi norāda projekts.', stock: 'Stieņa garums',
        lenlong: 'Garenstieņu garums kopā', pcslong: 'Stieņi iepirkšanai (garenie)', nstir: 'Apskavu skaits', stirlen: 'Vienas apskavas garums',
        lenstir: 'Apskavas kopā', pcsstir: 'Stieņi apskavu liekšanai', masslong: 'Garenstieņu svars', massstir: 'Apskavu svars',
        nbars: 'Stieņu skaits tīklā', mass: 'Kopējais svars', tonnes: 'Tonnās', wire: 'Saistīšanas stieple (apm.)',
        rebarNote: 'Pārlaidums ievērots tikai tur, kur stienis garāks par standarta garumu. Atkritumi, stūri, T veida savienojumi, balsti un spraudņi nav iekļauti. Armējuma shēmu nosaka projekts.'
      },
      ru: {
        title: 'Калькулятор арматуры',
        sub: 'Длина, масса и количество прутков для ленточного фундамента и плиты.',
        mode: 'Конструкция', o_strip: 'Ленточный фундамент', o_slab: 'Плита',
        sl: 'Общая длина ленты', sw: 'Ширина ленты', sh: 'Высота ленты',
        pl: 'Длина плиты', pw: 'Ширина плиты',
        s_bars: 'Арматура', nb: 'Продольные прутки', o_n4: '4 прутка (2 сверху, 2 снизу)', o_n6: '6 прутков', o_n8: '8 прутков',
        dl: 'Диаметр продольных прутков', ds: 'Диаметр хомутов', st: 'Шаг хомутов',
        pd: 'Диаметр прутков', ps: 'Шаг сетки', layers: 'Слоёв сетки', o_ly1: '1 слой (снизу)', o_ly2: '2 слоя (сверху и снизу)',
        s_more: 'Дополнительно', cover: 'Защитный слой бетона', cover_h: 'Обычно 4–5 см для фундаментов.',
        lap: 'Нахлёст стыков', lap_h: 'В диаметрах прутка. Обычно 40 d, точное значение указывает проект.', stock: 'Длина прутка',
        lenlong: 'Длина продольных прутков', pcslong: 'Прутков к закупке (продольных)', nstir: 'Количество хомутов', stirlen: 'Длина одного хомута',
        lenstir: 'Хомуты всего', pcsstir: 'Прутков для гибки хомутов', masslong: 'Масса продольных', massstir: 'Масса хомутов',
        nbars: 'Прутков в сетке', mass: 'Общая масса', tonnes: 'В тоннах', wire: 'Вязальная проволока (прибл.)',
        rebarNote: 'Нахлёст учтён только там, где пруток длиннее стандартного. Обрезки, углы, Т-образные узлы, подставки и выпуски не включены. Схему армирования определяет проект.'
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
