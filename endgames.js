/* School of endgames: play positions out against the engine. */
window.ENDGAMES = [
 { id: 'e-q', lvl: 'Základy', title: 'Mat dámou', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', side: 'w', goal: 'mate', limit: 30,
   text: 'Dáma zatlačí krále na okraj, vlastní král pomáhá. Postup: dámou vytvoř „krabici“ kolem krále a zmenšuj ji. Pozor na pat!', hint: 'Stav dámu na skok jezdcem od soupeřova krále a postupuj s ním.' },
 { id: 'e-r', lvl: 'Základy', title: 'Mat věží', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', side: 'w', goal: 'mate', limit: 40,
   text: 'Věž odřízne krále po řadě nebo sloupci, tvůj král jde do opozice. Když jsou králové v opozici, šach věží zatlačí krále o řadu zpět.', hint: 'Králové proti sobě (opozice) a pak šach věží z boku.' },
 { id: 'e-sq', lvl: 'Pěšcové koncovky', title: 'Pravidlo čtverce', fen: '7k/8/8/p7/8/8/8/4K3 w - - 0 1', side: 'w', goal: 'stop', limit: 12,
   text: 'Stihne tvůj král chytit pěšce? Představ si čtverec od pěšce k proměnnému poli. Pokud do něj král vstoupí, pěšce chytí.', hint: 'Jdi králem přímo k proměnnému poli po úhlopříčce.' },
 { id: 'e-tempo', lvl: 'Pěšcové koncovky', title: 'Opozice a rezervní tempo', fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', side: 'w', goal: 'promote', limit: 25,
   text: 'Krále stojí proti sobě a ty jsi na tahu. Zdánlivě nemáš opozici, ale máš rezervní tah pěšcem.', hint: 'Tah pěšcem o jedno pole předá tah soupeři a opozice je tvoje.' },
 { id: 'e-6th', lvl: 'Pěšcové koncovky', title: 'Král na 6. řadě vyhrává', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', side: 'w', goal: 'promote', limit: 15,
   text: 'Když je král útočníka na 6. řadě před pěšcem (a pěšec není na krajním sloupci), vyhrává bez ohledu na to, kdo je na tahu.', hint: 'Nejdřív král vedle, pak pěšec. Neházej pěšce dopředu dřív, než ho král kryje.' },
 { id: 'e-def', lvl: 'Pěšcové koncovky', title: 'Ubraň remízu', fen: '8/4k3/8/4K3/4P3/8/8/8 w - - 0 1', side: 'b', goal: 'draw', limit: 20,
   text: 'Hraješ za černého. Drž opozici a stůj králem před pěšcem. Když pěšec dojde na 7. řadu, král musí stát na proměnném poli.', hint: 'Když bílý král ustoupí stranou, jdi do opozice (králové proti sobě s jedním polem mezi).' },
 { id: 'e-reti', lvl: 'Pěšcové koncovky', title: 'Rétiho studie', fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', side: 'w', goal: 'draw', limit: 15,
   text: 'Slavná studie Richarda Rétiho (1921). Král je daleko od obou pěšců, a přesto stihne obojí: podpořit vlastního pěšce, nebo chytit soupeřova.', hint: 'Jdi králem po úhlopříčce: blíž k oběma pěšcům najednou.' },
 { id: 'e-luc', lvl: 'Věžové koncovky', title: 'Lucenova pozice: stavba mostu', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', side: 'w', goal: 'promote', limit: 20,
   text: 'Nejdůležitější vyhraná věžová koncovka. Nejdřív odřízni krále šachem, pak věž na 4. řadu a „postav most“, který kryje krále před šachy.', hint: 'Šach věží na sloupci d, pak věž na b4 nebo d4.' },
 { id: 'e-phil', lvl: 'Věžové koncovky', title: 'Philidorova obrana', fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', side: 'b', goal: 'draw', limit: 25,
   text: 'Hraješ za černého. Drž věž na 6. řadě, dokud pěšec nepostoupí na 6. řadu. Pak věž na 1. řadu a šachuj zezadu.', hint: 'Věž zůstává na 6. řadě. Teprve po e6 jdi věží dolů a šachuj.' },
 { id: 'e-qp', lvl: 'Těžké figury', title: 'Dáma proti pěšci na 7. řadě', fen: 'K7/8/8/8/8/8/3pk3/7Q w - - 0 1', side: 'w', goal: 'capture', limit: 30,
   text: 'Proti středovému pěšci vyhrává dáma: šachy donutí krále postavit se před pěšce, a to dává tvému králi tempo na přiblížení.', hint: 'Šachuj tak, aby se černý král musel postavit na d1 před pěšce. Pak přibliž krále.' },
 { id: 'e-capa', lvl: 'Z partií mistrů', title: 'Capablanca – Tartakower, 1924', game: 7, ply: 68, side: 'w', goal: 'promote', limit: 30,
   text: 'Pozice z 8. týdne kurzu. Nech pěšce c3 padnout, aktivuj krále a použij věž na 7. řadě. Engine se bude bránit lépe než Tartakower.', hint: 'Kg3–h4–g5–f6 a pěšec g.' }
];
{
const A = window.APP, C = A.C, E = window.ENDGAMES, esc = A.esc;
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-koncovky';
sec.innerHTML = '<div class="gv"><div><div class="pl"><span id="kTop"></span><span class="res" id="kInfo"></span></div><div id="kBoard"></div>' +
  '<div class="ctl" style="grid-template-columns:repeat(3,1fr)"><button id="kUndo">↶ Vrátit tah</button><button id="kReset">⟲ Znovu</button><button id="kFlip">⇅</button></div></div>' +
  '<div class="side"><div class="card ghead"><div class="muted small" id="kLvl">Škola koncovek</div><h2 id="kTitle"></h2><div class="muted small" id="kEng"></div></div>' +
  '<div class="card pane" id="kPane"></div><div class="card pane"><h3>Osnova</h3><div id="kList"></div></div><div class="card" id="kTutor"></div></div></div>';
document.querySelector('main').appendChild(sec);
const $ = s => sec.querySelector(s);
const S = { k: 0, pos: null, hist: [], start: null, orient: 'w', over: false, msg: '', cls: '', thinking: false, moves: 0 };
const board = A.Board($('#kBoard'), { id: A.newBoardId(), onMove: m => userMove(m), side: () => E[S.k].side });
const tutor = A.Tutor($('#kTutor'), () => ({ pos: S.pos, ply: 99, openingEnd: 0, title: 'Koncovka: ' + E[S.k].title, desc: 'Žák hraje za ' + (E[S.k].side === 'w' ? 'bílého' : 'černého') + ' proti enginu. Cíl: ' + goalText(E[S.k]) + '. ' + E[S.k].text, moves: S.hist.map(h => h.san).join(' '), comment: '', secret: false, shapes: [] }), () => board);
setTimeout(() => { const f = sec.querySelector('#kTutor .foc'); if (f) f.value = 'endgame'; }, 0);
function goalText(e) { return { mate: 'dát mat', stop: 'chytit pěšce', promote: 'proměnit pěšce', draw: 'udržet remízu', capture: 'sebrat pěšce a vyhrát' }[e.goal]; }
function startPos(e) { if (e.fen) return C.fromFen(e.fen); return A.GAMES[e.game].main[e.ply].pos; }
function load(k) {
  const e = E[k]; S.k = k; S.pos = startPos(e); S.start = S.pos; S.hist = []; S.over = false; S.moves = 0; S.orient = e.side; S.cls = '';
  S.msg = 'Cíl: ' + goalText(e) + (e.goal === 'draw' ? ' (vydrž ' + e.limit + ' tahů)' : ' (do ' + e.limit + ' tahů)') + '.';
  tutor.reset(); render(); maybeEngine();
}
const count = (p, c) => p.b.filter(x => x && x[0] === c).length;
function judge() {
  const e = E[S.k], p = S.pos, me = e.side, op = me === 'w' ? 'b' : 'w';
  const ms = C.legal(p), mate = !ms.length && C.inCheck(p, p.turn), stale = !ms.length && !mate;
  const prom = (c) => S.hist.length && S.hist[S.hist.length - 1].san.includes('=') && S.hist[S.hist.length - 1].by === c;
  const oppPawns = p.b.filter(x => x === op + 'P').length, myPawns = p.b.filter(x => x === me + 'P').length;
  const myHeavy = p.b.some(x => x && x[0] === me && 'QR'.includes(x[1]));
  if (mate) return p.turn === op ? 'win' : 'lose';
  if (e.goal === 'draw') {
    if (stale || count(p, 'w') + count(p, 'b') <= 3 && !p.b.some(x => x && 'QRP'.includes(x[1]))) return 'win';
    if (prom(op)) return 'lose';
    if (S.moves >= e.limit) return 'win';
    return null;
  }
  if (stale) return 'lose';
  if (e.goal === 'promote' && prom(me)) return 'win';
  if (e.goal === 'stop' && oppPawns === 0) return 'win';
  if (e.goal === 'stop' && prom(op)) return 'lose';
  if (e.goal === 'capture' && oppPawns === 0 && myHeavy) return 'win';
  if (e.goal === 'capture' && prom(op)) return 'lose';
  if ((e.goal === 'promote' || e.goal === 'mate') && myPawns === 0 && !myHeavy) return 'lose';
  if (S.moves >= e.limit) return 'lose';
  return null;
}
function play(m) {
  const by = S.pos.turn, san = C.san(S.pos, m);
  S.hist.push({ pos: S.pos, san, by, move: m }); S.pos = C.apply(S.pos, m);
  if (by === E[S.k].side) S.moves++;
}
function finish(res) {
  const e = E[S.k]; S.over = true;
  if (res === 'win') {
    S.cls = 'fb-ok'; S.msg = 'Splněno! ' + (e.goal === 'draw' ? 'Remíza uhájena.' : 'Cíl dosažen.') + ' Zkus to ještě jednou, ať je to jisté.';
    const r = A.P.end[e.id] || { wins: 0 }; r.wins = (r.wins || 0) + 1; r.streak = (r.streak || 0) + 1; if (r.streak >= 2) r.solved = true;
    A.P.end[e.id] = r; A.markDaily('end'); A.save();
    if (r.solved && r.streak === 2) A.toast('Koncovka zvládnutá: ' + e.title);
  } else {
    S.cls = 'fb-no'; S.msg = 'Tentokrát ne. ' + e.hint + ' Klepni na Znovu.';
    const r = A.P.end[e.id] || {}; r.streak = 0; A.P.end[e.id] = r; A.save();
  }
  render();
}
async function maybeEngine() {
  const e = E[S.k];
  if (S.over || S.pos.turn === e.side) return;
  S.thinking = true; render();
  const k = S.k, pos = S.pos;
  const m = await window.Engine.bestMove(pos, { depth: 14, fallbackDepth: 4 });
  S.thinking = false;
  if (S.k !== k || S.pos !== pos) return;
  if (m) play(m);
  const r = judge(); if (r) return finish(r);
  render();
}
function userMove(m) {
  if (S.over || S.thinking) return;
  play(m);
  const r = judge(); if (r) { render(); return finish(r); }
  render(); maybeEngine();
}
function render() {
  const e = E[S.k], last = S.hist[S.hist.length - 1];
  board.set({ pos: S.pos, orient: S.orient, last: last ? last.move : null, shapes: [], interactive: !S.over && !S.thinking });
  $('#kTop').textContent = 'Hraješ za ' + (e.side === 'w' ? 'bílého' : 'černého');
  $('#kInfo').textContent = 'tah ' + S.moves + ' / ' + e.limit;
  $('#kLvl').textContent = 'Škola koncovek · ' + e.lvl;
  $('#kTitle').textContent = e.title;
  $('#kEng').textContent = 'Soupeř: ' + (window.Engine.status.kind === 'stockfish' ? 'Stockfish' : window.Engine.status.kind === 'loading' ? 'načítám Stockfish…' : 'vestavěný engine (Stockfish se nenačetl, soupeř je slabší)');
  $('#kPane').innerHTML = '<p>' + esc(e.text) + '</p><p class="note ' + S.cls + '" style="font-weight:400">' + esc(S.thinking ? 'Soupeř přemýšlí…' : S.msg) + '</p>' +
    '<div class="moves" style="max-height:120px">' + esc(S.hist.map((h, i) => h.san).join(' ')) + '</div>' +
    '<div class="row" style="margin-top:10px"><button class="btn" id="kHint">Nápověda</button>' + (S.over ? '<button class="btn pri" id="kNext">Další pozice</button>' : '') + '</div>';
  $('#kHint').onclick = () => { const n = $('#kPane .note'); n.className = 'note'; n.textContent = e.hint; };
  if (S.over) $('#kNext').onclick = () => load((S.k + 1) % E.length);
  let lv = '';
  $('#kList').innerHTML = E.map((x, i) => { const r = A.P.end[x.id] || {}; const h = (x.lvl !== lv ? '<div class="muted small" style="margin-top:8px">' + esc(x.lvl) + '</div>' : ''); lv = x.lvl;
    return h + '<button class="klink' + (i === S.k ? ' on' : '') + '" data-k="' + i + '">' + (r.solved ? '✓ ' : r.wins ? '◐ ' : '○ ') + esc(x.title) + '</button>'; }).join('');
  $('#kList').querySelectorAll('button').forEach(b => b.onclick = () => load(+b.dataset.k));
}
$('#kUndo').onclick = () => {
  if (S.thinking || !S.hist.length) return;
  const e = E[S.k];
  do { const h = S.hist.pop(); S.pos = h.pos; if (h.by === e.side) S.moves--; } while (S.hist.length && S.pos.turn !== e.side);
  S.over = false; S.cls = ''; S.msg = 'Tah vrácen.'; render(); maybeEngine();
};
$('#kReset').onclick = () => load(S.k);
$('#kFlip').onclick = () => { S.orient = S.orient === 'w' ? 'b' : 'w'; render(); };
window.addEventListener('engine-status', () => { if (sec.classList.contains('on')) render(); });
const st = document.createElement('style');
st.textContent = '.klink{display:block;width:100%;text-align:left;min-height:40px;padding:6px 10px;border:0;border-radius:4px;background:none;font-size:15px}.klink.on{background:var(--sel)}.klink:hover{background:var(--panel2)}';
document.head.appendChild(st);
let started = false;
window.APPVIEWS.koncovky = { render: () => { window.Engine.boot(); if (!started) { started = true; const k = E.findIndex(x => !(A.P.end[x.id] || {}).solved); load(k < 0 ? 0 : k); } else render(); }, nextId: () => { const k = E.findIndex(x => !(A.P.end[x.id] || {}).solved); return k; }, open: k => { location.hash = '#koncovky'; setTimeout(() => { started = true; load(k); }, 30); } };
}
