/* HistoLab · tecidos. HL.addTissue(id, {w, h, build(m, R), regionAt(x,y)}): build monta o modelo uma vez
   (formas + achados com m.feat), regionAt diz em que camada está um ponto. A paleta vem de HL.stains. */
window.HL = window.HL || {};
{
const HL = window.HL, G = HL.geo;
HL.tissues = HL.tissues || {};
HL.addTissue = (id, def) => {
  let model = null;
  const get = () => model || (model = (() => { const m = G.model(); def.build(m, G.rnd(def.seed || 7)); return m; })());
  const cache = {};
  HL.tissues[id] = {
    w: def.w, h: def.h, regionAt: def.regionAt,
    get features() { return get().feats; },
    featuresAt: (x, y) => G.featsAt(get().feats, x, y),
    draw: st => cache[st] || (cache[st] = `<rect x="-400" y="-400" width="${def.w + 800}" height="${def.h + 800}" fill="${HL.stains[st].glass}"/>` + G.render(get(), HL.stains[st]))
  };
};

/* paletas. glass lâmina; nuc/nucL núcleo denso/claro; cyto/cytoD citoplasma e sua borda; coll/collL colágeno denso/frouxo;
   lp lâmina própria; mus músculo; ker queratina; fat/fatL adipócito e membrana; rbc hemácia; muc muco; mast grânulos;
   nucleolo; hair pelo; nec necrose; lumen luz/espaço vazio */
HL.stains = {
  none:  {name: 'Sem coloração', glass: '#f6f5f3', nuc: '#d8d4cf', nucL: '#e2ded9', cyto: '#ebe8e4', cytoD: '#e1ddd8', cytoL: '#efece8', coll: '#e6e2dd', collL: '#eeebe7', lp: '#ebe7e3', mus: '#e4e0db', ker: '#e8e4df', fat: '#f4f2ef', fatL: '#dfdbd6', rbc: '#e2d9d1', muc: '#f0eeea', mast: '#dcd8d3', nucleolo: '#d6d1cc', hair: '#ddd5ca', nec: '#e6e2de', lumen: '#f3f1ee'},
  he:    {name: 'Hematoxilina-eosina (HE)', glass: '#f8f5f7', nuc: '#3c2774', nucL: '#6d55a3', cyto: '#e7a3c4', cytoD: '#d585ad', cytoL: '#f3cadd', coll: '#ec98bf', collL: '#f5c9dc', lp: '#f1bcd4', mus: '#d8709f', ker: '#ef9fc4', fat: '#fbf7f9', fatL: '#d987b0', rbc: '#e2244f', muc: '#dcd6e8', mast: '#9c6aa8', nucleolo: '#b0236a', hair: '#9e6540', nec: '#e48fb9', lumen: '#fbf8fa'},
  picro: {name: 'Picrosirius', glass: '#faf7e9', nuc: '#3b2d22', nucL: '#6e5d47', cyto: '#e9d06c', cytoD: '#d9bc4e', cytoL: '#f2e19c', coll: '#c4102c', collL: '#dc5a64', lp: '#e5a07a', mus: '#dfbc3e', ker: '#e5c654', fat: '#fbf9ec', fatL: '#d87664', rbc: '#e9a321', muc: '#efe4b4', mast: '#6e5d47', nucleolo: '#3b2d22', hair: '#a8822a', nec: '#e5cd77', lumen: '#fbf9ee'},
  tol:   {name: 'Azul de toluidina', glass: '#f4f6fa', nuc: '#1b3787', nucL: '#4c6bb4', cyto: '#a9bfe5', cytoD: '#8fa8d8', cytoL: '#cbd8f0', coll: '#b8c9e8', collL: '#d7e1f3', lp: '#c3d2ee', mus: '#89a3d7', ker: '#7e9bd2', fat: '#f8f9fc', fatL: '#9db3dd', rbc: '#7b99d6', muc: '#a2288b', mast: '#7a106f', nucleolo: '#1b3787', hair: '#4e67a7', nec: '#9db1dc', lumen: '#f6f8fc'}
};

/* vaso em corte: parede, endotélio, hemácias */
HL.vessel = (m, R, x, y, rx, ry, a, artery) => {
  if (artery) m.path(G.smooth(G.blob(R, x, y, rx + 5, ry + 5, a, .06)), 'mus', {j: (R() - .5) * .1});
  else m.path(G.smooth(G.blob(R, x, y, rx + 2, ry + 2, a, .08)), 'coll');
  m.path(G.smooth(G.blob(R, x, y, rx, ry, a, .1)), 'lumen');
  for (let i = 0; i < rx * ry / 9; i++) { const t = R() * 6.28, d = Math.sqrt(R()) * .75; m.ell(x + Math.cos(t) * rx * d, y + Math.sin(t) * ry * d, 2.3, 2.1, 0, 'rbc', {j: (R() - .5) * .15}); }
  const n = Math.max(4, Math.round((rx + ry) / 3));
  for (let i = 0; i < n; i++) { const t = i / n * 6.28; m.ell(x + Math.cos(t) * (rx + .5), y + Math.sin(t) * (ry + .5), 2.6, .9, t * 57.3 + 90, 'nuc'); }
  if (artery) for (let i = 0; i < n * 1.5; i++) { const t = R() * 6.28; m.ell(x + Math.cos(t) * (rx + 3), y + Math.sin(t) * (ry + 3), 2.2, .8, t * 57.3 + 90, 'nuc', {j: .05}); }
  m.feat('vaso', x, y, Math.max(rx, ry) + 6);
};
const fibers = (m, R, n, inside, len, wid, k = 'coll', ang = .35) => {
  for (let i = 0; i < n; i++) {
    const x = R() * 840 - 20, y = R() * 520; if (!inside(x, y)) continue;
    const a = (R() - .5) * ang * 2, L = len * (.6 + R() * .8), cl = [];
    for (let t = 0; t <= 6; t++) { const s = t / 6 * L; cl.push([x + Math.cos(a) * s, y + Math.sin(a) * s + Math.sin(t * 1.3 + R()) * wid * .6]); }
    m.path(G.smooth(G.ribbon(cl, u => wid * (.35 + Math.sin(u * 3.14) * .8)), true), k, {j: (R() - .5) * .2});
    if (R() < .5) { const p = cl[3]; m.ell(p[0], p[1] - wid * .3, 4.5, 1, a * 57.3, 'nuc', {j: (R() - .5) * .2}); }
  }
};
HL.fibers = fibers;

/* ================= PELE ================= */
{
  const W = 800, H = 520;
  const surf = x => 28 + 2 * Math.sin(x / 40);
  const ep = x => 100 + 28 * Math.pow(Math.max(0, Math.sin(x / 21)), 1.5) + 4 * Math.sin(x / 7);
  const pap = x => 150 + 5 * Math.sin(x / 33);
  const hy = x => 340 + 10 * Math.sin(x / 70);
  const bot = x => 506 + 6 * Math.sin(x / 23) + 3 * Math.sin(x / 7);
  const fol = y => 598 + (y - 30) * .17;
  HL.addTissue('skin', {
    w: W, h: H, seed: 11,
    regionAt(x, y) {
      if (x < 0 || x > W || y < surf(x) - 2 || y > bot(x)) return null;
      if (y < ep(x)) return 'epiderme';
      if (y < hy(x)) return 'derme';
      return 'hipoderme';
    },
    build(m, R) {
      // hipoderme: adipócitos poligonais
      const fs = G.jgrid(R, -20, 320, W + 20, H + 20, 40, 34);
      G.voronoi(fs, [-30, 300, W + 30, H + 30], 60).forEach(c => {
        const [cx, cy] = G.centroid(c); if (cy < hy(cx) + 12 || c.length < 3) return;
        m.poly(c, 'fat', {s: 'fatL', w: 1.3});
        if (R() < .25) m.ell(c[0][0], c[0][1], 3.4, 1.2, R() * 180, 'nuc');
      });
      for (let i = 0; i < 4; i++) { const x0 = 60 + i * 210 + R() * 40, cl = []; for (let t = 0; t < 8; t++) cl.push([x0 + Math.sin(t * .9 + i) * 26 + t * 6, hy(x0) + 4 + t * 24]); m.path(G.smooth(G.ribbon(cl, 7), true), 'coll', {j: .05}); }
      HL.vessel(m, R, 330, 440, 9, 6, .3, true); HL.vessel(m, R, 355, 452, 11, 7, .2, false);
      // derme reticular: feixes grossos e fendas claras
      m.path(`M0 ${pap(0)}` + Array.from({length: 81}, (_, i) => `L${i * 10} ${pap(i * 10)}`).join('') + Array.from({length: 81}, (_, i) => `L${800 - i * 10} ${hy(800 - i * 10) + 4}`).join('') + 'Z', 'collL', {j: .25});
      fibers(m, R, 1100, (x, y) => y > pap(x) + 2 && y < hy(x) - 4, 60, 8);
      // derme papilar: fibras finas e capilares
      m.path(`M0 ${ep(0)}` + Array.from({length: 161}, (_, i) => `L${i * 5} ${ep(i * 5)}`).join('') + Array.from({length: 81}, (_, i) => `L${800 - i * 10} ${pap(800 - i * 10) + 3}`).join('') + 'Z', 'collL');
      fibers(m, R, 520, (x, y) => y > ep(x) + 1 && y < pap(x), 20, 2.2, 'coll', 1.5);
      for (let x = 10; x < W; x += 66) { const xx = x + 21 * 1.57 - x % 66 / 10; HL.vessel(m, R, xx, ep(xx) + 14, 3.5, 2.6, 0, false); }
      HL.vessel(m, R, 140, 250, 12, 8, .2, true); HL.vessel(m, R, 168, 262, 13, 9, .1, false); HL.vessel(m, R, 470, 220, 8, 6, -.3, false);
      // glândulas sudoríparas (adenômero enovelado) e ducto
      const coil = (cx, cy) => {
        const tubes = [];
        for (let k = 0; k < 10; k++) { const a = k * 2.4, d = 6 + k * 2.6; tubes.push([cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d * .8]); }
        m.path(G.smooth(G.blob(R, cx, cy, 52, 34, 0, .12)), 'collL');
        tubes.forEach(([x, y], k) => {
          const duct = k < 3, r = duct ? 7 : 9.5, ring = G.blob(R, x, y, r, r * .85, R() * 3, .08, 14);
          G.epithelium(m, R, ring, p => { const dx = x - p[0], dy = y - p[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; }, {h: r * .62, step: 4.2, closed: true});
          m.ell(x, y, r * .3, r * .26, 0, 'lumen');
          m.feat('sudoripara', x, y, 12);
        });
        const dl = []; for (let t = 0; t <= 12; t++) { const y = cy - 30 - t * (cy - 30 - ep(cx + 10)) / 12; dl.push([cx + 10 + Math.sin(t * 1.1) * 7, y]); }
        m.path(G.smooth(G.ribbon(dl, 8), true), 'cyto', {j: -.1});
        dl.forEach((p, i) => { if (i % 1 === 0) { m.ell(p[0] - 2.5, p[1], 1.4, 1.8, 0, 'nuc'); m.ell(p[0] + 2.5, p[1] + 3, 1.4, 1.8, 0, 'nuc'); } if (i > 1 && i < 11) m.feat('sudoripara', p[0], p[1], 7); });
      };
      coil(200, 380); coil(440, 392);
      // folículo piloso: bainha conjuntiva, bainha externa, bainha interna, haste; bulbo com papila
      const cl = []; for (let y = 22; y <= 440; y += 8) cl.push([fol(y), y]);
      m.path(G.smooth(G.ribbon(cl, u => 40 + u * 6), true), 'coll', {j: .1});
      m.path(G.smooth(G.ribbon(cl, u => 32 + u * 4), true), 'cytoL');
      for (let i = 0; i < 520; i++) { const t = R(), y = 30 + t * 405, s = R() < .5 ? -1 : 1, off = 7 + R() * 7; m.ell(fol(y) + s * off, y, 1.9, 2.4, 0, 'nucL', {j: -.1}); }
      m.path(G.smooth(G.ribbon(cl, 11), true), 'ker', {j: -.18});
      m.path(G.smooth(G.ribbon(cl.slice(0, -2), 6), true), 'hair');
      const bx = fol(452), by = 452;
      m.path(G.smooth(G.blob(R, bx, by, 26, 22, .2, .06)), 'cyto', {j: -.1});
      for (let i = 0; i < 110; i++) { const t = R() * 6.28, d = 12 + R() * 12; m.ell(bx + Math.cos(t) * d, by + Math.sin(t) * d * .85, 1.8, 2.1, 0, 'nuc', {j: (R() - .5) * .2}); }
      m.path(G.smooth(G.blob(R, bx, by + 6, 9, 11, 0, .1)), 'collL');
      for (let i = 0; i < 8; i++) m.ell(bx + (R() - .5) * 10, by + 6 + (R() - .5) * 12, 1.5, 1, R() * 180, 'nucL');
      for (let y = 40; y < 448; y += 16) m.feat('foliculo', fol(y), y, 22);
      m.feat('foliculo', bx, by, 30);
      // músculo eretor do pelo
      m.path(G.smooth(G.ribbon([[fol(250) + 18, 250], [560, 210], [520, 165], [490, 132]], 9), true), 'mus', {j: .05});
      for (let i = 0; i < 9; i++) { const t = i / 9; m.ell(fol(250) + 18 + (490 - fol(250) - 18) * t, 250 - 118 * t, 3.6, .9, -60, 'nuc'); }
      // glândula sebácea: lóbulos de células espumosas
      [[648, 190, 20, 16], [652, 226, 18, 15], [676, 206, 14, 13]].forEach(([x, y, rx, ry]) => {
        const lob = G.blob(R, x, y, rx, ry, R(), .1);
        m.path(G.smooth(lob), 'cytoD');
        const ss = G.jgrid(R, x - rx, y - ry, x + rx, y + ry, 6.5, 6.5, (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 < .8);
        G.voronoi(ss, [x - rx, y - ry, x + rx, y + ry], 14).forEach((c, i) => { if (c.length > 2) { m.poly(G.shrink(c, .88), 'cytoL', {j: .25}); const [a, b] = ss[i]; m.ell(a, b, 1.2, 1.2, 0, 'nuc'); } });
        m.feat('sebacea', x, y, Math.max(rx, ry) + 4);
      });
      // epiderme: estrato basal, espinhoso, granuloso e córneo
      const band = `M0 ${surf(0) + 18}` + Array.from({length: 81}, (_, i) => `L${i * 10} ${surf(i * 10) + 18}`).join('') + Array.from({length: 161}, (_, i) => `L${800 - i * 5} ${ep(800 - i * 5)}`).join('') + 'Z';
      m.path(band, 'cytoD');
      const ks = G.jgrid(R, -10, surf(0) + 20, W + 10, 150, 10.5, 9, (x, y) => y > surf(x) + 22 && y < ep(x) - 7 && Math.abs(x - fol(y)) > 18);
      G.voronoi(ks, [-10, 20, W + 10, 160], 22).forEach((c, i) => {
        const [x, y] = ks[i], gran = y < surf(x) + 30;
        const cell = c.filter(p => p[1] < ep(p[0]) + 2); if (cell.length < 3) return;
        m.poly(G.shrink(cell, .86), 'cyto', {j: (R() - .5) * .16 + (gran ? -.05 : .04)});
        if (gran) { G.nucleus(m, R, x, y, 3, 1.4, (R() - .5) * 20, {plain: true}); for (let g = 0; g < 6; g++) m.ell(x + (R() - .5) * 8, y + (R() - .5) * 5, .8, .8, 0, 'nuc', {j: -.2}); }
        else G.nucleus(m, R, x, y, 2.6, 2.3, R() * 180, {k: 'nucL', var: .2, nucleolus: R() < .3});
      });
      const bl = []; for (let x = 0; x <= W; x += 3) bl.push([x, ep(x)]);
      G.epithelium(m, R, bl, p => { const d = ep(p[0] + 1) - ep(p[0] - 1); const l = Math.hypot(2, d); return [d / l, -2 / l]; }, {h: 8, step: 4.6});
      for (let x = 6; x < W; x += 12) m.feat('basal', x, ep(x) - 4, 6);
      // estrato córneo em cesta
      for (let y = surf(0) - 1; y < surf(0) + 19; y += 2.6) for (let x = -10; x < W; x += 40 + R() * 50) {
        const L = 30 + R() * 50, pts = []; for (let t = 0; t <= 5; t++) pts.push([x + t * L / 5, y + 2 * Math.sin((x + t * L / 5) / 40) + (R() - .5) * 1.6]);
        m.line(pts, 'ker', 1.5, {op: .95});
      }
      for (let x = 10; x < W; x += 28) m.feat('corneo', x, surf(x) + 9, 10);
    }
  });
}
}
