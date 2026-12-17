/* Taktika: vlastní záložka. Úlohy z mých partií (z Profilu) a úlohy z Lichessu podle tématu týdne. */
{
const A = window.APP, C = A.C, esc = A.esc;
const THEMES = [
  ['mix', 'Mix všech témat'], ['fork', 'Vidlička'], ['pin', 'Vazba'], ['skewer', 'Rentgen'], ['discoveredAttack', 'Odtažný útok'],
  ['hangingPiece', 'Visící figura'], ['intermezzo', 'Mezitah'], ['defensiveMove', 'Obranný tah'], ['quietMove', 'Tichý tah'],
  ['exposedKing', 'Odkrytý král'], ['kingsideAttack', 'Útok na krále'], ['sacrifice', 'Oběť'], ['deflection', 'Odlákání'], ['attraction', 'Vlákání'],
  ['advantage', 'Proměna výhody'], ['crushing', 'Drtivý úder'], ['mateIn2', 'Mat ve 2'], ['mateIn3', 'Mat ve 3'], ['long', 'Dlouhá kombinace (3 tahy)'], ['veryLong', 'Velmi dlouhá kombinace'],
  ['endgame', 'Koncovka'], ['rookEndgame', 'Věžová koncovka'], ['pawnEndgame', 'Pěšcová koncovka'], ['middlegame', 'Střední hra']
];
const TNAME = Object.fromEntries(THEMES);
const DIFF = [['easier', 'Lehčí'], ['normal', 'Normální'], ['harder', 'Těžší'], ['hardest', 'Nejtěžší']];
const tok = () => { try { return localStorage.getItem('lichess-token') || ''; } catch (e) { return ''; } };
const TP = () => { const t = A.P.tact = A.P.tact || {}; t.solved = t.solved || {}; t.seen = t.seen || {}; t.day = t.day || {}; t.stats = t.stats || { n: 0, ok: 0 }; return t; };

const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-taktika';
sec.innerHTML = '<div class="gv"><div><div class="pl"><span id="tkTurn"></span><span class="res" id="tkMeta"></span></div><div id="tkBoard"></div></div>' +
  '<div class="side"><div class="card"><div class="tabs"><button data-m="mine">Z mých partií</button><button data-m="li">Úlohy z Lichessu</button></div><div class="pane" id="tkPane"></div></div></div></div>';
document.querySelector('main').appendChild(sec);
const $ = s => sec.querySelector(s);
const S = { mode: null, pos: null, start: null, k: -1, done: false, msg: '', cls: '', best: null, busy: false, li: null, sol: 0, fail: false, last: null, shapes: [] };
const board = A.Board($('#tkBoard'), { id: A.newBoardId(), onMove: m => onMove(m) });
const say = (t, react) => { if (window.LIVE && window.LIVE.ready()) window.LIVE.event(t, react); };
(window.TUTORS = window.TUTORS || []).push({ host: sec.querySelector('.side .card'), board: () => board, getCtx: () => ({ pos: S.pos || C.start(), title: 'Taktická úloha' + (S.mode === 'li' ? ' z Lichessu' : ' z vlastní partie žáka'), secret: !S.done && !S.ref,
  desc: (S.msg || '') + (S.done ? '' : ' Žák hledá nejlepší tah. Neprozrazuj řešení, pomáhej jen otázkami (co hrozí, jaké jsou šachy a braní), dokud o řešení výslovně nepožádá.') }) });
sec.querySelectorAll('.tabs button').forEach(b => b.onclick = () => setMode(b.dataset.m));

function countToday() {
  const t = TP(), d = A.todayKey(); t.day[d] = (t.day[d] || 0) + 1;
  if (t.day[d] >= 5) A.markDaily('pz');
  A.save();
}
const today = () => TP().day[A.todayKey()] || 0;
/* the plan's current week decides the default Lichess theme */
function planAngle() { const p = A.P.plan, W = window.PLANUI && window.PLANUI.weeks; if (!p || !p.start || !W || !W[p.week || 0]) return null; return W[p.week || 0].angle || null; }

/* ---------- my own mistakes ---------- */
const mine = () => (A.P.profile && A.P.profile.puzzles) || [];
const unsolved = () => mine().map((p, i) => i).filter(i => !TP().solved[mine()[i].fen]);
async function loadMine(k) {
  const L = mine(); if (!L.length) { S.pos = null; return render(); }
  if (k == null) { const u = unsolved(); if (!u.length) { S.allDone = true; S.pos = null; return render(); } k = u[0]; }
  S.allDone = false; S.ref = null; S.k = (k + L.length) % L.length; const p = L[S.k];
  S.pos = S.start = C.fromFen(p.fen.split(' ').length === 4 ? p.fen + ' 0 1' : p.fen); S.done = false; S.best = null; S.cls = ''; S.last = null; S.shapes = []; S.tries = 0;
  S.msg = 'Pozice z tvé partie (' + (p.date || '?') + ', ' + (p.opening || '').split(':')[0] + '). Zahrál jsi ' + p.played + ' a hodnocení kleslo z ' + (p.before / 100).toFixed(1) + ' na ' + (p.after / 100).toFixed(1) + '. Najdi lepší tah.';
  render();
  window.Engine.boot();
  const r = await window.Engine.analyse(S.pos, { depth: 15 });
  if (S.mode === 'mine' && S.k === k && window.Engine.status.kind === 'stockfish' && r.lines.length) { S.best = { uci: r.lines[0].pv[0], score: r.lines[0].score, pv: r.lines[0].pv }; render(); }
}
async function mineMove(m) {
  const p = mine()[S.k], san = C.san(S.pos, m);
  if (san.replace(/[+#]/g, '') === p.played.replace(/[+#]/g, '')) { S.tries++; return refute(S.pos, m, null, 'Tohle je tah z tvé partie, který byl chybou.'); }
  if (!S.best) { S.cls = ''; S.msg = 'Stockfish ještě počítá nebo se nenačetl, tah zatím nejde ověřit. Zkus to za chvilku.'; return render(); }
  S.busy = true; S.msg = 'Ověřuji…'; render();
  const r = await window.Engine.analyse(C.apply(S.pos, m), { depth: 13 });
  S.busy = false;
  const v = r.terminal === 'mate' ? 100000 : r.terminal === 'stalemate' ? 0 : -(r.lines[0] ? r.lines[0].score : 0);
  const bestSan = C.san(S.pos, C.fromUci(S.pos, S.best.uci));
  if (C.toUci(m) === S.best.uci || S.best.score - v <= 50) {
    S.done = true; S.cls = 'fb-ok'; S.last = m; S.pos = C.apply(S.pos, m);
    S.msg = 'Správně! ' + (C.toUci(m) === S.best.uci ? '' : 'Stockfish preferuje ' + bestSan + ', ale tvůj tah je skoro stejně dobrý.');
    TP().solved[p.fen] = A.todayKey(); TP().stats.n++; if (!S.tries) TP().stats.ok++; countToday();
  } else { S.tries++; return refute(S.pos, m, r, 'Tah ' + san + ' je slabší o ' + ((S.best.score - v) / 100).toFixed(1) + ' pěšce.'); }
  render();
}

/* ---------- Lichess puzzles ---------- */
async function fetchLi() {
  const t = TP(), angle = t.angle || planAngle() || 'mix', diff = t.diff || (tok() ? 'normal' : 'harder');
  S.li = null; S.pos = null; S.loading = true; S.msg = ''; render();
  const url = 'https://lichess.org/api/puzzle/next?angle=' + encodeURIComponent(angle) + '&difficulty=' + diff;
  let data = null, err = '';
  for (let attempt = 0; attempt < 4 && !data; attempt++) {
    try {
      const k = tok(); let r = await fetch(url, { headers: k && !S.noAuth ? { Authorization: 'Bearer ' + k, Accept: 'application/json' } : { Accept: 'application/json' } });
      if ((r.status === 401 || r.status === 403) && k && !S.noAuth) { S.noAuth = true; S.tokNote = true; r = await fetch(url, { headers: { Accept: 'application/json' } }); }
      if (r.status === 429) { err = 'Lichess teď hlásí příliš mnoho požadavků. Zkus to za minutu.'; break; }
      if (!r.ok) { err = 'Lichess odpověděl chybou ' + r.status + '.'; continue; }
      const j = await r.json(); if (!j || !j.puzzle) { err = 'Lichess nevrátil úlohu.'; continue; }
      if (t.seen[j.puzzle.id] && attempt < 3) continue;
      data = j;
    } catch (e) { err = 'Lichess není dostupný (jsi online?).'; break; }
  }
  S.loading = false;
  if (!data) { S.cls = 'fb-no'; S.msg = err || 'Nepodařilo se načíst úlohu.'; return render(); }
  let pos;
  try { pos = data.puzzle.fen ? C.fromFen(data.puzzle.fen.split(' ').length === 4 ? data.puzzle.fen + ' 0 1' : data.puzzle.fen) : null; } catch (e) { pos = null; }
  if (!pos) { pos = C.start(); for (const s of (data.game.pgn || '').split(' ').filter(Boolean)) { const m = C.parseSan(pos, s); if (!m) break; pos = C.apply(pos, m); } }
  let last = null;
  if (data.puzzle.lastMove) { /* show the opponent's last move as an arrow-less highlight */ last = { from: C.sqIdx(data.puzzle.lastMove.slice(0, 2)), to: C.sqIdx(data.puzzle.lastMove.slice(2, 4)) }; }
  S.ref = null; S.li = { id: data.puzzle.id, rating: data.puzzle.rating, themes: data.puzzle.themes || [], sol: data.puzzle.solution || [], angle, game: data.game };
  S.pos = S.start = pos; S.sol = 0; S.fail = false; S.done = false; S.cls = ''; S.last = last; S.shapes = []; S.side = pos.turn;
  S.msg = (pos.turn === 'w' ? 'Bílý' : 'Černý') + ' na tahu. Najdi nejlepší pokračování' + (S.li.sol.length > 1 ? ' (' + Math.ceil(S.li.sol.length / 2) + ' tahy)' : '') + '.';
  t.seen[S.li.id] = 1; A.save(); render();
}
function isMateMove(pos, m) { const q = C.apply(pos, m); return !C.legal(q).length && C.inCheck(q, q.turn); }
async function liMove(m) {
  const L = S.li, want = L.sol[S.sol];
  if (C.toUci(m) === want || isMateMove(S.pos, m)) {
    S.pos = C.apply(S.pos, m); S.last = m; S.sol++; S.shapes = [];
    if (S.sol >= L.sol.length || !C.legal(S.pos).length) return liFinish();
    S.cls = 'fb-ok'; S.msg = 'Ano! Pokračuj…'; S.busy = true; render();
    await A.sleep(300);
    const rep = C.fromUci(S.pos, L.sol[S.sol]); S.busy = false;
    if (!rep) return liFinish();
    const rs = C.san(S.pos, rep); S.pos = C.apply(S.pos, rep); S.last = rep; S.sol++;
    if (S.sol >= L.sol.length) return liFinish();
    S.cls = ''; S.msg = 'Soupeř odpověděl ' + rs + '. Najdi další tah.'; return render();
  }
  /* not the puzzle's move: check with Stockfish whether it is just as good, otherwise show the refutation */
  const before = S.pos, san = C.san(before, m);
  if (window.Engine.status.kind === 'stockfish') {
    S.busy = true; S.cls = ''; S.msg = 'Ověřuji tah ' + san + '…'; render();
    const r0 = await window.Engine.analyse(before, { depth: 14 }), r1 = await window.Engine.analyse(C.apply(before, m), { depth: 14 });
    S.busy = false;
    const best = r0.lines[0] ? r0.lines[0].score : 0, mine = r1.terminal === 'mate' ? 100000 : r1.terminal === 'stalemate' ? 0 : -(r1.lines[0] ? r1.lines[0].score : 0);
    if (best - mine <= 60 && mine >= 200) { S.cls = ''; S.msg = san + ' je taky silný tah! Úloha ale má jedno konkrétní řešení, zkus najít ještě silnější nebo přímočařejší.'; return render(); }
    markFail(); return refute(before, m, r1, san + ' není řešení. Úloha se už počítá jako nevyřešená.');
  }
  board.shake(); markFail();
  S.cls = 'fb-no'; S.msg = san + ' není řešení. Bez Stockfishe ti nemůžu ukázat proč. Zkus to znovu, nebo si ukaž řešení.'; render();
}
/* what does the piece that just moved attack? (opponent to move again in a flipped copy of the position) */
function threat(pos, sq) {
  try {
    const f = C.fen(pos).split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
    const q = C.fromFen(f.slice(0, 4).join(' ') + ' 0 1'), V = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 100 };
    const hit = C.legal(q).filter(x => x.from === sq && q.b[x.to]).map(x => q.b[x.to]).sort((a, b) => V[b[1]] - V[a[1]]);
    if (hit.length > 1) return 'a napadá ' + hit.slice(0, 2).map(x => NAMEP[x[1]]).join(' i ') + ' najednou';
    if (hit.length) return 'a napadá ' + NAMEP[hit[0][1]];
  } catch (e) {}
  return 'tichým tahem, který chystá hrozbu';
}
/* wrong move: play it on the board and show how the opponent refutes it */
const NAMEP = { P: 'pěšce', N: 'jezdce', B: 'střelce', R: 'věž', Q: 'dámu', K: 'krále' };
async function refute(before, m, r, head) {
  const after = C.apply(before, m), san = C.san(before, m);
  S.busy = true; S.pos = after; S.last = m; S.shapes = []; S.cls = 'fb-no'; S.msg = head + ' Hledám, jak ho soupeř vyvrátí…'; render();
  if (!r || !r.lines || !r.lines[0]) { try { r = await window.Engine.analyse(after, { depth: 14 }); } catch (e) { r = null; } }
  S.busy = false;
  if (!r || !r.lines || !r.lines[0] || !r.lines[0].pv || !r.lines[0].pv.length) { S.ref = { before, after, m, san, sans: [], moves: [], i: 0 }; S.msg = head + ' Vyvrácení teď nejde spočítat (Stockfish se nenačetl).'; return render(); }
  const moves = [], sans = []; let q = after;
  for (const u of r.lines[0].pv.slice(0, 7)) { const mm = C.fromUci(q, u); if (!mm) break; moves.push({ m: mm, before: q }); sans.push(C.san(q, mm)); q = C.apply(q, mm); }
  const rep = moves[0], rp = rep ? after.b[rep.m.from] : null, cap = rep ? after.b[rep.m.to] : null;
  const repAfter = rep ? C.apply(after, rep.m) : null;
  const why = !rep ? '' : !C.legal(repAfter).length && C.inCheck(repAfter, repAfter.turn) ? 'a dává mat' : C.inCheck(repAfter, repAfter.turn) ? 'se šachem' : cap ? 'a bere ' + (NAMEP[cap[1]] || 'figuru') : threat(repAfter, rep.m.to);
  const sc = -r.lines[0].score, ev = Math.abs(sc) >= 90000 ? (sc > 0 ? 'mat pro tebe' : 'soupeř dá mat') : (sc > 0 ? '+' : '') + (sc / 100).toFixed(1);
  S.ref = { before, after, m, san, sans, moves, i: 0 };
  S.shapes = rep ? [{ type: 'arrow', from: rep.m.from, to: rep.m.to, color: 'r' }] : [];
  S.msg = head + ' Soupeř odpoví ' + sans[0] + ' ' + why + '. Hodnocení po tvém tahu: ' + ev + '. Pokračování: ' + sans.join(' ') + '.';
  render();
  say('Žák v taktické úloze zahrál chybný tah ' + san + '. Stockfish ho vyvrací: ' + sans.join(' ') + ' (hodnocení pro žáka ' + ev + '). Krátce mu vysvětli, proč tah nefunguje, a ukaž vyvrácení na šachovnici (show_on_board). Správné řešení neprozrazuj.', true);
}
function refStep() {
  const R = S.ref; if (!R || R.i >= R.moves.length) return;
  const x = R.moves[R.i]; S.pos = C.apply(x.before, x.m); S.last = x.m; R.i++;
  const nx = R.moves[R.i]; S.shapes = nx ? [{ type: 'arrow', from: nx.m.from, to: nx.m.to, color: R.i % 2 ? 'b' : 'r' }] : [];
  render();
}
function refBack() { const R = S.ref; if (!R) return; S.pos = R.before; S.last = null; S.shapes = []; S.ref = null; S.cls = ''; S.msg = 'Zkus jiný tah.'; render(); }
function markFail() { if (S.fail) return; S.fail = true; TP().stats.n++; countToday(); submit(false); }
function liFinish() {
  S.done = true; const t = TP();
  if (!S.fail) { t.stats.n++; t.stats.ok++; countToday(); submit(true); }
  say(S.fail ? 'Žák úlohu dořešil.' : 'Žák úlohu vyřešil na první pokus.', false);
  S.cls = S.fail ? '' : 'fb-ok'; S.msg = (S.fail ? 'Dořešeno.' : 'Vyřešeno! 🎯') + ' Témata: ' + S.li.themes.map(x => TNAME[x] || x).join(', ') + '. Rating úlohy ' + S.li.rating + '.';
  A.save(); render();
}
/* optional: count the result in the user's Lichess puzzle rating (needs a token with puzzle:write) */
async function submit(win) {
  const k = tok(); if (!k || !TP().rated || !S.li) return;
  try { await fetch('https://lichess.org/api/puzzle/batch/' + encodeURIComponent(S.li.angle), { method: 'POST', headers: { Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }, body: JSON.stringify({ solutions: [{ id: S.li.id, win, rated: true }] }) }); } catch (e) {}
}
function showLi() {
  if (!S.li) return; if (S.ref) refBack(); markFail();
  let p = S.pos; const sh = [];
  for (let i = S.sol; i < S.li.sol.length; i++) { const m = C.fromUci(p, S.li.sol[i]); if (!m) break; if (i === S.sol) sh.push({ type: 'arrow', from: m.from, to: m.to, color: 'g' }); p = C.apply(p, m); }
  let q = S.pos; const sans = []; for (let i = S.sol; i < S.li.sol.length; i++) { const m = C.fromUci(q, S.li.sol[i]); if (!m) break; sans.push(C.san(q, m)); q = C.apply(q, m); }
  S.shapes = sh; S.cls = ''; S.msg = 'Řešení: ' + sans.join(' ') + '. Zkus ho zahrát na šachovnici.'; render();
}

/* ---------- common ---------- */
function onMove(m) {
  if (S.busy || S.done || !S.pos || S.ref) return;
  if (S.mode === 'mine') mineMove(m); else if (S.li) liMove(m);
}
function setMode(m) {
  S.mode = m; sec.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  S.pos = null; S.li = null; S.ref = null; S.msg = ''; S.cls = '';
  if (m === 'mine') loadMine(); else fetchLi();
}
function refHtml() {
  const R = S.ref; if (!R) return '';
  return '<div class="row" style="margin:6px 0"><button class="btn pri" id="tkRetry">↶ Zkusit znovu</button>' + (R.i < R.moves.length ? '<button class="btn" id="tkStep">▶ Přehrát vyvrácení (' + (R.i + 1) + '/' + R.moves.length + ')</button>' : '') + '</div>';
}
function refWire() { const a = $('#tkRetry'); if (a) a.onclick = refBack; const b = $('#tkStep'); if (b) b.onclick = refStep; }
function render() {
  const t = TP(), stats = t.stats.n ? Math.round(t.stats.ok / t.stats.n * 100) + ' % úspěšnost (' + t.stats.n + ')' : '';
  board.set({ pos: S.pos || C.start(), orient: S.pos ? (S.mode === 'li' ? S.side : S.start.turn) : 'w', last: S.last, shapes: S.shapes.concat(S.done && S.mode === 'mine' && S.best ? [{ type: 'arrow', from: C.sqIdx(S.best.uci.slice(0, 2)), to: C.sqIdx(S.best.uci.slice(2, 4)), color: 'g' }] : []), interactive: !!S.pos && !S.done && !S.busy && !S.ref });
  $('#tkTurn').textContent = S.pos ? (S.pos.turn === 'w' ? '○ Bílý' : '● Černý') + ' na tahu' : '';
  $('#tkMeta').textContent = 'Dnes ' + today() + (today() >= 5 ? ' ✓' : '/5');
  const daily = '<p class="small muted">' + (stats ? 'Celkem ' + stats + '. ' : '') + 'Denní dávka v plánu: 5 úloh (asi 15 minut).</p>';
  if (S.mode === 'mine') {
    const L = mine(), u = unsolved().length;
    if (!L.length) { $('#tkPane').innerHTML = '<h3>Úlohy z mých partií</h3><p>Zatím nemám tvé partie. V <a href="#profil">Profilu</a> zadej jméno z Lichessu a stáhni je: z každé hrubé chyby vznikne úloha.</p><button class="btn pri" id="tkGoLi">Mezitím úlohy z Lichessu</button>' + daily; $('#tkGoLi').onclick = () => setMode('li'); return; }
    if (S.allDone) { $('#tkPane').innerHTML = '<h3>Všechny tvoje úlohy jsou vyřešené 🎉</h3><p>Vyřešil jsi všech ' + L.length + ' pozic ze svých partií. Nové přibudou, až sehraješ další partie a synchronizace je stáhne. Do té doby pokračuj úlohami z Lichessu' + (planAngle() ? ' na téma týdne (' + esc(TNAME[planAngle()] || planAngle()) + ')' : '') + '.</p><div class="row"><button class="btn pri" id="tkGoLi">Úlohy z Lichessu</button><button class="btn" id="tkAgain">Projít moje znovu</button></div>' + daily;
      $('#tkGoLi').onclick = () => setMode('li'); $('#tkAgain').onclick = () => { TP().solved = {}; A.save(); loadMine(); }; return; }
    const p = L[S.k];
    $('#tkPane').innerHTML = '<h3>Úlohy z mých partií</h3><p class="small muted">Nevyřešeno ' + u + ' z ' + L.length + '</p><p class="note ' + S.cls + '" style="font-weight:400">' + esc(S.msg) + '</p>' +
      refHtml() + '<p class="small muted">' + (window.Engine.status.kind === 'stockfish' ? (S.best ? 'Stockfish připraven.' : 'Stockfish počítá…') : 'Stockfish se nenačetl, tahy nejde ověřit.') + '</p>' +
      '<div class="row"><button class="btn" id="tkShow"' + (S.best && !S.done ? '' : ' disabled') + '>Ukaž řešení</button><button class="btn pri" id="tkNext">Další ▶</button></div>' + daily;
    $('#tkShow').onclick = () => { if (!S.best) return; if (S.ref) refBack(); S.done = true; S.cls = ''; const sans = []; let q = S.pos; for (const x of S.best.pv.slice(0, 5)) { const mm = C.fromUci(q, x); if (!mm) break; sans.push(C.san(q, mm)); q = C.apply(q, mm); } S.msg = 'Stockfish: ' + sans.join(' '); TP().stats.n++; countToday(); render(); };
    refWire();
    $('#tkNext').onclick = () => { const u2 = unsolved().filter(i => i !== S.k); if (!u2.length) { S.allDone = !unsolved().length; if (S.allDone) { S.pos = null; return render(); } } loadMine(u2.find(i => i > S.k) != null ? u2.find(i => i > S.k) : u2[0]); };
    return;
  }
  const angle = t.angle || planAngle() || 'mix', pa = planAngle();
  $('#tkPane').innerHTML = '<h3>Úlohy z Lichessu</h3>' +
    '<div class="row" style="gap:6px;flex-wrap:wrap"><label class="small">Téma <select id="tkAngle">' + (pa ? '<option value="">Podle plánu: ' + esc(TNAME[pa] || pa) + '</option>' : '') + THEMES.map(([k, n]) => '<option value="' + k + '"' + (t.angle === k ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>' +
    '<label class="small">Obtížnost <select id="tkDiff">' + DIFF.map(([k, n]) => '<option value="' + k + '"' + ((t.diff || (tok() ? 'normal' : 'harder')) === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label></div>' +
    (S.loading ? '<p class="note" style="font-weight:400">Načítám úlohu z Lichessu…</p>' : '<p class="note ' + S.cls + '" style="font-weight:400">' + esc(S.msg) + '</p>') + refHtml() +
    '<div class="row"><button class="btn" id="tkShow"' + (S.li && !S.done ? '' : ' disabled') + '>Ukaž řešení</button><button class="btn pri" id="tkNext">Další úloha ▶</button></div>' +
    (S.li ? '<p class="small muted">Úloha ' + esc(S.li.id) + ' · rating ' + S.li.rating + (S.done ? ' · ' + S.li.themes.slice(0, 4).map(x => esc(TNAME[x] || x)).join(', ') : '') + '</p>' : '') +
    daily +
    '<details class="small" style="margin-top:8px"><summary>Lichess účet</summary>' +
      (tok() && !S.tokNote ? '<p>Používám tvůj klíč: dostáváš jen úlohy, které jsi na Lichessu ještě neviděl, a obtížnost se řídí tvým puzzle ratingem.</p>' :
       '<p>' + (S.tokNote ? 'Tvůj uložený klíč nemá oprávnění na úlohy, takže je beru anonymně (obtížnost kolem ratingu 1500 → proto „Těžší“). ' : 'Bez klíče beru úlohy anonymně (obtížnost kolem ratingu 1500, proto výchozí „Těžší“). ') +
       'S klíčem dostaneš jen nové úlohy a obtížnost podle svého ratingu: <a href="https://lichess.org/account/oauth/token/create?scopes[]=puzzle:read&scopes[]=puzzle:write&description=Sachovy+trener" target="_blank" rel="noopener">vytvoř klíč na Lichessu</a> (oprávnění na úlohy jsou už zaškrtnutá) a vlož ho sem. Nahradí původní klíč, funguje i pro partie mistrů.</p>' +
       '<div style="display:flex;gap:6px"><input type="password" id="tkTok" placeholder="lip_…" aria-label="Lichess API klíč" style="flex:1;min-height:40px;font:inherit;padding:6px 10px;border:1px solid var(--line);border-radius:4px;background:var(--panel2);color:var(--ink)"><button class="btn" id="tkTokS">Uložit</button></div>') +
      '<label style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="tkRated"' + (t.rated ? ' checked' : '') + (tok() ? '' : ' disabled') + '> Započítávat výsledky do mého puzzle ratingu na Lichessu</label></details>';
  $('#tkAngle').onchange = e => { t.angle = e.target.value || null; A.save(); fetchLi(); };
  $('#tkDiff').onchange = e => { t.diff = e.target.value; A.save(); fetchLi(); };
  refWire();
  $('#tkShow').onclick = () => showLi();
  $('#tkNext').onclick = () => fetchLi();
  $('#tkRated').onchange = e => { t.rated = e.target.checked; A.save(); };
  const ts = $('#tkTokS'); if (ts) ts.onclick = () => { const v = $('#tkTok').value.trim(); if (!/^lip_\w{10,}$/.test(v)) { $('#tkTok').focus(); return; } try { localStorage.setItem('lichess-token', v); } catch (e) {} S.noAuth = false; S.tokNote = false; A.toast('Klíč uložen.'); fetchLi(); };
}

window.APPVIEWS.taktika = {
  render: () => { window.Engine.boot(); if (!S.mode) { const want = TAKE.mode || (unsolved().length ? 'mine' : 'li'); TAKE.mode = null; setMode(want); } else if (TAKE.mode) { const w = TAKE.mode; TAKE.mode = null; setMode(w); } else render(); },
  open: mode => { TAKE.mode = mode || null; if (location.hash === '#taktika') window.APPVIEWS.taktika.render(); else location.hash = '#taktika'; },
  unsolved: () => unsolved().length
};
const TAKE = { mode: null };
}
