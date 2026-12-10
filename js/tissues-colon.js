/* HistoLab · cólon normal e adenocarcinoma. Mesma parede; no tumor a mucosa à direita é substituída e a submucosa invadida. */
{
const HL = window.HL, G = HL.geo;
const W = 800, H = 520, MT = 40, MM = 204, SM = 214, CI = 330, CL = 420, SE = 478;
const bot = x => 512 + 5 * Math.sin(x / 19);
const axis = (cx, y0, y1) => p => { const ty = Math.min(Math.max(p[1], y0), y1), dx = cx - p[0], dy = ty - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

function crypt(m, R, cx, depth, w) {
  const y1 = depth - w / 2, pts = [[cx - w / 2, MT]];
  for (let a = 0; a <= 12; a++) { const t = Math.PI - a / 12 * Math.PI; pts.splice(pts.length, 0, [cx + Math.cos(t) * w / 2, y1 + Math.sin(t) * w / 2]); }
  pts.push([cx + w / 2, MT]);
  pts.splice(1, 0, [cx - w / 2, y1]);
  m.path(`M${cx - 2} ${MT}V${y1}Q${cx} ${y1 + 4} ${cx + 2} ${y1}V${MT}Z`, 'lumen');
  G.epithelium(m, R, pts, axis(cx, MT - 50, y1), {h: w / 2 - 2, step: 5.2, goblet: .5, feats: true});
}
function wall(m, R, mmTo) {
  // submucosa: conjuntivo frouxo, vasos, mastócitos, plexo de Meissner, ilhas de gordura
  m.path(`M0 ${SM}H${W}V${CI}H0Z`, 'collL', {j: .3});
  HL.fibers(m, R, 900, (x, y) => y > SM + 3 && y < CI - 3, 45, 4.5, 'coll', .6);
  [[90, 290, 12, 8, true], [118, 300, 14, 9, false], [520, 300, 9, 6, true], [700, 262, 10, 7, false], [300, 312, 6, 4, false]].forEach(v => HL.vessel(m, R, v[0], v[1], v[2], v[3], .1, v[4]));
  const fs = G.jgrid(R, 600, 282, 690, 330, 16, 14, (x, y) => ((x - 640) / 40) ** 2 + ((y - 306) / 20) ** 2 < 1);
  G.voronoi(fs, [590, 280, 700, 330], 30).forEach(c => { if (c.length > 2) m.poly(c, 'fat', {s: 'fatL', w: 1}); });
  for (let i = 0; i < 18; i++) {
    const x = 20 + R() * 760, y = SM + 14 + R() * (CI - SM - 28);
    m.path(G.smooth(G.blob(R, x, y, 6, 4.5, R() * 3, .12)), 'cyto', {j: .12});
    for (let k = 0; k < 22; k++) m.ell(x + (R() - .5) * 10, y + (R() - .5) * 7, .9, .9, 0, 'mast', {j: (R() - .5) * .2});
    G.nucleus(m, R, x + (R() - .5) * 2, y, 1.8, 1.6, 0, {plain: true});
    m.feat('mastocito', x, y, 10);
  }
  // muscular da mucosa
  m.path(`M0 ${MM}H${mmTo}V${SM}H0Z`, 'mus', {j: .04});
  for (let x = 3; x < mmTo; x += 7) m.ell(x + R() * 3, MM + 3 + R() * 4, 4, .8, (R() - .5) * 8, 'nuc');
  // camada circular interna (fibras em comprimento, fascículos)
  m.path(`M0 ${CI}H${W}V${CL - 4}H0Z`, 'mus');
  for (let i = 0; i < 650; i++) { const x = R() * W, y = CI + 2 + R() * (CL - CI - 8); m.ell(x, y, 12 + R() * 8, 1.5, (R() - .5) * 6, 'mus', {j: (R() - .5) * .14}); if (R() < .45) m.ell(x, y, 4.2, .9, 0, 'nuc', {j: (R() - .5) * .2}); }
  for (let k = 0; k < 4; k++) { const y = CI + 18 + k * 18 + R() * 6; m.line([[0, y], [260, y + 3], [540, y - 2], [W, y + 2]], 'coll', 1.2); }
  // plexo mioentérico entre as camadas
  m.path(`M0 ${CL - 4}H${W}V${CL + 3}H0Z`, 'collL');
  [70, 260, 470, 690].forEach(x => {
    m.path(G.smooth(G.blob(R, x, CL, 26, 10, 0, .15)), 'cytoL', {j: -.05});
    for (let k = 0; k < 4; k++) { const gx = x - 15 + k * 10 + R() * 3, gy = CL + (R() - .5) * 6; m.ell(gx, gy, 4.2, 3.6, 0, 'cyto', {j: -.08}); G.nucleus(m, R, gx, gy, 1.9, 1.9, 0, {k: 'nucL', nucleolus: true, plain: true}); }
    for (let k = 0; k < 7; k++) m.ell(x + (R() - .5) * 46, CL + (R() - .5) * 12, 1.3, 1, 0, 'nuc');
    m.feat('plexo', x, CL, 26);
  });
  // camada longitudinal externa: fibras em corte transversal
  const ls = G.jgrid(R, -10, CL + 4, W + 10, SE, 5.2, 4.6);
  G.voronoi(ls, [-10, CL + 3, W + 10, SE], 12).forEach((c, i) => { if (c.length > 2) { m.poly(G.shrink(c, .9), 'mus', {j: (R() - .5) * .15}); if (R() < .3) m.ell(ls[i][0], ls[i][1], 1, 1, 0, 'nuc'); } });
  // serosa e gordura subserosa
  m.path(`M0 ${SE}H${W}V${SE + 7}H0Z`, 'coll');
  for (let x = 4; x < W; x += 15) m.ell(x + R() * 4, SE + 8, 3.4, .8, 0, 'nuc');
  const ss = G.jgrid(R, -10, SE + 18, W + 10, H + 20, 30, 24);
  G.voronoi(ss, [-10, SE + 9, W + 10, H + 20], 50).forEach(c => { const cc = c.filter(p => p[1] < bot(p[0])); if (cc.length > 2) m.poly(cc, 'fat', {s: 'fatL', w: 1}); });
}
function mucosa(m, R, x0, x1) {
  m.path(`M${x0} ${MT}H${x1}V${MM}H${x0}Z`, 'lp');
  for (let i = 0; i < (x1 - x0) * 1.4; i++) {
    const x = x0 + R() * (x1 - x0), y = MT + 6 + R() * (MM - MT - 8), r = R();
    if (r < .12) { m.ell(x, y, 3.6, 2.8, R() * 180, 'cyto', {j: -.12}); G.nucleus(m, R, x + 1.2, y, 1.6, 1.6, 0, {plain: true}); }
    else if (r < .16) { m.ell(x, y, 3.2, 3, 0, 'rbc', {j: .2}); m.ell(x, y, 1.4, 1.2, 0, 'nuc'); }
    else m.ell(x, y, 1.6, 1.5, 0, 'nuc', {j: (R() - .5) * .2});
  }
  const cs = [];
  for (let x = x0 + 22; x < x1 - 14; x += 38 + R() * 4) cs.push(x);
  cs.forEach(x => crypt(m, R, x, MM - 8 - R() * 8, 28 + R() * 3));
  // epitélio de superfície entre as criptas
  for (let i = 0; i <= cs.length; i++) {
    const a = i ? cs[i - 1] + 15 : x0, b = i < cs.length ? cs[i] - 15 : x1; if (b - a < 4) continue;
    const base = []; for (let x = a; x <= b; x += 2) base.push([x, MT + 11]);
    G.epithelium(m, R, base, () => [0, -1], {h: 12, step: 5, goblet: .2, feats: true});
  }
  for (let i = 0; i < 8; i++) { const x = x0 + R() * (x1 - x0), pts = []; for (let t = 0; t < 6; t++) pts.push([x + t * 12, MT - 8 - t * 1.5 + Math.sin(t + i) * 4]); m.line(pts, 'muc', 2, {op: .7}); }
}

HL.addTissue('colon', {
  w: W, h: H, seed: 23,
  regionAt(x, y) {
    if (x < 0 || x > W || y < MT - 4 || y > bot(x)) return null;
    if (y < MM) return 'mucosa';
    if (y < SM) return 'muscular da mucosa';
    if (y < CI) return 'submucosa';
    if (y < SE) return 'muscular externa';
    return 'serosa';
  },
  build(m, R) { wall(m, R, W); mucosa(m, R, 0, W); }
});

/* ---------- adenocarcinoma ---------- */
const TX = 300, INV = 360;
function gland(m, R, cx, cy, rx, ry, o = {}) {
  const rot = R() * 3, outer = G.blob(R, cx, cy, rx, ry, rot, .22, 16);
  const pts = G.resample(outer, 4.6, true);
  m.path(G.smooth(G.blob(R, cx, cy, rx * .6, ry * .55, rot, .25)), o.nec ? 'nec' : 'lumen');
  G.epithelium(m, R, outer, p => { const dx = cx - p[0], dy = cy - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }, {h: Math.min(rx, ry) * .48, step: 4.6, closed: true, tumor: true});
  if (o.crib) for (let k = 0; k < 4; k++) { const a = k * 1.57 + rot; m.path(G.smooth(G.blob(R, cx + Math.cos(a) * rx * .3, cy + Math.sin(a) * ry * .3, 3.4, 3, 0, .2, 8)), 'lumen'); }
  else if (o.nec) { m.path(G.smooth(G.blob(R, cx, cy, rx * .45, ry * .4, rot, .3)), 'nec', {j: .08}); for (let k = 0; k < 18; k++) m.ell(cx + (R() - .5) * rx * .7, cy + (R() - .5) * ry * .6, .9, .7, 0, 'nuc', {j: -.1}); m.feat('necrose', cx, cy, Math.min(rx, ry) * .7); }
  m.feat('glandula atipica', cx, cy, Math.max(rx, ry));
  return pts.length;
}
function mitosis(m, R, x, y) {
  m.ell(x, y, 6, 5, 0, 'cytoL');
  for (let a = 0; a < 3; a++) { const t = a * 2.09 + R(); m.line([[x, y], [x + Math.cos(t) * 4.5, y + Math.sin(t) * 4.5]], 'nuc', 1.8); for (let k = 0; k < 4; k++) m.ell(x + Math.cos(t) * (2 + k), y + Math.sin(t) * (2 + k), .9, .9, 0, 'nuc', {j: -.2}); }
  m.feat('mitose', x, y, 9);
}
HL.addTissue('colonCa', {
  w: W, h: H, seed: 23,
  regionAt(x, y) {
    if (x < 0 || x > W || y < MT - 4 || y > bot(x)) return null;
    if (y < MM) return x < TX - 6 ? 'mucosa normal' : 'adenocarcinoma';
    if (x >= INV - 8 && y < CI - 6) return 'invasão da submucosa';
    if (y < SM) return 'muscular da mucosa';
    if (y < CI) return 'submucosa';
    if (y < SE) return 'muscular externa';
    return 'serosa';
  },
  build(m, R) {
    wall(m, R, INV);
    mucosa(m, R, 0, TX - 6);
    // estroma desmoplásico e inflamatório
    m.path(`M${TX - 6} ${MT}H${W}V${MM}H${TX - 6}Z`, 'collL');
    m.path(`M${INV} ${MM - 2}H${W}V${CI - 10}C660 ${CI - 30} 540 ${CI - 4} 440 ${CI - 14}C380 ${CI - 30} ${INV - 4} ${MM + 40} ${INV} ${MM - 2}Z`, 'collL');
    HL.fibers(m, R, 160, (x, y) => x > INV && y > MM && y < CI - 16, 30, 3, 'coll', .9);
    for (let i = 0; i < 420; i++) { const x = TX + R() * (W - TX), y = MT + R() * (CI - 30 - MT); if (R() < .5) m.ell(x, y, 3.2, 1, R() * 180, 'nuc', {j: (R() - .5) * .3}); else m.ell(x, y, 1.5, 1.4, 0, 'nuc', {j: (R() - .5) * .2}); }
    // glândulas atípicas: tamanhos e formas variados, costas com costas, algumas cribriformes ou com necrose
    const placed = [];
    const tryGland = (x, y, rx, ry, o) => { if (placed.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.2) < (p[2] + Math.max(rx, ry)) * .78)) return; placed.push([x, y, Math.max(rx, ry)]); gland(m, R, x, y, rx, ry, o); };
    tryGland(430, 120, 24, 20, {nec: true}); tryGland(612, 72, 20, 16, {nec: true}); tryGland(720, 160, 22, 18, {nec: true});
    for (let k = 0; k < 260; k++) { const x = TX + 20 + R() * (W - TX - 30), y = MT + 18 + R() * (MM - MT - 30), rx = 12 + R() * 14; tryGland(x, y, rx, rx * (.6 + R() * .5), {crib: R() < .2}); }
    for (let k = 0; k < 120; k++) { const x = INV + 20 + R() * (W - INV - 30), y = MM + 16 + R() * 80, rx = 9 + R() * 9; if (y > CI - 34 - (x < 420 ? 40 : 0)) continue; tryGland(x, y, rx, rx * (.6 + R() * .5), {crib: R() < .15}); }
    [[520, 100], [672, 128], [395, 170], [560, 180], [470, 250], [742, 70]].forEach(([x, y]) => mitosis(m, R, x, y));
  }
});
}
