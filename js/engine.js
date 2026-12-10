/* HistoLab · motor do jogo.
   Fases são registradas com HL.addPhase({...}) (ver phases.js). Cada passo tem um "type" tratado em HL.steps[type].
   Tipos prontos: info, choice, slider, order, reveal, identify. Um tipo novo: HL.steps.meuTipo = (step, ui) => {...}
   ui oferece: ui.stage(html), ui.card(html), ui.$(sel), ui.award(pts, max), ui.feedback(msg, ok), ui.unlockNext(). */
window.HL = window.HL || {};
{
const HL = window.HL;
HL.phases = HL.phases || [];
HL.addPhase = ph => { HL.phases.push(ph); };
HL.steps = HL.steps || {};
const $ = (s, r = document) => r.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const shuffle = (a, seed = 7) => { a = a.slice(); let s = seed; for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KEY = 'histolab-v1';
let save = {best: {}, open: false};
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
let G = {pi: 0, si: 0, pts: 0, max: 0, total: 0};

const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 1800); };
const unlocked = i => save.open || i === 0 || save.best[HL.phases[i - 1]?.id] > 0;

function hud() {
  const ph = HL.phases[G.pi];
  $('#hScore').textContent = G.total + G.pts;
  $('#hStep').textContent = `${Math.min(G.si + 1, ph.steps.length)}/${ph.steps.length}`;
  $('#hStars').textContent = Object.values(save.best).reduce((a, b) => a + b, 0) + '/' + HL.phases.length * 3;
}
function phaseBar() {
  $('#phases').innerHTML = HL.phases.map((p, i) => `<button class="ph${i === G.pi ? ' on' : ''}" data-i="${i}" ${unlocked(i) ? '' : 'disabled'}><span class="n">${i + 1}</span><strong>${esc(p.title)}</strong><em>${unlocked(i) ? esc(p.sub) + (save.best[p.id] ? ' · ' + '★'.repeat(save.best[p.id]) : '') : 'Conclua a fase anterior'}</em></button>`).join('');
}
function route() {
  const ph = HL.phases[G.pi], sts = [...new Set(ph.steps.map(s => s.st))], cur = ph.steps[G.si]?.st;
  const ci = cur ? sts.indexOf(cur) : sts.length;
  const r = $('#route'); r.innerHTML = sts.map((s, i) => `<div class="st${i < ci ? ' done' : i === ci ? ' cur' : ''}"><i></i>${esc(s)}</div>`).join('');
  const c = r.querySelector('.cur'); if (c) r.scrollLeft = c.offsetLeft - r.clientWidth / 2 + c.clientWidth / 2;
}

/* ---------- microscópio reutilizável ---------- */
const MAGS = [['4×', 1, 'r4'], ['10×', 2.4, 'r10'], ['40×', 6, 'r40']];
HL.scope = (host, tid, stain, o = {}) => {
  const T = HL.tissues[tid], cache = {};
  host.insertAdjacentHTML('beforeend', `<div class="scope" tabindex="0" aria-label="Campo do microscópio: arraste para mover, clique para marcar"><svg preserveAspectRatio="xMidYMid slice"><g class="tis"></g><g class="mk"></g></svg><div class="vig"></div></div><div class="scopebar">${MAGS.map((m, i) => `<button class="obj ${m[2]}" data-m="${i}">${m[0]}</button>`).join('')}${(o.stains || []).length > 1 ? o.stains.map(k => `<button class="chip" data-s="${k}">${esc(HL.stains[k].name.replace(' (HE)', ''))}</button>`).join('') : ''}</div>`);
  const el = host.querySelectorAll('.scope'), sc = el[el.length - 1], bars = host.querySelectorAll('.scopebar'), bar = bars[bars.length - 1], svg = sc.querySelector('svg');
  const v = {stain, m: o.mag || 0, cx: o.cx || T.w / 2, cy: o.cy || T.h / 2, pins: []};
  const size = () => T.h / MAGS[v.m][1];
  const view = () => {
    const s = size(); v.cx = s >= T.w ? T.w / 2 : Math.max(s / 2, Math.min(T.w - s / 2, v.cx)); v.cy = Math.max(s / 2, Math.min(T.h - s / 2, v.cy));
    svg.setAttribute('viewBox', `${v.cx - s / 2} ${v.cy - s / 2} ${s} ${s}`);
    const fs = s * .04;
    sc.querySelector('.mk').innerHTML = v.pins.map(p => `<g><circle cx="${p.x}" cy="${p.y}" r="${fs * .35}" fill="${p.ok ? '#00843d' : '#c62828'}" stroke="#fff" stroke-width="${fs * .1}"/><text x="${p.x}" y="${p.y - fs * .6}" font-size="${fs}" font-family="Barlow,sans-serif" font-weight="700" text-anchor="middle" fill="#fff" style="paint-order:stroke;stroke:${p.ok ? '#00843d' : '#c62828'};stroke-width:${fs * .35}px">${esc(p.t)}</text></g>`).join('');
    bar.querySelectorAll('.obj').forEach(b => b.classList.toggle('on', +b.dataset.m === v.m));
    bar.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === v.stain));
  };
  const paint = () => { sc.querySelector('.tis').innerHTML = cache[v.stain] || (cache[v.stain] = T.draw(v.stain)); view(); };
  const at = e => { const r = sc.getBoundingClientRect(), s = size(); return {x: v.cx - s / 2 + (e.clientX - r.left) / r.width * s, y: v.cy - s / 2 + (e.clientY - r.top) / r.height * s}; };
  let drag = null;
  sc.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, cx: v.cx, cy: v.cy, moved: false}; sc.setPointerCapture(e.pointerId); });
  sc.addEventListener('pointermove', e => { if (!drag) return; const k = size() / sc.clientWidth, dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true; if (drag.moved) { v.cx = drag.cx - dx * k; v.cy = drag.cy - dy * k; view(); } });
  sc.addEventListener('pointerup', e => { const d = drag; drag = null; if (d && !d.moved && o.onPick) { const p = at(e); o.onPick(p, T.regionAt(p.x, p.y), api); } });
  sc.addEventListener('wheel', e => { e.preventDefault(); const n = Math.max(0, Math.min(2, v.m + (e.deltaY < 0 ? 1 : -1))); if (n !== v.m) { const p = at(e); v.m = n; v.cx = p.x; v.cy = p.y; view(); } }, {passive: false});
  sc.addEventListener('keydown', e => { const k = size() * .1, d = {ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k]}[e.key]; if (d) { e.preventDefault(); v.cx += d[0]; v.cy += d[1]; view(); } if (e.key === '+') { v.m = Math.min(2, v.m + 1); view(); } if (e.key === '-') { v.m = Math.max(0, v.m - 1); view(); } });
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { v.m = +b.dataset.m; view(); } if (b.dataset.s) { v.stain = b.dataset.s; paint(); o.onStain && o.onStain(v.stain); } });
  const api = {v, T, pin(x, y, t, ok) { v.pins.push({x, y, t, ok}); view(); if (!ok) setTimeout(() => { v.pins = v.pins.filter(p => p.ok || p.x !== x); view(); }, 1600); }, paint};
  paint();
  return api;
};

/* nomes das estruturas registradas nos tecidos (usados no retorno de erro) */
const FEAT = HL.featLabels = {caliciforme: 'célula caliciforme', mastocito: 'mastócito', plexo: 'plexo mioentérico', vaso: 'vaso sanguíneo', foliculo: 'folículo piloso', sebacea: 'glândula sebácea', sudoripara: 'glândula sudorípara', corneo: 'estrato córneo', basal: 'camada basal', 'glandula atipica': 'glândula atípica', necrose: 'necrose intraluminal', mitose: 'mitose atípica', pleomorfismo: 'núcleo pleomórfico'};

/* ---------- tipos de passo ---------- */
const S = HL.steps;
const scene = st => HL.scenes[st.scene] ? HL.scenes[st.scene](st.sceneV ?? st.start) : '';
const stageFor = (st, ui) => { if (st.tissue) { ui.stage(''); HL.scope(document.getElementById('stage'), st.tissue, st.stain || 'he', {stains: st.stains}); } else ui.stage(scene(st)); };
S.info = (st, ui) => {
  stageFor(st, ui); ui.done();
  if (st.anim) { ui.body('<div class="row"><button class="btn ghost" id="rep">Ver de novo</button></div>'); ui.$('#rep').onclick = () => stageFor(st, ui); }
};

S.choice = (st, ui) => {
  stageFor(st, ui);
  const opts = st.keep ? st.opts : shuffle(st.opts, st.q.length);
  ui.body(`<p class="q">${st.q}</p><div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${'ABCDE'[i]}</span><span>${o.t}</span></button>`).join('')}</div>`);
  let tries = 0, fin = false;
  ui.$('.opts').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || fin) return; const o = opts[+b.dataset.i]; tries++;
    b.classList.add(o.ok ? 'ok' : 'no'); ui.feedback(o.why || (o.ok ? 'Correto!' : 'Ainda não.'), o.ok);
    if (o.ok) { fin = true; ui.award(tries === 1 ? 10 : tries === 2 ? 4 : 1, 10); if (st.sceneOk) ui.stage(HL.scenes[st.scene](st.sceneOk)); ui.done(); }
  });
};

S.slider = (st, ui) => {
  let v = st.start, tries = 0;
  const draw = () => { ui.stage(HL.scenes[st.scene](v)); ui.$('output').textContent = `${v} ${st.unit}`; };
  ui.body(`<p class="q">${st.q}</p><div class="rng"><output></output><input type="range" id="rng-${st.id || 's'}" min="${st.min}" max="${st.max}" step="${st.step}" value="${v}" aria-label="${esc(st.unit)}"></div><div class="row"><button class="btn" id="chk">Confirmar</button></div>`);
  ui.$('input').addEventListener('input', e => { v = +e.target.value; draw(); });
  ui.$('#chk').addEventListener('click', () => {
    tries++; const ok = v >= st.ok[0] && v <= st.ok[1];
    ui.feedback(ok ? st.msg.ok : v < st.ok[0] ? st.msg.low : st.msg.high, ok);
    if (ok) { ui.award(tries === 1 ? 10 : 4, 10); ui.$('#chk').disabled = true; ui.$('input').disabled = true; ui.done(); }
  });
  draw();
};

S.order = (st, ui) => {
  ui.stage(scene(st));
  const pool = shuffle(st.items, st.items.length * 3 + 1); let seq = [], tries = 0;
  const draw = () => {
    ui.$('#pool').innerHTML = pool.map((t, i) => seq.includes(i) ? '' : `<button class="chip" data-i="${i}">${t}</button>`).join('');
    ui.$('#seq').innerHTML = seq.map(i => `<li>${pool[i]}</li>`).join('') || '<li style="opacity:.6">Toque nas etapas na ordem certa</li>';
    ui.$('#chk').disabled = seq.length !== pool.length;
  };
  ui.body(`<p class="q">${st.q}</p><div class="row" id="pool"></div><ol class="seq" id="seq"></ol><div class="row"><button class="btn" id="chk">Conferir ordem</button><button class="btn ghost" id="undo">Desfazer</button><button class="btn ghost" id="clr">Limpar</button></div>`);
  ui.$('#pool').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { seq.push(+b.dataset.i); draw(); } });
  ui.$('#undo').addEventListener('click', () => { seq.pop(); draw(); });
  ui.$('#clr').addEventListener('click', () => { seq = []; draw(); });
  ui.$('#chk').addEventListener('click', () => {
    tries++; const wrong = seq.map((i, k) => pool[i] !== st.items[k]);
    ui.$$('#seq li').forEach((li, k) => li.classList.toggle('no', wrong[k]));
    const n = wrong.filter(Boolean).length;
    if (!n) { ui.feedback(st.why, true); ui.award(tries === 1 ? 15 : 6, 15); ui.$$('#chk,#undo,#clr').forEach(b => b.disabled = true); ui.$('#pool').innerHTML = ''; ui.done(); }
    else ui.feedback(`${n} etapa${n > 1 ? 's' : ''} fora do lugar (marcadas em vermelho). ${st.hint || ''}`, false);
  });
  draw();
};

S.reveal = (st, ui) => {
  const T = HL.tissues[st.tissue], [a, b] = st.stains, s = T.h / 1.6, cx = st.cx || T.w / 2, cy = st.cy || T.h / 2;
  ui.stage(`<div class="scope" style="cursor:ew-resize"><svg viewBox="${cx - s / 2} ${cy - s / 2} ${s} ${s}" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="rv"><rect id="rvr" x="0" y="0" width="0" height="${T.h}"/></clipPath></defs><g>${T.draw(a)}</g><g clip-path="url(#rv)">${T.draw(b)}</g><line id="rvl" y1="0" y2="${T.h}" stroke="#fff" stroke-width="${s * .008}"/></svg><div class="vig"></div></div><p class="legend">À esquerda da linha: ${esc(HL.stains[b].name)} · à direita: ${esc(HL.stains[a].name)}</p>`);
  ui.body(`<p class="q">${st.q}</p><div class="rng"><label for="rvs">Passe a lâmina pela coloração</label><input type="range" id="rvs" min="0" max="100" value="8"></div>`);
  const set = p => { const x = cx - s / 2 + s * p / 100; ui.$s('#rvr').setAttribute('width', x); ui.$s('#rvl').setAttribute('x1', x); ui.$s('#rvl').setAttribute('x2', x); };
  let seen = false;
  ui.$('#rvs').addEventListener('input', e => { set(+e.target.value); if (+e.target.value > 90 && !seen) { seen = true; ui.feedback(st.why, true); ui.award(5, 5); ui.done(); } });
  set(8);
};

S.identify = (st, ui) => {
  const T = HL.tissues[st.tissue]; let cur = 0, found = new Set(), miss = {};
  ui.stage(st.ref ? `<div class="duo"><div id="refH"><h3>${esc(st.refLabel || 'Referência')}</h3></div><div id="scH"><h3>${esc(st.label || 'Sua lâmina')}</h3></div></div>` : '<div id="scH"></div>');
  ui.body(`<p class="q">${st.q}</p><div class="row" id="tg"></div><p class="note">Escolha um item e clique na lâmina. Arraste para mover, use as objetivas para aumentar.</p>`);
  const chips = () => { ui.$('#tg').innerHTML = st.targets.map((t, i) => `<button class="chip${found.has(i) ? ' found' : i === cur ? ' on' : ''}" data-i="${i}">${found.has(i) ? '✓ ' : ''}${esc(t.label)}</button>`).join(''); };
  ui.$('#tg').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && !found.has(+b.dataset.i)) { cur = +b.dataset.i; chips(); ui.feedback(st.targets[cur].ask || '', null); } });
  const pick = (p, reg, sc) => {
    if (found.size === st.targets.length) { sc.pin(p.x, p.y, reg || 'fora do tecido', true); return; }
    const t = st.targets[cur];
    const fs = T.featuresAt(p.x, p.y), hits = new Set([reg, ...fs]), ids = t.ids || [t.id];
    const hit = ids.some(i => hits.has(i));
    const feat = [...fs].sort((a, b) => (FEAT[a] ? 0 : 1) - (FEAT[b] ? 0 : 1))[0];
    if (hit && t.stain && sc.v.stain !== t.stain) { ui.feedback(t.stainHint || `Está no lugar certo, mas esta coloração não destaca bem a estrutura. Troque a coloração.`, false); return; }
    if (hit && t.mag && sc.v.m < t.mag) { ui.feedback(`Lugar certo! Agora aumente para ${MAGS[t.mag][0]} para confirmar o detalhe e clique de novo.`, false); return; }
    if (hit) {
      found.add(cur); sc.pin(p.x, p.y, t.label, true); ui.award(miss[cur] ? 3 : 8, 8); ui.feedback(t.why, true);
      const nx = st.targets.findIndex((_, i) => !found.has(i)); cur = nx < 0 ? cur : nx; chips();
      if (found.size === st.targets.length) { ui.done(); toast('Todas as estruturas identificadas!'); }
    } else {
      miss[cur] = (miss[cur] || 0) + 1; const what = (feat && FEAT[feat]) || reg || 'fora do tecido';
      sc.pin(p.x, p.y, what, false); ui.feedback(`Aqui é: ${what}. ${miss[cur] > 1 && t.hint ? 'Dica: ' + t.hint : 'Tente de novo.'}`, false);
    }
  };
  if (st.ref) HL.scope(ui.$s('#refH'), st.ref, st.stain || 'he', {stains: st.stains, mag: st.mag});
  HL.scope(ui.$s('#scH'), st.tissue, st.stain || 'he', {stains: st.stains, mag: st.mag, cx: st.cx, cy: st.cy, onPick: pick});
  chips(); ui.feedback(st.targets[0].ask || '', null);
};

/* ---------- fluxo ---------- */
function render() {
  const ph = HL.phases[G.pi]; phaseBar(); route(); hud();
  if (G.si >= ph.steps.length) return finish();
  const st = ph.steps[G.si];
  $('#stage').innerHTML = '';
  $('#card').innerHTML = `<span class="tag${G.si % 2 ? ' g' : ''}">${esc(st.st)} · passo ${G.si + 1} de ${ph.steps.length}</span><h2>${st.title}</h2>${st.text ? `<p>${st.text}</p>` : ''}<div id="body"></div><div class="fb" id="fb" aria-live="polite"></div><div class="row"><button class="btn go" id="next" disabled>Continuar</button>${G.si ? '<button class="btn ghost" id="back">Voltar</button>' : ''}</div>${ph.glossary ? `<details class="gl"><summary>Glossário da fase</summary><dl>${ph.glossary.map(([k, d]) => `<dt>${k}</dt><dd>${d}</dd>`).join('')}</dl></details>` : ''}`;
  const ui = {
    stage: h => { $('#stage').innerHTML = h; }, body: h => { $('#body').innerHTML = h; },
    $: s => $('#card').querySelector(s), $$: s => $('#card').querySelectorAll(s), $s: s => $('#stage').querySelector(s),
    feedback: (m, ok) => { const f = $('#fb'); f.innerHTML = m || ''; f.className = 'fb' + (ok === true ? ' ok' : ok === false ? ' no' : ''); },
    award: (p, m) => { G.pts += p; G.max += m; hud(); if (p) toast(`+${p} pontos`); },
    done: () => { $('#next').disabled = false; }
  };
  $('#next').onclick = () => { G.si++; render(); window.scrollTo({top: 0}); };
  if ($('#back')) $('#back').onclick = () => { G.si--; render(); };
  (S[st.type] || S.info)(st, ui);
}
function finish() {
  const ph = HL.phases[G.pi], r = G.max ? G.pts / G.max : 1, stars = r >= .85 ? 3 : r >= .6 ? 2 : 1;
  save.best[ph.id] = Math.max(save.best[ph.id] || 0, stars); persist();
  $('#stage').innerHTML = HL.scenes.report(ph.diagnosis || 'Fase concluída');
  const nx = G.pi + 1 < HL.phases.length;
  $('#card').innerHTML = `<div class="done-box"><span class="tag g">Fase concluída</span><h2>${esc(ph.title)}</h2><div class="stars" aria-label="${stars} de 3 estrelas">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p><b>${G.pts}</b> de ${G.max} pontos nesta fase</p></div><p class="q">O que levar desta fase</p><ul>${ph.takeaways.map(t => `<li>${t}</li>`).join('')}</ul><div class="row">${nx ? '<button class="btn go" id="nx">Próxima fase</button>' : ''}<button class="btn ghost" id="rp">Jogar de novo</button></div>`;
  G.total += G.pts; G.pts = 0; G.max = 0; phaseBar(); route(); hud();
  if (nx) $('#nx').onclick = () => go(G.pi + 1);
  $('#rp').onclick = () => go(G.pi);
}
function go(i) { if (!unlocked(i)) return; G.pi = i; G.si = 0; G.pts = 0; G.max = 0; render(); }

HL.start = data => {
  if (data && typeof data.pi === 'number' && HL.phases[data.pi]) G = Object.assign(G, data);
  $('#phases').addEventListener('click', e => { const b = e.target.closest('.ph'); if (b && !b.disabled) go(+b.dataset.i); });
  $('#openAll').addEventListener('click', () => { save.open = true; persist(); phaseBar(); toast('Todas as fases liberadas'); });
  $('#reset').addEventListener('click', () => { save = {best: {}, open: false}; persist(); G = {pi: 0, si: 0, pts: 0, max: 0, total: 0}; render(); });
  window.claude?.hot?.snapshot?.(() => ({pi: G.pi, si: G.si, pts: G.pts, max: G.max, total: G.total}));
  render();
};
}
