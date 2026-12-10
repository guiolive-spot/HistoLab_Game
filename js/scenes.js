/* HistoLab · cenas de bancada (SVG 800×480). HL.scenes[id](v) devolve o desenho; v é o valor do controle do passo.
   Para uma cena nova: HL.scenes.minhaCena = v => `<svg ...>`. */
window.HL = window.HL || {};
{
const HL = window.HL;
const S = (inner, bg = '#eaf3ee') => `<svg viewBox="0 0 800 480" role="img" aria-label="Cena do laboratório"><rect width="800" height="480" fill="${bg}"/><rect y="380" width="800" height="100" fill="#d4dcd8"/><rect y="380" width="800" height="6" fill="#b9c3be"/>${inner}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-family="Barlow,sans-serif" font-size="${o.s || 18}" font-weight="${o.w || 600}" fill="${o.c || '#111'}" text-anchor="${o.a || 'middle'}" style="paint-order:stroke;stroke:${o.bg || '#fff'};stroke-width:5px">${t}</text>`;
const jar = (x, w, h, liq, label, op = .8) => `<g><rect x="${x}" y="${380 - h}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="#6b7a74" stroke-width="3"/><rect x="${x + 4}" y="${380 - h * .72}" width="${w - 8}" height="${h * .72 - 4}" rx="5" fill="${liq}" opacity="${op}"/><rect x="${x - 4}" y="${374 - h}" width="${w + 8}" height="14" rx="4" fill="#222"/>${T(x + w / 2, 410, label, {s: 15, bg: '#d4dcd8'})}</g>`;
const cassette = (x, y, c = '#0057a8') => `<g><rect x="${x}" y="${y}" width="44" height="34" rx="3" fill="${c}"/><g stroke="#fff" stroke-width="2" opacity=".7">${[8, 15, 22, 29, 36].map(i => `<path d="M${x + i} ${y + 6}v22"/>`).join('')}</g><rect x="${x - 6}" y="${y + 4}" width="8" height="26" fill="${c}"/></g>`;

const layersBlock = (x, y, w, mm) => { // bloco de pele em corte, 1 mm = 34 px
  const k = 34, ep = .15 * k, de = 2.2 * k, hy = 3 * k;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${ep}" fill="#e58db5"/><rect x="${x}" y="${y + ep}" width="${w}" height="${de}" fill="#f6c3d8"/><rect x="${x}" y="${y + ep + de}" width="${w}" height="${hy}" fill="#fff3c9"/>
  ${Array.from({length: 22}, (_, i) => `<circle cx="${x + 14 + (i % 11) * (w - 28) / 10}" cy="${y + ep + de + 22 + Math.floor(i / 11) * 44}" r="17" fill="none" stroke="#e8c97a" stroke-width="2"/>`).join('')}
  <rect x="${x}" y="${y + ep + de + hy}" width="${w}" height="40" fill="#d9636b"/>
  ${T(x - 12, y + 8, 'Epiderme', {a: 'end', s: 15})}${T(x - 12, y + ep + de / 2, 'Derme', {a: 'end', s: 15})}${T(x - 12, y + ep + de + hy / 2, 'Hipoderme', {a: 'end', s: 15})}${T(x - 12, y + ep + de + hy + 25, 'Músculo', {a: 'end', s: 15})}</g>`;
};

HL.scenes = {
  tray: () => S(`<rect x="90" y="300" width="620" height="70" rx="14" fill="#c9d1cd" stroke="#8a9893" stroke-width="3"/>
    <g transform="translate(150 230)"><rect x="0" y="40" width="26" height="70" rx="6" fill="#0057a8"/><rect x="5" y="0" width="16" height="44" fill="#9aa5a1"/><circle cx="13" cy="0" r="9" fill="none" stroke="#444" stroke-width="3"/></g>${T(163, 440, 'Punch 4 mm')}
    <g transform="translate(330 300) rotate(-12)"><rect x="0" y="-6" width="120" height="12" rx="5" fill="#00843d"/><path d="M120 -6L176 0L120 6Z" fill="#b9c3be" stroke="#555"/></g>${T(395, 440, 'Bisturi')}
    <g transform="translate(560 320) rotate(-20)"><rect x="0" y="-9" width="50" height="18" rx="4" fill="#222"/><path d="M50 -1.5H170V1.5H50Z" fill="#888"/></g>${T(640, 440, 'Agulha fina')}
    <path d="M90 60h620" stroke="#0057a8" stroke-width="3" stroke-dasharray="6 8"/>${T(400, 48, 'Bandeja estéril de biópsia', {c: '#0057a8'})}`),

  arm: v => S(`<path d="M0 120C200 90 420 100 800 140V290C460 250 220 260 0 300Z" fill="#e7b48f"/><path d="M0 300C220 260 460 250 800 290V310C460 272 220 282 0 322Z" fill="#c98f6b"/>
    <ellipse cx="400" cy="190" rx="54" ry="28" fill="none" stroke="#0057a8" stroke-width="3" stroke-dasharray="7 6"/>${T(400, 150, 'Área anestesiada (antebraço)', {c: '#0057a8', s: 16})}
    <g transform="translate(400 ${170 - (v || 0) * 6})"><rect x="-10" y="-120" width="20" height="70" rx="5" fill="#0057a8"/><rect x="-6" y="-52" width="12" height="44" fill="#9aa5a1"/></g>`, '#f4ede8'),

  depth: v => { const k = 34, d = v * k, x = 330, y = 70; return S(`${layersBlock(x, y, 300, v)}
    <rect x="${x + 126}" y="${y - 80}" width="48" height="${80 + d}" fill="#9aa5a1" opacity=".55" stroke="#2c3a35" stroke-width="3"/>
    <rect x="${x + 116}" y="${y - 120}" width="68" height="44" rx="6" fill="#0057a8"/>
    <path d="M${x + 112} ${y + d}H${x + 300 + 30}" stroke="#c62828" stroke-width="3" stroke-dasharray="6 5"/>${T(x + 320, y + d - 8, v.toFixed(1) + ' mm', {a: 'start', c: '#c62828'})}`, '#f6f1ee'); },

  jar: v => { const r = v || 1, h = Math.min(300, 40 + r * 11); return S(`<rect x="300" y="${380 - Math.max(h, 120) - 30}" width="200" height="${Math.max(h, 120) + 30}" rx="16" fill="#fff" stroke="#5c6a64" stroke-width="4"/>
    <rect x="306" y="${380 - h}" width="188" height="${h - 6}" rx="10" fill="#cfe6f7" opacity=".9"/>
    <g transform="translate(400 ${380 - 26})"><rect x="-22" y="-12" width="44" height="22" rx="4" fill="#e58db5"/><rect x="-22" y="-12" width="44" height="6" fill="#c56a95"/><rect x="-22" y="4" width="44" height="6" fill="#fff3c9"/></g>
    <rect x="290" y="${380 - Math.max(h, 120) - 44}" width="220" height="22" rx="6" fill="#111"/>
    ${T(400, 60, 'Volume de fixador : volume da peça = ' + r + ' : 1', {s: 20})}${T(600, 300, 'Formalina 10%', {a: 'start', c: '#0057a8'})}${T(600, 324, 'tamponada (pH 7)', {a: 'start', c: '#0057a8', s: 15})}`); },

  fixTime: v => { const pen = Math.min(1, v / 24), over = v > 48; return S(`<g transform="translate(400 230)"><circle r="130" fill="#f6c3d8"/><circle r="${130 * (1 - pen)}" fill="#f9e3ec" stroke="#d9488b" stroke-dasharray="5 5"/><circle r="130" fill="none" stroke="#00843d" stroke-width="${6 + pen * 10}" opacity=".8"/></g>
    ${T(400, 60, `Penetração do formol: ~1 mm/h na borda; fixação completa ≈ 24 h`, {s: 17})}${T(400, 420, pen < 1 ? 'Centro ainda sem fixar: risco de autólise' : over ? 'Fixação excessiva: pode mascarar antígenos (imuno-histoquímica)' : 'Peça fixada por inteiro', {c: pen < 1 || over ? '#c62828' : '#00843d', bg: '#d4dcd8'})}`); },

  processor: () => S(`${[['Álcool 70%', .25], ['Álcool 80%', .35], ['Álcool 95%', .5], ['Álcool 100%', .65], ['Xilol', .2], ['Parafina 60 °C', .95]].map(([l, o], i) => jar(40 + i * 125, 90, 170, i === 5 ? '#f1d98a' : i === 4 ? '#e9f0f7' : '#7fb7e6', l, o)).join('')}
    ${cassette(63, 175)}<path d="M120 150C200 110 300 110 380 140" fill="none" stroke="#0057a8" stroke-width="3" marker-end="url(#a)"/><defs><marker id="a" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0057a8"/></marker></defs>${T(400, 60, 'Processador de tecidos: água sai, parafina entra')}`),

  microtome: v => { const t = v || 5, op = Math.max(.15, Math.min(.95, t / 14)); return S(`<rect x="120" y="190" width="260" height="190" rx="14" fill="#3b4642"/><circle cx="420" cy="270" r="60" fill="none" stroke="#3b4642" stroke-width="14"/><rect x="470" y="262" width="80" height="16" rx="8" fill="#3b4642"/>
    <rect x="215" y="140" width="70" height="56" fill="#f1d98a" stroke="#b09543" stroke-width="3"/><rect x="232" y="152" width="36" height="22" fill="#e58db5" opacity=".7"/>
    <path d="M150 205L350 205L350 214L150 214Z" fill="#c0c8c4"/>${Array.from({length: 6}, (_, i) => `<rect x="${360 + i * 62}" y="${330 + i * 2}" width="60" height="40" fill="#f1d98a" opacity="${op}" stroke="#b09543"/><rect x="${374 + i * 62}" y="${340 + i * 2}" width="30" height="16" fill="#e58db5" opacity="${op * .8}"/>`).join('')}
    ${T(400, 60, 'Micrótomo rotativo: fita de cortes de ' + t + ' µm')}${T(560, 420, t < 3 ? 'Fino demais: rasga e enruga' : t > 8 ? 'Espesso demais: células se sobrepõem' : 'Espessura de rotina para HE', {c: t < 3 || t > 8 ? '#c62828' : '#00843d', bg: '#d4dcd8'})}`); },

  orient: () => S(`<g transform="translate(160 120)"><rect width="160" height="150" fill="#fff3c9"/><rect width="160" height="80" fill="#f6c3d8"/><rect width="160" height="8" fill="#e58db5"/><path d="M80 -20V180" stroke="#00843d" stroke-width="4" stroke-dasharray="8 6"/></g>${T(240, 330, 'A: perpendicular à superfície', {c: '#00843d'})}
    <g transform="translate(480 120)"><rect width="160" height="150" fill="#fff3c9"/><rect width="160" height="80" fill="#f6c3d8"/><rect width="160" height="8" fill="#e58db5"/><path d="M-20 40H180" stroke="#c62828" stroke-width="4" stroke-dasharray="8 6"/></g>${T(560, 330, 'B: paralelo à superfície', {c: '#c62828'})}${T(400, 60, 'Como orientar a peça no bloco?')}`),

  rack: () => S(`${[['Xilol', '#e9f0f7'], ['Álcoois', '#7fb7e6'], ['Água', '#cfe6f7'], ['Hematoxilina', '#3b2a78'], ['Água corrente', '#cfe6f7'], ['Eosina', '#e0457f'], ['Álcoois', '#7fb7e6'], ['Xilol', '#e9f0f7']].map(([l, c], i) => jar(18 + i * 98, 78, 140, c, l, .85)).join('')}
    <rect x="300" y="110" width="200" height="40" rx="4" fill="#fff" stroke="#888" stroke-width="2"/><rect x="330" y="118" width="60" height="24" rx="3" fill="#f6c3d8"/>${T(400, 60, 'Bateria de coloração: da parafina à lamínula')}`),

  gut: v => S(`<path d="M60 200C200 120 360 300 520 200S760 140 780 200V300C640 240 520 380 360 300S140 260 60 320Z" fill="#e6a07f" stroke="#a5583c" stroke-width="5"/>
    <path d="M80 250C220 190 360 330 520 250S740 210 770 250" fill="none" stroke="#f3cbb4" stroke-width="22" opacity=".8"/>
    ${v === 1 ? `<g transform="translate(470 120)"><path d="M0 0L60 80" stroke="#222" stroke-width="8"/><path d="M58 78l18 12-6 10z" fill="#555"/></g>${T(400, 60, 'Pinça de biópsia via colonoscopia')}` : v === 2 ? `<path d="M300 170L330 330" stroke="#0057a8" stroke-width="4" stroke-dasharray="7 6"/><path d="M450 150L470 330" stroke="#0057a8" stroke-width="4" stroke-dasharray="7 6"/>${T(400, 60, 'Segmento cirúrgico (parede inteira)')}` : T(400, 60, 'Intestino grosso (cólon)')}`, '#f4ede8'),

  report: v => S(`<rect x="200" y="40" width="400" height="330" rx="6" fill="#fff" stroke="#999" stroke-width="2"/><rect x="200" y="40" width="400" height="44" rx="6" fill="#000"/>${T(400, 70, 'Laudo anatomopatológico', {c: '#fff', bg: '#000'})}
    ${[110, 140, 170, 200, 230, 260, 290].map((y, i) => `<rect x="230" y="${y}" width="${[300, 220, 320, 260, 180, 300, 240][i]}" height="10" rx="5" fill="#d9dddb"/>`).join('')}${T(400, 345, v || 'Diagnóstico: ?', {c: '#0057a8', s: 17})}`, '#eef2f8')
};
}
