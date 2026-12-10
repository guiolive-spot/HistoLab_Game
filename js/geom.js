/* HistoLab · geometria e desenho de tecidos.
   Um tecido monta UMA vez um modelo (lista de formas com uma "tinta" k = chave da paleta) e um registro de achados
   (cada ocorrência de cada estrutura, com raio de clique). A coloração só troca a paleta: o mesmo corte em cada técnica. */
window.HL = window.HL || {};
{
const HL = window.HL, G = HL.geo = {};
G.rnd = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const r1 = n => Math.round(n * 2) / 2;
G.r1 = r1;

/* cor: clareia (k>0) ou escurece (k<0) */
const cache = {};
G.shade = (h, k) => {
  const key = h + k; if (cache[key]) return cache[key];
  const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const t = k > 0 ? 255 : 0, a = Math.abs(k);
  r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
  return cache[key] = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

/* modelo: formas + achados */
G.model = () => {
  const m = {items: [], feats: []};
  m.poly = (pts, k, o = {}) => { m.items.push({t: 'p', d: 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z', k, ...o}); };
  m.path = (d, k, o = {}) => { m.items.push({t: 'p', d, k, ...o}); };
  m.ell = (x, y, rx, ry, a, k, o = {}) => { m.items.push({t: 'e', x: r1(x), y: r1(y), rx: r1(rx), ry: r1(ry), a: Math.round(a), k, ...o}); };
  m.line = (pts, k, w, o = {}) => { m.items.push({t: 'p', d: 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L'), k: null, s: k, w, ...o}); };
  m.feat = (id, x, y, r) => { m.feats.push({id, x, y, r}); };
  return m;
};
/* j: variação de tom; op: opacidade; s/w: traço */
G.render = (m, p) => m.items.map(i => {
  const fill = i.k ? (i.j ? G.shade(p[i.k], i.j) : p[i.k]) : 'none';
  const st = i.s ? ` stroke="${p[i.s]}" stroke-width="${i.w || 1}" stroke-linecap="round" stroke-linejoin="round"` : '';
  const op = i.op ? ` opacity="${i.op}"` : '';
  if (i.t === 'e') return `<ellipse cx="${i.x}" cy="${i.y}" rx="${i.rx}" ry="${i.ry}"${i.a ? ` transform="rotate(${i.a} ${i.x} ${i.y})"` : ''} fill="${fill}"${st}${op}/>`;
  return `<path d="${i.d}" fill="${fill}"${st}${op}/>`;
}).join('');
G.featsAt = (feats, x, y) => { const s = new Set(); for (const f of feats) if ((f.x - x) ** 2 + (f.y - y) ** 2 <= f.r ** 2) s.add(f.id); return s; };

/* curvas */
G.smooth = (pts, closed = true) => {
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!closed) { let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`; for (let i = 1; i < n - 1; i++) { const m = mid(pts[i], pts[i + 1]); d += `Q${r1(pts[i][0])} ${r1(pts[i][1])} ${r1(m[0])} ${r1(m[1])}`; } return d + `L${r1(pts[n - 1][0])} ${r1(pts[n - 1][1])}`; }
  let m0 = mid(pts[n - 1], pts[0]), d = `M${r1(m0[0])} ${r1(m0[1])}`;
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += `Q${r1(pts[i][0])} ${r1(pts[i][1])} ${r1(m[0])} ${r1(m[1])}`; }
  return d + 'Z';
};
G.blob = (R, cx, cy, rx, ry, rot = 0, irr = .15, n = 12) => {
  const c = Math.cos(rot), s = Math.sin(rot), ph = R() * 6.28, ph2 = R() * 6.28;
  return Array.from({length: n}, (_, i) => { const a = i / n * 6.283, k = 1 + irr * (Math.sin(a * 2 + ph) * .6 + Math.sin(a * 3 + ph2) * .4 + (R() - .5) * .6), x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; return [cx + x * c - y * s, cy + x * s + y * c]; });
};
G.ribbon = (cl, w) => { // faixa de largura w(t) ao redor de uma linha central
  const L = [], Rr = [];
  cl.forEach((p, i) => { const q = cl[Math.min(i + 1, cl.length - 1)], o = cl[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, ww = typeof w === 'function' ? w(i / (cl.length - 1)) : w; L.push([p[0] - dy / l * ww / 2, p[1] + dx / l * ww / 2]); Rr.push([p[0] + dy / l * ww / 2, p[1] - dx / l * ww / 2]); });
  return L.concat(Rr.reverse());
};
G.resample = (pts, step, closed) => {
  const P = closed ? pts.concat([pts[0]]) : pts, out = []; let carry = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = carry; while (t < l) { out.push([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]); t += step; } carry = t - l; }
  if (!closed) out.push(P[P.length - 1]);
  return out;
};

/* Voronoi simples por recorte de semiplanos: células poligonais (epiderme, adipócitos, músculo em corte transversal) */
G.voronoi = (sites, box, reach) => {
  const [x0, y0, x1, y1] = box, cs = reach, grid = new Map(), key = (i, j) => i + ',' + j;
  sites.forEach((s, n) => { const k = key(Math.floor(s[0] / cs), Math.floor(s[1] / cs)); (grid.get(k) || grid.set(k, []).get(k)).push(n); });
  return sites.map((s, n) => {
    let poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const gi = Math.floor(s[0] / cs), gj = Math.floor(s[1] / cs);
    for (let i = gi - 1; i <= gi + 1; i++) for (let j = gj - 1; j <= gj + 1; j++) for (const m of grid.get(key(i, j)) || []) {
      if (m === n) continue; const o = sites[m], nx = o[0] - s[0], ny = o[1] - s[1], c = (nx * (s[0] + o[0]) + ny * (s[1] + o[1])) / 2, out = [];
      for (let a = 0; a < poly.length; a++) { const P = poly[a], Q = poly[(a + 1) % poly.length], dp = nx * P[0] + ny * P[1] - c, dq = nx * Q[0] + ny * Q[1] - c; if (dp <= 0) out.push(P); if ((dp < 0) !== (dq < 0)) { const t = dp / (dp - dq); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]); } }
      poly = out; if (poly.length < 3) break;
    }
    return poly;
  });
};
G.shrink = (poly, k) => { const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cy = poly.reduce((a, p) => a + p[1], 0) / poly.length; return poly.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]); };
G.centroid = poly => [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length];
G.jgrid = (R, x0, y0, x1, y1, sx, sy, keep) => { const out = []; for (let y = y0, r = 0; y < y1; y += sy, r++) for (let x = x0 + (r % 2) * sx / 2; x < x1; x += sx) { const p = [x + (R() - .5) * sx * .7, y + (R() - .5) * sy * .7]; if (!keep || keep(p[0], p[1])) out.push(p); } return out; };

/* núcleo com cromatina: elipse + grãos */
G.nucleus = (m, R, x, y, rx, ry, a, o = {}) => {
  m.ell(x, y, rx, ry, a, o.k || 'nuc', {j: (R() - .5) * (o.var ?? .25)});
  if (rx > 2.4 && !o.plain) for (let i = 0; i < (o.grains ?? 3); i++) m.ell(x + (R() - .5) * rx, y + (R() - .5) * ry, .7, .7, 0, 'nuc', {j: -.25});
  if (o.nucleolus) m.ell(x + (R() - .5) * rx * .4, y + (R() - .5) * ry * .4, rx * .22, rx * .22, 0, 'nucleolo');
};

/* epitélio: fileira de células ao longo de uma linha basal; dir(p) aponta da base para o lúmen.
   cfg: h altura, step largura, goblet chance de caliciforme, tumor (núcleos estratificados e atípicos), feats */
G.epithelium = (m, R, base, dir, cfg) => {
  const pts = G.resample(base, cfg.step || 5.5, cfg.closed);
  const n = cfg.closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], dp = dir(p), dq = dir(q), h = cfg.h * (cfg.tumor ? .85 + R() * .35 : 1);
    const quad = [p, q, [q[0] + dq[0] * h, q[1] + dq[1] * h], [p[0] + dp[0] * h, p[1] + dp[1] * h]];
    const cx = (p[0] + q[0]) / 2, cy = (p[1] + q[1]) / 2, dx = (dp[0] + dq[0]) / 2, dy = (dp[1] + dq[1]) / 2, ang = Math.atan2(dy, dx) * 57.3;
    const goblet = !cfg.tumor && R() < (cfg.goblet || 0);
    m.poly(quad, 'cyto', {j: (R() - .5) * .18 + (cfg.tumor ? -.08 : 0), s: 'cytoD', w: .5});
    if (goblet) {
      const t = .55 + R() * .1; m.ell(cx + dx * h * t, cy + dy * h * t, h * .34, 3.1, ang, 'muc', {j: (R() - .5) * .15});
      G.nucleus(m, R, cx + dx * h * .13, cy + dy * h * .13, 1.5, 2.1, ang + 90, {plain: true, var: .1});
      if (cfg.feats) m.feat('caliciforme', cx + dx * h * .5, cy + dy * h * .5, 6.5);
    } else if (cfg.tumor) {
      const t = .15 + R() * .55, big = R() < .025, L = big ? 5.2 : 3 + R() * 1.4;
      G.nucleus(m, R, cx + dx * h * t, cy + dy * h * t, L, big ? 4.2 : 1.5 + R() * .5, ang + (R() - .5) * 30, {var: .35, nucleolus: big || R() < .25, grains: big ? 5 : 2});
      if (big) m.feat('pleomorfismo', cx + dx * h * t, cy + dy * h * t, 9);
    } else {
      const t = .2 + R() * .08;
      G.nucleus(m, R, cx + dx * h * t, cy + dy * h * t, 2.6, 1.3, ang, {var: .15, grains: 1});
    }
  }
};
}
