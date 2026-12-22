/* Daily training hub + thinking trainer (candidate moves, visualisation). */
{
const A = window.APP, C = A.C, K = A.K, esc = A.esc, fig = A.fig, V = window.APPVIEWS;
const main = document.querySelector('main');

/* ---------- Dnes ---------- */
const dn = document.createElement('section'); dn.className = 'view'; dn.id = 'v-dnes';
dn.innerHTML = '<div class="card hero" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div><h1 style="font-size:28px">Volný trénink mimo plán</h1><p id="dnIntro"></p><div class="stats" id="dnStats"></div>' +
  '<p class="small"><label>Týdenní cíl: <select id="dnGoal" style="min-height:40px;font-size:15px;background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:4px">' + [2, 3, 4, 5, 6, 7].map(n => '<option value="' + n + '">' + n + ' dny tréninku</option>').join('') + '</select></label></p></div>' +
  '<div id="dnWeek"></div></div>' +
  '<div class="tasks" id="dnTasks"></div>' +
  '<h2 style="margin-top:28px">Tři školy</h2><div class="schools" id="dnSchools"></div>';
main.appendChild(dn);
const st = document.createElement('style');
st.textContent = '.tasks{display:grid;gap:10px;margin-top:16px}.task{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:center;padding:14px 16px}.task .ck{width:32px;height:32px;border-radius:50%;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff}.task.done .ck{background:var(--green);border-color:var(--green)}.task h3{margin:0;font-size:17px}.task p{margin:2px 0 0;font-size:14px;color:var(--muted)}' +
  '.schools{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}.schools a{padding:18px;text-decoration:none;color:var(--ink);display:block}.schools a:hover{background:var(--panel2)}.schools h3{font-size:20px}.schools p{margin:0;color:var(--muted);font-size:15px}' +
  '.week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;font-size:13px;color:var(--muted)}.week i{display:block;height:44px;border-radius:6px;background:var(--panel2);margin-bottom:4px;border:1px solid var(--line)}.week i.on{background:var(--green);border-color:var(--green)}.week i.part{background:rgba(98,153,36,.35)}.week i.today{outline:2px solid var(--blue)}' +
  '@media(max-width:760px){#v-dnes .hero{grid-template-columns:1fr!important}}';
document.head.appendChild(st);
const DAYN = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
function weekDays() { const d = new Date(), dow = (d.getDay() + 6) % 7, out = []; d.setDate(d.getDate() - dow); for (let i = 0; i < 7; i++) { out.push(A.todayKey(d)); d.setDate(d.getDate() + 1); } return out; }
function renderDnes() {
  const today = A.todayKey(), done = A.P.daily[today] || {}, wk = weekDays();
  const trainedDays = wk.filter(k => Object.keys(A.P.daily[k] || {}).length >= 3).length;
  $d('#dnGoal').value = String(A.P.goal || 3);
  $d('#dnIntro').textContent = 'Krátké úkoly navíc, když máš chuť. Den se počítá do série, když splníš aspoň 3 z 5.' + (A.P.profile ? '' : ' Tip: nahraj v Profilu své partie z Lichessu a trénink se přizpůsobí tvým slabinám.');
  $d('#dnStats').innerHTML = [[A.streak(), 'dní v sérii'], [trainedDays + '/' + (A.P.goal || 3), 'tento týden'], [Object.keys(done).length + '/5', 'dnes']].map(([a, b]) => '<div><b>' + a + '</b><span>' + b + '</span></div>').join('');
  $d('#dnWeek').innerHTML = '<div class="week">' + wk.map((k, i) => { const n = Object.keys(A.P.daily[k] || {}).length; return '<div><i class="' + (n >= 3 ? 'on' : n ? 'part' : '') + (k === today ? ' today' : '') + '"></i>' + DAYN[i] + '</div>'; }).join('') + '</div>';
  const due = V.zahajeni ? V.zahajeni.dueCount() : 0, idd = V.zahajeni && V.zahajeni.ideasDue ? V.zahajeni.ideasDue() : 0, ek = V.koncovky ? V.koncovky.nextId() : 0, E = window.ENDGAMES || [];
  const pr = A.P.profile, myPz = pr && pr.puzzles && pr.puzzles.length;
  const gi = Math.max(0, K.games.findIndex((g, i) => (A.P.guess[i] || 0) < 60));
  const tasks = [
    ['rep', 'Repertoár', due || idd ? [due ? due + ' větví' : '', idd ? idd + ' myšlenek' : ''].filter(Boolean).join(' a ') + ' na řadě k opakování.' : 'Nic není na řadě. Projdi Myšlenky nového zahájení nebo se nauč novou větev.', 'Začít', () => idd && !due ? V.zahajeni.startIdeas() : due ? V.zahajeni.startDue() : (location.hash = '#zahajeni')],
    ['end', 'Koncovka dne', E.length ? (ek < 0 ? 'Všechny zvládnuté, zopakuj si libovolnou.' : E[ek].title) : '', 'Hrát', () => V.koncovky.open(ek < 0 ? 0 : ek)],
    ['pz', 'Hádanka', myPz && V.taktika && V.taktika.unsolved() ? 'Pozice z tvé vlastní partie, kde jsi chyboval.' : 'Úloha z Lichessu na téma týdne.', 'Řešit', () => V.taktika.open(myPz && V.taktika.unsolved() ? 'mine' : 'li')],
    ['guess', 'Hádej tah mistra', A.GAMES[gi].meta.short + ' (' + A.GAMES[gi].meta.year + ')', 'Hrát', () => A.openGame(gi, 'guess')],
    ['think', 'Trénink myšlení', 'Kandidátní tahy nebo vizualizace.', 'Cvičit', () => { location.hash = '#mysleni'; }]
  ];
  $d('#dnTasks').innerHTML = tasks.map((t, i) => '<div class="card task' + (done[t[0]] ? ' done' : '') + '"><span class="ck">' + (done[t[0]] ? '✓' : i + 1) + '</span><div><h3>' + esc(t[1]) + '</h3><p>' + esc(t[2]) + '</p></div><button class="btn' + (done[t[0]] ? '' : ' pri') + '" data-t="' + i + '">' + esc(t[3]) + '</button></div>').join('');
  $d('#dnTasks').querySelectorAll('button').forEach(b => b.onclick = () => tasks[+b.dataset.t][4]());
  $d('#dnTasks').insertAdjacentHTML('beforeend', '<div class="card task"><span class="ck" style="border-color:var(--green);color:var(--green)">🏋️</span><div><h3>Hlasová rozcvička s trenérem</h3><p>10 minut: myšlenka ze zahájení, hádanka a koncovka. Trenér tě provede hlasem.</p></div><button class="btn" id="dnWarm">Začít</button></div>');
  const god = V.zahajeni && V.zahajeni.gameOfDay && V.zahajeni.gameOfDay();
  if (god) { $d('#dnTasks').insertAdjacentHTML('beforeend', '<div class="card task"><span class="ck" style="border-color:#b8860b;color:#b8860b">⭐</span><div><h3>Partie dne z tvého repertoáru</h3><p>' + esc(god.title) + ' · ' + esc(god.op) + (god.bn ? ', ' + esc(god.bn) : '') + '. Zahraj si Hádej tah, nebo ji pusť v Kině.</p></div><span class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn" id="dnGodG">🎯 Hádat</button><button class="btn" id="dnGodV">📖 Přehrát</button></span></div>');
    $d('#dnGodG').onclick = () => V.zahajeni.openGame(god.id, 'guess'); $d('#dnGodV').onclick = () => V.zahajeni.openGame(god.id); }
  $d('#dnWarm').onclick = () => { location.hash = '#zahajeni'; setTimeout(() => window.LIVE && window.LIVE.warmup && window.LIVE.warmup(), 900); };
  const st2 = Object.values(A.P.studied).filter(Boolean).length, rl = window.REPERTOIRE.lines.length, rk = window.REPERTOIRE.lines.filter(l => (A.P.rep[l.id] || {}).box >= 3).length, es = E.filter(x => (A.P.end[x.id] || {}).solved).length;
  $d('#dnSchools').innerHTML = [['#domu', 'Staří mistři', '13 slavných partií od Anderssena po Fischera. Prostudováno ' + st2 + '/13.'], ['#zahajeni', 'Škola zahájení', 'Tvůj repertoár s opakováním zpaměti. Zvládnuto ' + rk + '/' + rl + ' větví.'], ['#koncovky', 'Škola koncovek', 'Dohrávání pozic proti enginu. Zvládnuto ' + es + '/' + E.length + '.']]
    .map(x => '<a class="card" href="' + x[0] + '"><h3>' + esc(x[1]) + '</h3><p>' + esc(x[2]) + '</p></a>').join('');
}
function $d(s) { return dn.querySelector(s); }
$d('#dnGoal').onchange = e => { A.P.goal = +e.target.value; A.save(); renderDnes(); };
V.dnes = { render: renderDnes };

/* ---------- Myšlení ---------- */
const my = document.createElement('section'); my.className = 'view'; my.id = 'v-mysleni';
my.innerHTML = '<div class="gv"><div><div class="pl"><span id="myTop"></span><span class="res" id="myInfo"></span></div><div id="myBoard"></div></div>' +
  '<div class="side"><div class="card"><div class="tabs"><button data-t="cand" class="on">Kandidátní tahy</button><button data-t="vis">Vizualizace</button></div><div class="pane" id="myPane"></div></div></div></div>';
main.appendChild(my);
const $m = s => my.querySelector(s);
const M = { tab: 'cand', pos: null, cands: [], src: null, result: null, busy: false, vis: null };
const board = A.Board($m('#myBoard'), { id: A.newBoardId(), onMove: m => myMove(m) });
/* the voice coach can see and use this board too (dictated candidate moves, reasoning, buttons) */
(window.TUTORS = window.TUTORS || []).push({ host: my.querySelector('.side .card'), board: () => board, getCtx: () => {
  if (M.tab === 'cand') return { pos: M.pos || C.start(), title: 'Trénink myšlení: kandidátní tahy', secret: !M.result,
    desc: 'Žák hledá 2–3 kandidátní tahy (zahraje je na šachovnici, zapíšou se jako šipky) a zdůvodnění (textové pole), pak stiskne Vyhodnotit. Kandidáti zatím: ' + (M.cands.map(m => C.san(M.pos, m)).join(', ') || 'žádní') + '. Zdůvodnění: ' + (M.why || '(zatím nic)') + '.' + (M.result ? ' Vyhodnocení: ' + M.result.text : ' Neprozrazuj nejlepší tah, dokud žák nevyhodnotí; ptej se ho na hrozby soupeře a na jeho plán.') };
  const v = M.vis; if (!v) return { pos: C.start(), title: 'Trénink myšlení: vizualizace', desc: '' };
  const g = A.GAMES[v.g]; return { pos: g.main[v.p].pos, title: 'Trénink myšlení: vizualizace', secret: !v.answered, desc: 'Žák si v duchu přehrává tahy ' + v.seq.map(n => A.moveLabel(n)).join(' ') + ' od pozice na šachovnici a má říct, jaký tah v partii následoval. Odpověď se píše do textového pole a potvrzuje tlačítkem Odpovědět.' + (v.msg ? ' Aplikace: ' + v.msg : '') };
} });
my.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { M.tab = b.dataset.t; my.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); M.tab === 'cand' ? newCand(false) : newVis(); });

function pool() {
  const out = K.puzzles.map(p => ({ pos: A.GAMES[p.g].main[p.ply].pos, label: A.GAMES[p.g].meta.short + ' ' + A.GAMES[p.g].meta.year, ctx: A.GAMES[p.g].tags.White + ' – ' + A.GAMES[p.g].tags.Black }));
  const pr = A.P.profile; if (pr && pr.puzzles) pr.puzzles.slice(0, 30).forEach(p => out.push({ pos: C.fromFen(p.fen), label: 'tvoje partie ' + (p.date || ''), ctx: 'vlastní partie hráče, zahájení ' + p.opening }));
  return out;
}
function newCand(keep) {
  if (!keep || !M.src) { const pl = pool(); M.src = pl[Math.floor(Math.random() * pl.length)]; }
  M.pos = M.src.pos; M.cands = []; M.result = null; renderCand();
}
function myMove(m) {
  if (M.tab === 'cand') {
    if (M.result || M.busy) return;
    if (M.cands.length >= 3 || M.cands.some(c => C.toUci(c) === C.toUci(m))) return renderCand();
    M.cands.push(m); renderCand();
  } else visMove(m);
}
function renderCand() {
  board.set({ pos: M.pos, orient: M.pos.turn, last: null, shapes: M.cands.map((m, i) => ({ type: 'arrow', from: m.from, to: m.to, color: ['b', 'y', 'r'][i] })).concat(M.result && M.result.best ? [{ type: 'arrow', from: M.result.best.from, to: M.result.best.to, color: 'g' }] : []), interactive: !M.result });
  $m('#myTop').textContent = (M.pos.turn === 'w' ? '○ Bílý' : '● Černý') + ' na tahu';
  $m('#myInfo').textContent = M.src.label;
  const res = M.result;
  $m('#myPane').innerHTML = '<p class="small">Jako v partii: než táhneš, najdi 2–3 kandidátní tahy. Zahraj je na šachovnici (každý se zapíše jako šipka) a napiš, proč je zvažuješ: co hrozí, jaký je plán. Lektor pak hodnotí hlavně tvůj způsob uvažování.</p>' +
    '<div class="row" style="margin:8px 0">' + (M.cands.length ? M.cands.map((m, i) => '<span class="tag" style="font-size:15px;padding:4px 10px">' + ['modrá', 'žlutá', 'červená'][i] + ': ' + esc(fig(C.san(M.pos, m))) + (res && res.evals ? ' (' + res.evals[i] + ')' : '') + (res ? '' : ' <button data-x="' + i + '" style="border:0;background:none;color:var(--red);min-height:auto" aria-label="Odebrat">×</button>') + '</span>').join('') : '<span class="muted small">Zatím žádný kandidát.</span>') + '</div>' +
    '<textarea id="myWhy" rows="4" placeholder="Proč tyto tahy? Co chce soupeř? Co hrozí?" style="width:100%;font:inherit;font-size:16px;padding:8px;background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:4px"' + (res ? ' disabled' : '') + '>' + esc(M.why || '') + '</textarea>' +
    '<div class="row" style="margin-top:8px">' + (res ? '<button class="btn pri" id="myNew">Další pozice</button>' : '<button class="btn pri" id="myEval"' + (M.cands.length < 2 || M.busy ? ' disabled' : '') + '>' + (M.busy ? 'Vyhodnocuji…' : 'Vyhodnotit') + '</button><button class="btn" id="mySkip">Jiná pozice</button>') + '</div>' +
    (res ? '<p class="note" style="white-space:pre-wrap;font-weight:400;margin-top:12px">' + esc(res.text) + '</p>' : '');
  $m('#myPane').querySelectorAll('[data-x]').forEach(b => b.onclick = () => { M.cands.splice(+b.dataset.x, 1); renderCand(); });
  const w = $m('#myWhy'); if (w) w.oninput = () => { M.why = w.value; };
  if ($m('#myNew')) $m('#myNew').onclick = () => { M.why = ''; newCand(false); };
  if ($m('#mySkip')) $m('#mySkip').onclick = () => newCand(false);
  if ($m('#myEval')) $m('#myEval').onclick = evalCand;
}
async function evalCand() {
  M.busy = true; renderCand();
  const sgn = M.pos.turn === 'w' ? 1 : -1; let evals = null, best = null, bestSan = '', bestEval = null;
  await window.Engine.boot();
  if (window.Engine.status.kind === 'stockfish') {
    const r = await window.Engine.analyse(M.pos, { depth: 14 });
    if (r.lines[0]) { best = C.fromUci(M.pos, r.lines[0].pv[0]); bestSan = C.san(M.pos, best); bestEval = r.lines[0].score; }
    evals = [];
    for (const m of M.cands) { const e = await window.Engine.evalWhite(C.apply(M.pos, m), 12); evals.push(((e * sgn) / 100).toFixed(1)); }
  }
  const sample = await window.claude?.use?.('sample');
  let text = '';
  const cands = M.cands.map(m => C.san(M.pos, m));
  if (sample) {
    try {
      const r = await sample('Jsi šachový trenér, piš česky, žák má blitz Elo kolem 2000. Hodnoť hlavně postup myšlení, ne jen správnost tahu.\nPozice (FEN): ' + C.fen(M.pos) + '\nNa tahu: ' + (M.pos.turn === 'w' ? 'bílý' : 'černý') + '. Zdroj: ' + M.src.ctx + '.\nKandidáti žáka: ' + cands.join(', ') + (evals ? '\nHodnocení Stockfishe po kandidátech (z pohledu žáka, v pěšcích): ' + evals.join(', ') + '. Nejlepší tah podle Stockfishe: ' + bestSan + ' (' + (bestEval / 100).toFixed(1) + ').' : '\nStockfish není k dispozici, opatrně s hodnocením.') + '\nZdůvodnění žáka: ' + (M.why || '(nenapsal)') +
        '\n\nNapiš: 1) co bylo na jeho úvaze dobré, 2) co přehlédl (hrozby, kandidáty, které nezvážil), 3) jednu konkrétní otázku, kterou si má příště v podobné pozici položit. Nejvýš 150 slov, bez nadpisů. Netvrď varianty, které nejsou podložené.', { modelTier: 'default' });
      text = (r.text || '').replace(/\*\*/g, '');
    } catch (e) { text = ''; }
  }
  if (!text) text = evals ? 'Nejlepší tah podle Stockfishe: ' + bestSan + '. Tvoji kandidáti: ' + cands.map((c, i) => c + ' (' + evals[i] + ')').join(', ') + '.' : 'Lektor ani Stockfish teď nejsou dostupné.';
  M.result = { text, evals, best }; M.busy = false;
  if (window.LIVE && window.LIVE.ready()) window.LIVE.event('Žák vyhodnotil kandidátní tahy: ' + cands.map((c, i) => c + (evals ? ' (' + evals[i] + ')' : '')).join(', ') + '. Jeho zdůvodnění: ' + (M.why || 'žádné') + '. ' + (bestSan ? 'Stockfish: nejlepší ' + bestSan + '.' : '') + ' Probeř s ním hlavně jeho způsob uvažování: co bylo dobré, co přehlédl (hrozby soupeře, kandidáty, které nezvážil) a jednu otázku na příště. Ukazuj na šachovnici.', true);
  A.P.think = (A.P.think || 0) + 1; A.markDaily('think'); A.save();
  renderCand();
}

/* visualisation */
const JMAP = { J: 'N', S: 'B', V: 'R', D: 'Q', K: 'K' };
function newVis() {
  const lvl = (A.P.vis && A.P.vis.level) || 2;
  const gi = Math.floor(Math.random() * A.GAMES.length), g = A.GAMES[gi], ml = g.main;
  const lo = g.meta.opening.end, hi = ml.length - lvl - 2;
  if (hi <= lo) return newVis();
  const p = lo + Math.floor(Math.random() * (hi - lo));
  M.vis = { g: gi, p, lvl, seq: ml.slice(p + 1, p + 1 + lvl), target: ml[p + 1 + lvl], answered: false, msg: '', cls: '', reveal: false };
  renderVis();
}
function renderVis() {
  const v = M.vis, g = A.GAMES[v.g], startNode = g.main[v.p];
  const shown = v.reveal ? g.main[v.p + v.lvl] : startNode;
  board.set({ pos: shown.pos, orient: shown.pos.turn === 'w' ? 'w' : 'b', last: v.reveal ? shown.move : startNode.move, shapes: [], interactive: false });
  $m('#myTop').textContent = v.reveal ? 'Skutečná pozice' : 'Výchozí pozice';
  $m('#myInfo').textContent = g.meta.short + ' ' + g.meta.year;
  const lbl = A.moveLabel;
  $m('#myPane').innerHTML = '<p class="small">Úroveň ' + v.lvl + ': zapamatuj si pozici a v duchu zahraj tyto tahy. Pak napiš, jaký tah následoval v partii. Stačí i legální tah; pokud v pozici nejde, víš, že se ti obraz rozpadl. Figury můžeš psát anglicky (N, B, R, Q, K) i česky (J, S, V, D, K).</p>' +
    '<p class="note" style="font-size:18px;font-weight:700">' + esc(v.seq.map(n => fig(lbl(n))).join('  ')) + '  …?</p>' +
    '<div class="in" style="display:flex;gap:6px"><input id="visIn" type="text" placeholder="např. Nf3 nebo Jf3" style="flex:1;min-height:44px;font-size:16px;padding:8px;background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:4px"' + (v.answered ? ' disabled' : '') + '><button class="btn pri" id="visGo"' + (v.answered ? ' disabled' : '') + '>Odpovědět</button></div>' +
    (v.msg ? '<p class="note ' + v.cls + '" style="font-weight:400;margin-top:10px">' + esc(v.msg) + '</p>' : '') +
    '<div class="row" style="margin-top:8px">' + (v.answered ? '<button class="btn pri" id="visNext">Další</button>' : '<button class="btn" id="visPeek">Vzdát a ukázat</button>') + '</div>';
  const go = () => visAnswer($m('#visIn').value);
  if ($m('#visGo')) { $m('#visGo').onclick = go; $m('#visIn').onkeydown = e => { if (e.key === 'Enter') go(); }; }
  if ($m('#visNext')) $m('#visNext').onclick = newVis;
  if ($m('#visPeek')) $m('#visPeek').onclick = () => { v.answered = true; v.reveal = true; v.cls = ''; v.msg = 'V partii následovalo ' + A.moveLabel(v.target) + '.'; renderVis(); };
}
function visAnswer(raw) {
  const v = M.vis, pos = A.GAMES[v.g].main[v.p + v.lvl].pos;
  const t = raw.trim().replace(/^([JSVDK])/, (_, c) => JMAP[c]).replace(/[+#!?]/g, '');
  if (!t) return;
  const m = C.parseSan(pos, t);
  v.answered = true; v.reveal = true;
  const vs = A.P.vis = A.P.vis || {}; vs.level = vs.level || 2;
  if (m && m.from === v.target.move.from && m.to === v.target.move.to) { v.cls = 'fb-ok'; v.msg = 'Přesně! Mistr zahrál ' + A.moveLabel(v.target) + '.'; vs.ok = (vs.ok || 0) + 1; }
  else if (m) { v.cls = 'fb-ok'; v.msg = 'Tah je v pozici legální, vizualizace sedí. Mistr ale zahrál ' + A.moveLabel(v.target) + '.'; vs.ok = (vs.ok || 0) + 1; }
  else { v.cls = 'fb-no'; v.msg = 'Tento tah v pozici nejde, obraz se ti rozpadl. Mistr zahrál ' + A.moveLabel(v.target) + '. Podívej se na skutečnou pozici.'; vs.ok = 0; if (vs.level > 2) vs.level -= 2; }
  if (vs.ok >= 3 && vs.level < 8) { vs.level += 2; vs.ok = 0; A.toast('Vizualizace: postup na úroveň ' + vs.level); }
  A.markDaily('think'); A.save(); renderVis();
}
function visMove() {}
V.mysleni = { render: () => { window.Engine.boot(); if (M.tab === 'cand') { if (!M.pos) newCand(false); else renderCand(); } else { if (!M.vis) newVis(); else renderVis(); } } };
}
