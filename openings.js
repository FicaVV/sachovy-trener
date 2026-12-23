/* School of openings v2: repertoire trees (chapters merged into one tree per opening), idea guides, traps,
   branch drill with spaced repetition, Stockfish comparison of off-repertoire moves, tutor dialogue. */
{
const A = window.APP, C = A.C, R = window.REPERTOIRE, esc = A.esc, fig = A.fig;
const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
const FREQ = { 3: 'častý', 2: 'občas', 1: 'zřídka' };
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-zahajeni';
sec.innerHTML = '<div class="gv"><div><div class="pl"><span id="oTop"></span><span class="res" id="oInfo"></span></div><div id="oBoard"></div>' +
  '<div class="ctl"><button id="oFirst" aria-label="Na začátek">⏮</button><button id="oPrev" aria-label="Předchozí tah">◀</button><button id="oNext" aria-label="Další tah">▶</button><button id="oLast" aria-label="Na konec větve">⏭</button><button id="oFlip" aria-label="Otočit šachovnici">⇅</button></div>' +
  '<p class="small muted" id="oEval" style="margin:8px 2px 0;min-height:1.5em"></p></div>' +
  '<div class="side"><div class="card ghead"><div class="muted small" id="oCrumb">Škola zahájení</div><h2 id="oTitle">Tvůj repertoár</h2><div class="muted small" id="oSub"></div></div>' +
  '<div class="card" id="oCard"><div class="tabs" role="tablist" id="oTabs" hidden><button data-t="ideas">Myšlenky</button><button data-t="tree">Strom</button><button data-t="guide">Průvodce</button><button data-t="traps">Pasti</button><button data-t="games">Partie</button></div><div class="pane" id="oPane"></div></div><div class="card" id="oTutor"></div></div></div>';
document.querySelector('main').appendChild(sec);
const $ = s => sec.querySelector(s);

/* ---------- data: trees ---------- */
const toPgn = c => c.pgn || c.moves.split(' ').map((m, i) => m + (c.notes && c.notes[i + 1] ? ' {' + c.notes[i + 1].replace(/[{}]/g, '') + '}' : '')).join(' ');
function playMoves(s) { let p = C.start(); const out = []; for (const t of (s || '').split(/\s+/).filter(Boolean)) { const m = C.parseSan(p, t); if (!m) break; out.push({ move: m, before: p }); p = C.apply(p, m); } return { pos: p, list: out }; }
function parseShapeList(s) {
  const out = []; if (!s) return out;
  for (const t of s.split(',').map(x => x.trim()).filter(Boolean)) {
    const col = { G: 'g', R: 'r', Y: 'y', B: 'b' }[t[0]] || 'g';
    if (t.length >= 5) out.push({ type: 'arrow', color: col, from: C.sqIdx(t.slice(1, 3)), to: C.sqIdx(t.slice(3, 5)) });
    else out.push({ type: 'square', color: col, sq: C.sqIdx(t.slice(1, 3)) });
  }
  return out;
}
function buildTree(o) {
  const root = { pos: C.start(), children: [], parent: null, ply: 0, comment: '', shapes: [], chapters: [], freq: 0, op: o };
  for (const c of o.chapters) {
    let g; try { g = C.parsePGN(toPgn(c))[0]; } catch (e) { console.warn('chapter', c.id, e); continue; }
    let cur = root, n = g.root; const path = [];
    root.chapters.push(c.id);
    while (n.children.length) {
      n = n.children[0];
      let ch = cur.children.find(x => x.san === n.san);
      let txt = n.comment || '', fq = 0;
      txt = txt.replace(/\[%f\s+(\d)\]/g, (_, d) => { fq = +d; return ''; }).replace(/\s+/g, ' ').trim();
      if (!ch) { ch = { san: n.san, move: n.move, pos: n.pos, children: [], parent: cur, ply: n.ply, comment: '', shapes: [], chapters: [], freq: 0, op: o }; cur.children.push(ch); }
      if (txt && !ch.comment) ch.comment = txt;
      if (n.shapes && n.shapes.length && !ch.shapes.length) ch.shapes = n.shapes;
      if (fq && !ch.freq) ch.freq = fq;
      ch.chapters.push(c.id); path.push(ch); cur = ch;
    }
    c.path = path; c.op = o;
  }
  let s = root; for (const t of (o.start || '').split(' ').filter(Boolean)) { const ch = s.children.find(x => x.san === t); if (!ch) break; s = ch; }
  o.root = root; o.startNode = s;
  return root;
}
const OPS = R.openings; OPS.forEach(buildTree);
const OPS_BY_ID = Object.fromEntries(OPS.map(o => [o.id, o]));
const ARCH = { id: 'arch', name: R.archive.name, side: 'b', group: 'arch', chapters: R.archive.chapters, intro: 'Linie z prozatímního repertoáru. Nepočítají se do opakování, ale můžeš si je kdykoli projít.', guide: null, traps: [] };
buildTree(ARCH);
const ALL = OPS.concat([ARCH]);
const CH = {}; ALL.forEach(o => o.chapters.forEach(c => { if (c.path) CH[c.id] = c; }));
const ACTIVE = R.lines.map(l => l.id).filter(id => CH[id]);

/* ---------- progress ---------- */
const card = id => A.P.rep[id] || null;
const learned = id => !!A.P.rep[id];
const isDue = id => { const c = card(id); return !!c && (!c.due || c.due <= A.todayKey()); };
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return A.todayKey(d); };
const dueIds = () => ACTIVE.filter(isDue).sort((a, b) => (card(a).due || '').localeCompare(card(b).due || ''));
const newIds = () => ACTIVE.filter(id => !learned(id));
const posKey = p => C.fen(p).split(' ').slice(0, 4).join(' ');
A.P.notes = A.P.notes || {};

/* ---------- state ---------- */
const S = { mode: 'list', op: null, node: null, off: [], tab: 'tree', orient: 'w', focus: null, plan: null, evalMsg: '', drill: null, trap: null };
const board = A.Board($('#oBoard'), { id: A.newBoardId(), onMove: m => onMove(m), onSwipe: d => step(d) });
const label = (ply, san) => (ply % 2 ? ((ply + 1) / 2) + '.' : (ply / 2) + '…') + fig(san);
const plain = (ply, san) => (ply % 2 ? ((ply + 1) / 2) + '.' : (ply / 2) + '...') + san;
const pathOf = n => { const a = []; while (n && n.parent) { a.unshift(n); n = n.parent; } return a; };
function curPos() {
  if (S.mode === 'drill') { const d = S.drill; return d.k === 0 ? C.start() : d.ch.path[d.k - 1].pos; }
  if (S.mode === 'trap') return S.trap.pos;
  if (S.plan) return S.plan.pos;
  if (S.off.length) return S.off[S.off.length - 1].pos;
  return S.node ? S.node.pos : C.start();
}
function curMovesText() {
  if (S.mode === 'drill') return S.drill.ch.path.slice(0, S.drill.k).map(n => plain(n.ply, n.san)).join(' ');
  if (S.mode === 'trap') return S.trap.text;
  if (S.plan) return S.plan.text;
  const a = S.node ? pathOf(S.node).map(n => plain(n.ply, n.san)) : [];
  return a.concat(S.off.map(x => plain(x.ply, x.san))).join(' ');
}
function knowledge() {
  const o = S.op; if (!o) return 'Žák je v přehledu repertoáru. Za bílé hraje 1.e4 (italská, Alapin proti sicilské), za černé francouzskou obranu (klasický systém 3…Nf6), slovanskou obranu a proti 1.c4 a 1.Nf3 sestavu …d5 a …c6.';
  const out = ['Zahájení: ' + o.name + ' (žák hraje za ' + (o.side === 'w' ? 'bílé' : 'černé') + '). ' + (o.intro || '')];
  if (o.guide) { out.push('Struktura: ' + o.guide.structure); out.push('Hlavní plány: ' + o.guide.plans.map(p => p.t + ': ' + p.txt).join(' | ')); }
  if (S.mode === 'open' && S.node && !S.off.length && !S.plan) {
    if (S.node.children.length) out.push('Repertoárová pokračování z této pozice: ' + S.node.children.map(ch => ch.san + (ch.freq ? ' (' + FREQ[ch.freq] + ')' : '') + (ch.comment ? ': ' + ch.comment : '')).join(' | '));
  }
  if (S.mode === 'open' && S.off.length) out.push('Žák opustil repertoár tahy ' + S.off.map(x => x.san).join(' ') + '. Poslední pozice v repertoáru byla po tazích ' + pathOf(S.node).map(n => n.san).join(' ') + '.');
  const notes = A.P.notes[posKey(curPos())]; if (notes && notes.length) out.push('Žákovy uložené poznámky k této pozici: ' + notes.map(n => n.a).join(' | ').slice(0, 1200));
  return out.join('\n');
}
const tutor = A.Tutor($('#oTutor'), () => {
  const pos = curPos();
  const secret = S.mode === 'drill' || (S.mode === 'trap' && !S.trap.done) || (S.mode === 'open' && S.tab === 'ideas' && S.story && !S.story.solved);
  return { pos, ply: 1, openingEnd: 99, title: S.op ? 'Škola zahájení: ' + S.op.name : 'Škola zahájení',
    desc: GM.game && S.tab === 'games' ? 'Žák si prohlíží partii mistrů ' + GM.game.g.w + ' – ' + GM.game.g.b + ' (' + GM.game.g.year + ', ' + GM.game.g.event + ', výsledek ' + GM.game.g.res + ') ze zahájení ' + S.op.name + '. Teď je na šachovnici pozice po ' + GM.game.i + '. půltahu' + (GM.game.i ? ' (komentář k tomuto tahu: ' + (((gaGet(GM.game.g.id) || {}).notes || [])[GM.game.i - 1] || (gmNotes(GM.game.g) || [])[GM.game.i - 1] || '') + ')' : '') + ((gaGet(GM.game.g.id) || {}).ctx ? ' Kontext partie: ' + gaGet(GM.game.g.id).ctx.slice(0, 1200) : '') + '. Tahy partie: ' + GM.game.g.moves + '. Příběh partie (tahy jsou jako [[číslo půltahu]]): ' + [GM.game.g.story.intro, GM.game.g.story.opening].concat(GM.game.g.story.moments.map(m => m.text)).concat([GM.game.g.story.end]).join(' ') + ' Vyprávěj žákovi příběh partie lidsky a vysvětluj plány, ne jen hodnocení.' : MG.game && S.plan && S.plan.mg ? 'Žák si prohlíží vzorovou partii ' + MG.game.x.white.name + ' – ' + MG.game.x.black.name + ' (' + MG.game.x.year + ') ilustrující myšlenku zahájení ' + S.op.name + '. Tahy partie od začátku: ' + MG.game.nodes.slice(1, MG.game.i + 1).map(n => n.san).join(' ') + '.' : S.mode === 'open' && S.tab === 'ideas' && S.story && S.story.op === S.op ? 'Žák prochází myšlenky zahájení, krok „' + STEPS()[S.story.i].t + '“: ' + (STEPS()[S.story.i].txt || STEPS()[S.story.i].quiz.ask) + (STEPS()[S.story.i].quiz && !S.story.solved ? ' (Žák řeší otázku, neprozrazuj odpověď.)' : '') : S.mode === 'drill' ? 'Žák opakuje větev zpaměti.' : S.mode === 'trap' ? 'Žák řeší past: ' + S.trap.t.title + '.' : 'Žák prochází repertoár a ptá se trenéra.',
    moves: curMovesText(), comment: S.mode === 'open' && S.node && !S.off.length && !S.plan ? S.node.comment : '', secret, shapes: [], knowledge: knowledge(),
    onSave: S.mode === 'open' ? (q, a) => { const k = posKey(pos); (A.P.notes[k] = A.P.notes[k] || []).push({ q, a, d: A.todayKey() }); A.save(); if (S.mode === 'open' && S.tab === 'tree') renderOpen(); A.toast('Uloženo k pozici.'); } : null };
}, () => board);

/* ---------- drawing ---------- */
function draw(shapes) {
  const pos = curPos();
  let last = null;
  if (S.mode === 'drill') { const d = S.drill; last = d.k ? d.ch.path[d.k - 1].move : null; }
  else if (S.mode === 'trap') last = S.trap.last;
  else if (S.plan) last = S.plan.last;
  else if (S.off.length) last = S.off[S.off.length - 1].move;
  else if (S.node && S.node.move) last = S.node.move;
  const sh = shapes || (S.plan ? S.plan.shapes : S.mode === 'open' && S.node && !S.off.length ? S.node.shapes : []);
  board.set({ pos, orient: S.orient, last, shapes: sh || [], interactive: S.mode !== 'list' });
  const side = S.op ? S.op.side : null;
  $('#oTop').textContent = S.mode === 'trap' ? 'Hledáš tah za ' + (S.trap.t.find === 'w' ? 'bílé' : 'černé') : side ? (side === 'w' ? 'Hraješ za bílé' : 'Hraješ za černé') : '';
  $('#oInfo').textContent = S.mode === 'drill' ? 'Tah ' + S.drill.k + ' / ' + S.drill.ch.path.length : '';
  $('#oEval').textContent = S.evalMsg || '';
}
function setTabs(on) {
  $('#oTabs').hidden = !on;
  $('#oTabs').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.t === S.tab); b.setAttribute('aria-selected', b.dataset.t === S.tab); });
  $('#oTabs').querySelector('[data-t="traps"]').hidden = !(S.op && S.op.traps && S.op.traps.length);
  $('#oTabs').querySelector('[data-t="guide"]').hidden = !(S.op && S.op.guide);
  $('#oTabs').querySelector('[data-t="games"]').hidden = !(S.op && gamesFor(S.op, S.op.root).length);
  $('#oTabs').querySelector('[data-t="ideas"]').hidden = !(S.op && (S.lesson || IDEAS[S.op.id]));
}
$('#oTabs').querySelectorAll('button').forEach(b => b.onclick = () => { S.tab = b.dataset.t; S.plan = null; S.evalMsg = ''; if (GM.game) gmCinStop(GM.game); GM.game = null; if (S.tab === 'ideas') { storyGo(S.story && S.story.op === S.op ? S.story.i : 0, true); return; } renderOpen(); });

/* ---------- list ---------- */
function opStats(o) {
  const ids = o.chapters.map(c => c.id);
  return { n: ids.length, known: ids.filter(id => (card(id) || {}).box >= 3).length, learnedN: ids.filter(learned).length, due: o === ARCH ? 0 : ids.filter(isDue).length };
}
function renderList() {
  S.mode = 'list'; S.op = null; S.node = null; S.off = []; S.plan = null; S.evalMsg = ''; S.orient = 'w'; S.focus = null; draw(); setTabs(false);
  const due = dueIds(), nw = newIds();
  $('#oCrumb').textContent = 'Škola zahájení'; $('#oTitle').textContent = 'Tvůj repertoár';
  $('#oSub').textContent = 'Za černé hraješ francouzskou a slovanskou obranu. Každé zahájení je strom: tvoje tahy jsou pevné, soupeřovy se větví.';
  const grp = g => '<h3 style="margin-top:16px">' + esc(g.name) + '</h3>' + OPS.filter(o => o.group === g.id).map(opRow).join('');
  $('#oPane').innerHTML = '<div class="row" style="margin-bottom:6px"><button class="btn pri" id="oDue"' + (due.length ? '' : ' disabled') + '>Opakovat, co je na řadě (' + due.length + ')</button>' +
    (nw.length ? '<button class="btn" id="oNew">Naučit novou větev</button>' : '') + '<a class="btn" href="#stromy">🗺 Mapy všech stromů</a></div>' +
    '<p class="small muted" style="margin:6px 0 0">' + ACTIVE.length + ' větví celkem, ' + ACTIVE.filter(learned).length + ' rozpracovaných, ' + ACTIVE.filter(id => (card(id) || {}).box >= 3).length + ' zvládnutých. Novou větev si nejdřív projdi, pak se zařadí do opakování.</p>' +
    R.groups.map(grp).join('') +
    '<details style="margin-top:18px"><summary class="small muted" style="cursor:pointer;min-height:32px">' + esc(ARCH.name) + '</summary>' + opRow(ARCH) + '</details>';
  $('#oDue').onclick = () => startDrill(due);
  if ($('#oNew')) $('#oNew').onclick = () => { const id = nw.find(i => CH[i].op.side === 'b') || nw[0]; openOp(CH[id].op, { focus: id }); };
  $('#oPane').querySelectorAll('[data-op]').forEach(b => b.onclick = () => openOp(ALL.find(o => o.id === b.dataset.op)));
  $('#oPane').querySelectorAll('[data-drillop]').forEach(b => b.onclick = () => {
    const o = ALL.find(x => x.id === b.dataset.drillop), ids = o.chapters.map(c => c.id);
    startDrill(ids.filter(isDue).concat(ids.filter(id => learned(id) && !isDue(id))).concat(ids.filter(id => !learned(id))).slice(0, 6));
  });
}
function opRow(o) {
  const st = opStats(o);
  return '<div class="lrow"><div><b>' + esc(o.name) + '</b><div class="muted small">' + st.n + ' větví · zvládnuto ' + st.known + ' · rozpracováno ' + st.learnedN + (st.due ? ' · <span style="color:var(--red)">na řadě ' + st.due + '</span>' : '') + '</div></div>' +
    '<div class="row"><button class="btn" data-op="' + o.id + '">Otevřít</button><button class="btn" data-drillop="' + o.id + '">Procvičit</button></div></div>';
}

/* ---------- opening (tree / guide / traps) ---------- */
function openOp(o, opt = {}) {
  S.review = null; GM.game = null;
  S.lesson = opt.lesson || null; S.mode = 'open'; S.op = o; S.off = []; S.plan = null; S.evalMsg = ''; S.tab = S.lesson || (!opt.focus && IDEAS[o.id]) ? 'ideas' : 'tree'; S.orient = o.side; S.focus = opt.focus || null;
  S.node = opt.focus ? o.root : o.startNode; tutor.reset(); if (window.Engine) Engine.boot(); if (S.tab === 'ideas') { storyGo(!S.lesson && S.story && S.story.op === o ? S.story.i : 0, true); } else renderOpen();
  if (opt.focus) A.toast('Projdi větev šipkou ▶ nebo táhni sám.');
}
function focusChild(n) {
  if (S.focus) { const c = CH[S.focus]; if (c && c.op === S.op) { if (n === c.op.root) return c.path[0]; const i = c.path.indexOf(n); if (i >= 0 && c.path[i + 1]) return c.path[i + 1]; } }
  return n.children[0] || null;
}
function step(d) {
  if (S.mode === 'open' && S.tab === 'games' && GM.game) { const G = GM.game; if (G.var) { if (d < 0) { if (G.var.i > 1 && d === -1) G.var.i--; else G.var = null; } else G.var.i = d === 2 ? G.var.nodes.length - 1 : Math.min(G.var.nodes.length - 1, G.var.i + 1); gmRender(); return; } if (G.quiz) return; gmGo(d === -2 ? 0 : d === 2 ? G.nodes.length - 1 : G.i + d); return; }
  if (S.mode === 'open' && S.tab === 'ideas' && MG.game && S.plan && S.plan.mg) { const G = MG.game; G.i = Math.max(0, Math.min(G.nodes.length - 1, d === -2 ? 0 : d === 2 ? G.nodes.length - 1 : G.i + d)); mgRender(); return; }
  if (S.mode === 'open' && S.tab === 'ideas' && S.story) { const n = STEPS().length; storyGo(d === -2 ? 0 : d === 2 ? n - 1 : Math.max(0, Math.min(n - 1, S.story.i + d))); return; }
  if (S.mode !== 'open' || S.tab !== 'tree') return;
  S.plan = null; S.evalMsg = '';
  if (S.var && S.var.node === S.node && d > 0 && S.off.length < S.var.all.length) { S.off = d === 2 ? S.var.all.slice() : S.var.all.slice(0, S.off.length + 1); renderOpen(); return; }
  if (S.off.length) { if (d < 0) S.off = d === -2 ? [] : S.off.slice(0, -1); renderOpen(); return; }
  if (d === -2) S.node = S.op.root;
  else if (d === -1) { if (S.node.parent) S.node = S.node.parent; }
  else if (d === 1) { const n = focusChild(S.node); if (n) S.node = n; }
  else if (d === 2) { let n; while ((n = focusChild(S.node))) S.node = n; }
  markLearned(); renderOpen();
}
function markLearned() {
  if (S.node.children.length || S.op === ARCH) return;
  for (const id of S.node.chapters) {
    const c = CH[id];
    if (c && c.path[c.path.length - 1] === S.node && !learned(id) && ACTIVE.includes(id)) { A.P.rep[id] = { box: 0, due: A.todayKey() }; A.save(); A.toast('Větev „' + c.name + '“ je zařazená do opakování.'); }
  }
}
const stopVar = () => { S.varTok = (S.varTok || 0) + 1; };
$('#oFirst').onclick = () => { stopVar(); step(-2); }; $('#oPrev').onclick = () => { stopVar(); step(-1); }; $('#oNext').onclick = () => { stopVar(); step(1); }; $('#oLast').onclick = () => { stopVar(); step(2); };
document.addEventListener('keydown', e => {
  const v = document.getElementById('v-zahajeni'); if (!v || !v.offsetParent || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[e.key]; if (!d) return; e.preventDefault(); S.varTok = (S.varTok || 0) + 1; step(d);
});
$('#oFlip').onclick = () => { S.orient = S.orient === 'w' ? 'b' : 'w'; draw(); };

let IDS = new Map(), RID = new Map(), idc = 0;
function idOf(n) { if (!IDS.has(n)) { IDS.set(n, ++idc); RID.set(idc, n); } return IDS.get(n); }
function treeHtml(o) {
  const cur = S.off.length ? null : S.node;
  const tok = (n, forceNum) => {
    const num = n.ply % 2 ? '<span class="num">' + (n.ply + 1) / 2 + '.</span>' : forceNum ? '<span class="num">' + n.ply / 2 + '…</span>' : '';
    const mine = (n.ply % 2 === 1) === (o.side === 'w');
    return num + '<span class="mv' + (n === cur ? ' cur' : '') + (mine ? ' mine' : '') + '" data-id="' + idOf(n) + '">' + esc(fig(n.san)) + '</span>' + ' ';
  };
  function from(parent, fn) {
    let h = '', p = parent;
    while (p.children.length) {
      const main = p.children[0], alts = p.children.slice(1);
      h += tok(main, fn); fn = false;
      for (const v of alts) { h += '<span class="var">(' + tok(v, true) + from(v, false) + ')</span>'; fn = true; }
      p = main;
    }
    return h;
  }
  return from(o.root, true);
}

/* ---------- navigator: path as clickable chips, the opponent's options as cards, the main continuation ---------- */
function branchName(n) {
  const names = n.chapters.map(id => CH[id] && CH[id].name).filter(Boolean).map(x => x.split(':')[0].replace(/\s+\d.*$/, '').trim()).filter(x => x && !/^\d/.test(x));
  if (!names.length) return '';
  const cnt = {}; names.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  return top[1] * 2 > names.length ? top[0] : '';
}
function branchStat(n) {
  const ids = n.chapters.filter(id => CH[id]); const known = ids.filter(id => (card(id) || {}).box >= 3).length, due = ids.filter(id => isDue(id)).length;
  return { n: ids.length, known, due };
}
function mainRun(n, max) { const out = []; let x = n; while (x.children.length === 1 && out.length < max) { x = x.children[0]; out.push(x); } return out; }
function navHtml(o, n) {
  const path = pathOf(n).filter(x => x.ply);
  let crumbs = '<div class="nvp"><button class="nvc' + (n === o.root ? ' on' : '') + '" data-id="' + idOf(o.root) + '">Start</button>';
  let lastName = '';
  path.forEach(x => {
    const nm = x.parent && x.parent.children.length > 1 ? branchName(x) : '';
    if (nm && nm !== lastName) { crumbs += '<span class="nvn">' + esc(nm) + '</span>'; lastName = nm; }
    crumbs += '<button class="nvc' + (x === n ? ' on' : '') + '" data-id="' + idOf(x) + '">' + esc(fig(label(x.ply, x.san))) + '</button>';
  });
  crumbs += '</div>';
  return crumbs;
}
function optionsHtml(o, n) {
  if (!n.children.length) return '';
  const mine = n.pos.turn === o.side;
  if (mine) {
    const run = mainRun(n, 6);
    return '<div class="nvh">Tvůj tah</div><div class="nvo">' + n.children.map(ch => '<button class="nvk mine" data-go="' + idOf(ch) + '">' + A.miniBoard(ch.pos, o.side, ch.move) + '<div><b>' + esc(fig(label(ch.ply, ch.san))) + '</b>' + (ch.comment ? '<span>' + esc(ch.comment.slice(0, 140)) + (ch.comment.length > 140 ? '…' : '') + '</span>' : '') + '</div></button>').join('') + '</div>' +
      (run.length > 1 ? '<div class="small muted nvr">Dál se hraje: ' + run.map(x => '<a href="#" data-go="' + idOf(x) + '">' + esc(fig(label(x.ply, x.san))) + '</a>').join(' ') + '</div>' : '');
  }
  const kids = n.children.slice().sort((a, b) => (b.freq || 0) - (a.freq || 0));
  return '<div class="nvh">Soupeř tu může hrát (' + kids.length + ')</div><div class="nvo">' + kids.map(ch => {
    const st = branchStat(ch), nm0 = branchName(ch), nm = nm0 && nm0 !== branchName(n) ? nm0 : '';
    return '<button class="nvk" data-go="' + idOf(ch) + '">' + A.miniBoard(ch.pos, o.side, ch.move) + '<div><b>' + esc(fig(label(ch.ply, ch.san))) + '</b>' + (nm ? ' <i>' + esc(nm) + '</i>' : '') +
      '<span class="muted">' + (ch.freq ? FREQ[ch.freq] + ' · ' : '') + st.n + (st.n === 1 ? ' větev' : st.n < 5 ? ' větve' : ' větví') + (st.n ? ' · zvládnuto ' + st.known + '/' + st.n : '') + (st.due ? ' · <em>na řadě ' + st.due + '</em>' : '') + '</span>' + (ideaOf(o, ch) ? '<span class="nvi">' + (ideaOf(o, ch).sharp ? '⚡ ' : '💡 ') + esc(ideaOf(o, ch).t) + ': ' + esc(ideaOf(o, ch).p) + '</span>' : '') + (ch.comment ? '<span class="nvc2">' + esc(ch.comment.slice(0, 90)) + (ch.comment.length > 90 ? '…' : '') + '</span>' : '') + '</div></button>';
  }).join('') + '</div>';
}
/* ---------- visual map: the tree squeezed into segments (runs without a choice), drawn left to right ---------- */
function ideaOf(o, first) {
  const MI = window.MAP_IDEAS || {}, k = pathOf(first).map(x => x.san).join(' ');
  return MI[o.id + ':' + k] || MI[k] || null;
}
const firstSentence = t => { const m = (t || '').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : t || '').trim(); };
function mapModeHtml() { const m = A.P.mapMode || 'moves'; return '<span class="mtg" role="group"><button data-mm="moves" class="' + (m === 'moves' ? 'on' : '') + '">Tahy</button><button data-mm="ideas" class="' + (m === 'ideas' ? 'on' : '') + '">Myšlenky</button></span>'; }
function mapCore(o, n, full) {
  const ideas = A.P.mapMode === 'ideas';
  const onPath = new Set(n ? pathOf(n) : []); onPath.add(o.root);
  const build = (first, depth) => {
    const nodes = [first]; let x = first;
    while (x.children.length === 1) { x = x.children[0]; nodes.push(x); }
    const seg = { nodes, first, last: x, depth, kids: [], hidden: 0 };
    seg.cur = !!n && (nodes.includes(n) || (n === o.root && first.parent === o.root));
    seg.hit = seg.cur || (!!n && nodes.some(y => onPath.has(y)));
    if (x.children.length) { if (full || seg.hit) seg.kids = x.children.map(c => build(c, depth + 1)); else seg.hidden = x.children.length; }
    return seg;
  };
  const tops = o.root.children.map(c => build(c, 0));
  const narrow = innerWidth < 600, BW = full ? (narrow ? 150 : 200) : narrow ? (ideas ? 150 : 128) : (ideas ? 185 : 150), BH = full ? (ideas ? 92 : 86) : (ideas ? 74 : 58), GX = narrow ? 22 : full ? 40 : 30, GY = full ? 12 : 8;
  let row = 0, maxD = 0; const all = [];
  const lay = sg => {
    all.push(sg); maxD = Math.max(maxD, sg.depth);
    if (!sg.kids.length) { sg.y = row++; return sg.y; }
    const ys = sg.kids.map(lay); sg.y = (ys[0] + ys[ys.length - 1]) / 2; return sg.y;
  };
  tops.forEach(lay);
  const W = (maxD + 1) * (BW + GX) - GX, H = row * (BH + GY) - GY;
  const X = sg => sg.depth * (BW + GX), Y = sg => sg.y * (BH + GY);
  let lines = '', boxes = '';
  all.forEach(sg => sg.kids.forEach(k => {
    const x1 = X(sg) + BW, y1 = Y(sg) + BH / 2, x2 = X(k), y2 = Y(k) + BH / 2, mx = (x1 + x2) / 2;
    lines += '<path d="M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2 + '" class="' + (k.hit ? 'on' : '') + '"/>';
  }));
  all.forEach(sg => {
    const st = branchStat(sg.first), nm0 = branchName(sg.first), nm = nm0 && nm0 !== branchName(sg.first.parent) ? nm0 : '';
    const cls = ['mpb'];
    if (sg.cur) cls.push('cur'); else if (sg.hit) cls.push('path');
    if (st.n && st.known === st.n) cls.push('ok'); else if (st.due) cls.push('due');
    const mv = sg.nodes.map((x, i) => '<span data-go="' + idOf(x) + '"' + (x === n ? ' class="me"' : '') + (((x.ply % 2 === 1) === (o.side === 'w')) ? ' data-my="1"' : '') + '>' + esc(fig(i === 0 || x.ply % 2 ? label(x.ply, x.san) : x.san)) + '</span>').join(' ');
    const idea = ideaOf(o, sg.first); if (idea && idea.sharp) cls.push('sharp');
    let body;
    if (ideas) {
      const cm = sg.nodes.map(x => x.comment).find(Boolean);
      const t = idea ? idea.t : cm ? firstSentence(cm) : '', pl = idea ? idea.p : '';
      body = t ? '<b class="it">' + (idea && idea.sharp ? '⚡ ' : '') + esc(t) + '</b>' + (pl ? '<small>' + esc(pl) + '</small>' : '') + '<i class="im">' + esc(fig(label(sg.first.ply, sg.first.san))) + (sg.nodes.length > 1 ? ' …' : '') + '</i>' : '<s>' + mv + '</s>';
    } else body = '<s>' + mv + '</s>';
    boxes += '<div role="button" class="' + cls.join(' ') + (ideas ? ' ideas' : '') + '" data-go="' + idOf(sg.first) + '" style="left:' + X(sg) + 'px;top:' + Y(sg) + 'px;width:' + BW + 'px;height:' + BH + 'px">' +
      (nm ? '<u>' + esc(nm) + '</u>' : '') + body +
      (sg.hidden ? '<em>+' + sg.hidden + '</em>' : '') + (st.n ? '<q style="width:' + Math.round(100 * st.known / st.n) + '%"></q>' : '') + '</div>';
  });
  return { count: all.length, html: '<div class="mpi' + (full ? ' big' : '') + '" style="width:' + W + 'px;height:' + H + 'px"><svg width="' + W + '" height="' + H + '">' + lines + '</svg>' + boxes + '</div>' };
}
/* ---------- ideas as a vertical outline: each segment is a card (position, idea, plan), the opponent's choices nested below ---------- */
const OL_OPEN = new Set();
function outlineHtml(o, n, full) {
  const onPath = new Set(n ? pathOf(n) : []);
  const build = (first, depth) => {
    const nodes = [first]; let x = first;
    while (x.children.length === 1) { x = x.children[0]; nodes.push(x); }
    const seg = { nodes, first, last: x, depth };
    seg.cur = !!n && nodes.includes(n); seg.hit = seg.cur || (!!n && nodes.some(y => onPath.has(y)));
    seg.kids = x.children.slice().sort((a, b) => (b.chapters.length - a.chapters.length) || ((b.freq || 0) - (a.freq || 0))).map(c => build(c, depth + 1));
    return seg;
  };
  const card = sg => {
    const idea = ideaOf(o, sg.first), st = branchStat(sg.first), nm0 = branchName(sg.first), nm = nm0 && nm0 !== branchName(sg.first.parent) ? nm0 : '';
    const cm = sg.nodes.map(x => x.comment).find(Boolean);
    const t = idea ? idea.t : cm ? firstSentence(cm) : '';
    const mv = sg.nodes.map((x, i) => '<span data-go="' + idOf(x) + '"' + (x === n ? ' class="me"' : '') + (((x.ply % 2 === 1) === (o.side === 'w')) ? ' data-my="1"' : '') + '>' + esc(fig(i === 0 || x.ply % 2 ? label(x.ply, x.san) : x.san)) + '</span>').join(' ');
    const id = idOf(sg.first), kn = sg.kids.length;
    const open = kn && (full ? (OL_OPEN.has(id) || (sg.depth < 1 && !OL_OPEN.has(-id))) : (sg.hit && !OL_OPEN.has(-id)) || OL_OPEN.has(id));
    const cls = 'olc' + (sg.cur ? ' cur' : sg.hit ? ' path' : '') + (idea && idea.sharp ? ' sharp' : '') + (st.n && st.known === st.n ? ' ok' : st.due ? ' due' : '');
    let h = '<div class="oln"><div class="' + cls + '" data-go="' + idOf(sg.last) + '">' + A.miniBoard(sg.last.pos, o.side, sg.last.move) +
      '<div class="olb"><div class="olm">' + (nm ? '<u>' + esc(nm) + '</u> ' : '') + mv + '</div>' +
      (t ? '<div class="olt">' + (idea && idea.sharp ? '<span class="olx">⚡ přesné tahy</span> ' : '') + esc(t) + '</div>' : '') + (idea && idea.p ? '<div class="olp">' + esc(idea.p) + '</div>' : '') +
      '<div class="olf">' + (st.n ? st.n + (st.n === 1 ? ' větev' : st.n < 5 ? ' větve' : ' větví') + ' · zvládnuto ' + st.known + '/' + st.n : '') + (st.due ? ' · <em>na řadě ' + st.due + '</em>' : '') + (gamesFor(o, sg.last).length ? ' · <a href="#" class="gmc" data-gmnode="' + idOf(sg.last) + '">📜 ' + gamesFor(o, sg.last).length + ' partií mistrů</a>' : '') + '</div></div></div>';
    if (kn) {
      const who = sg.last.pos.turn === o.side ? 'Tvoje možnosti' : (o.side === 'b' ? 'Bílý' : 'Černý') + ' tu může hrát';
      h += '<button class="olk" data-olt="' + id + '">' + (open ? '▾ ' : '▸ ') + who + ' (' + kn + ')' + (open ? '' : ': ' + sg.kids.map(k => esc(fig(label(k.first.ply, k.first.san)))).join(', ')) + '</button>';
      if (open) h += '<div class="olkids">' + sg.kids.map(card).join('') + '</div>';
    }
    return h + '</div>';
  };
  return '<div class="ol' + (full ? ' big' : '') + '">' + o.root.children.map(c => card(build(c, 0))).join('') + '</div>';
}
function bindOutline(root, rerender) {
  root.querySelectorAll('[data-olt]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const id = +b.dataset.olt, isOpen = b.textContent.startsWith('▾');
    OL_OPEN.delete(id); OL_OPEN.delete(-id); OL_OPEN.add(isOpen ? -id : id); rerender(); });
}
function mapHtml(o, n) {
  const m = mapCore(o, n, false);
  if (m.count < 2) return '';
  const ideas = A.P.mapMode === 'ideas';
  return '<details class="mp"' + (A.P.mapOff ? '' : ' open') + ' id="oMap"><summary><b>Mapa variant</b> <span class="small muted">· modře kde jsi · zeleně zvládnuté · ⚡ tady rozhodují přesné tahy · <a href="#stromy" data-mapop="' + o.id + '">velká mapa</a></span></summary><div class="row" style="margin:0 0 6px">' + mapModeHtml() + '</div>' +
    (ideas ? '<div class="olw" id="oOl">' + outlineHtml(o, n, false) + '</div>' : '<div class="mpw" id="oMapW">' + m.html + '</div>') + '</details>';
}

/* ---------- hover preview: a small board for any move in the opening views ---------- */
(function hoverPreview() {
  const tip = document.createElement('div'); tip.className = 'pvw'; tip.hidden = true; document.body.appendChild(tip);
  let curEl = null;
  const place = ev => { const w = 214, h = 240; let x = ev.clientX + 18, y = ev.clientY + 18; if (x + w > innerWidth) x = ev.clientX - w - 12; if (y + h > innerHeight) y = ev.clientY - h - 12; tip.style.left = Math.max(4, x) + 'px'; tip.style.top = Math.max(4, y) + 'px'; };
  document.addEventListener('pointerover', ev => {
    if (ev.pointerType && ev.pointerType !== 'mouse') return;
    const el = ev.target.closest && ev.target.closest('#v-zahajeni [data-go], #v-zahajeni [data-id], #v-stromy [data-go]');
    if (!el || el.classList.contains('nvk') || el.classList.contains('olc')) { if (curEl && !(el && el === curEl)) { tip.hidden = true; curEl = null; } return; }
    if (el === curEl) return;
    const node = RID.get(+(el.dataset.go || el.dataset.id)); if (!node || !node.pos) { tip.hidden = true; curEl = null; return; }
    curEl = el; const side = (node.op && node.op.side) || 'w';
    tip.innerHTML = A.miniBoard(node.pos, side, node.move) + '<div>' + esc(node.ply ? fig(label(node.ply, node.san)) : 'Výchozí pozice') + '</div>';
    tip.hidden = false; place(ev);
  });
  document.addEventListener('mousemove', ev => { if (!tip.hidden) place(ev); });
  document.addEventListener('click', () => { tip.hidden = true; curEl = null; }, true);
  addEventListener('hashchange', () => { tip.hidden = true; curEl = null; });
})();

/* ---------- Stromy: every opening's tree as one big map ---------- */
const MAPV = document.createElement('section'); MAPV.className = 'view'; MAPV.id = 'v-stromy';
document.querySelector('main') ? document.querySelector('main').appendChild(MAPV) : document.body.appendChild(MAPV);
function renderMaps(focusId) {
  const sel = focusId || A.P.mapsSel || 'all';
  const ops = OPS.filter(o => sel === 'all' || (sel === 'b' ? o.side === 'b' : sel === 'w' ? o.side === 'w' : o.id === sel));
  const chip = (v, t) => '<button class="btn' + (sel === v ? ' pri' : '') + '" data-msel="' + v + '">' + esc(t) + '</button>';
  MAPV.innerHTML = '<div class="card" style="margin-bottom:14px;padding:14px 16px"><h2 style="margin:0 0 4px">Mapy repertoáru</h2><p class="small muted" style="margin:0 0 10px">Všechny stromy, které se učíš, pohromadě. Najeď myší na tah a uvidíš pozici, kliknutím ji otevřeš ve stromu. Zeleně jsou zvládnuté úseky, oranžová tečka je na řadě k opakování, tučně tvoje tahy. ⚡ označuje místa, kde rozhodují přesné tahy. Ve zobrazení Myšlenky vidíš u každého úseku, o co v něm jde.</p>' +
    '<div class="row" style="margin-bottom:8px;align-items:center;gap:8px"><span class="small muted">Zobrazit:</span>' + mapModeHtml() + '</div><div class="mchips">' + chip('all', 'Vše') + chip('b', 'Za černé') + chip('w', 'Za bílé') + OPS.map(o => chip(o.id, o.name)).join('') + '</div></div>' +
    ops.map(o => { const st = opStats(o), m = mapCore(o, null, true);
      return '<div class="card mpsec" style="padding:14px 16px"><div class="row" style="justify-content:space-between;align-items:baseline;flex-wrap:wrap"><h3 style="margin:0">' + esc(o.name) + ' <span class="small muted" style="font-weight:400">' + (o.side === 'w' ? 'za bílé' : 'za černé') + ' · ' + st.n + ' větví · zvládnuto ' + st.known + (st.due ? ' · <span style="color:var(--red)">na řadě ' + st.due + '</span>' : '') + '</span></h3><button class="btn" data-mopen="' + o.id + '">Otevřít ve stromu</button></div>' +
        (A.P.mapMode === 'ideas' ? outlineHtml(o, null, true) : '<div class="mpw big">' + m.html + '</div>') + '</div>'; }).join('');
  bindOutline(MAPV, () => { const y = scrollY; renderMaps(); scrollTo(0, y); });
  MAPV.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { A.P.mapMode = b.dataset.mm; A.save(); renderMaps(); });
  MAPV.querySelectorAll('[data-msel]').forEach(b => b.onclick = () => { A.P.mapsSel = b.dataset.msel; A.save(); renderMaps(); });
  MAPV.querySelectorAll('[data-mopen]').forEach(b => b.onclick = () => goNode(OPS_BY_ID[b.dataset.mopen], null));
  MAPV.querySelectorAll('[data-go]').forEach(e => e.onclick = ev => { ev.stopPropagation(); const nd = RID.get(+e.dataset.go); if (nd) goNode(nd.op, nd); });
}
function goNode(o, nd) {
  location.hash = '#zahajeni';
  setTimeout(() => { openOp(o); S.tab = 'tree'; if (nd) S.node = nd; S.off = []; S.plan = null; S.story = null; MG.game = null; renderOpen(); window.scrollTo(0, 0); }, 30);
}
window.APPVIEWS.stromy = { render: () => renderMaps() };

function renderOpen() {
  if (S.mode !== 'open') return;
  const o = S.op; setTabs(true); draw();
  $('#oCrumb').innerHTML = '<a href="#zahajeni" id="oHome">Škola zahájení</a> · ' + (o.side === 'w' ? 'za bílé' : 'za černé');
  $('#oHome').onclick = e => { e.preventDefault(); renderList(); };
  $('#oTitle').textContent = o.name;
  $('#oSub').textContent = S.tab === 'ideas' ? 'Myšlenky zahájení krok za krokem. Šipky ukazují plány, otázky prověří, jestli jim rozumíš.' : S.tab === 'tree' ? (S.focus && CH[S.focus] ? 'Procházíš větev „' + CH[S.focus].name + '“. ' : '') + 'Táhni na šachovnici, klikej na tahy nebo jdi šipkou ▶.' : S.tab === 'guide' ? 'Ideje, plány a typické chyby. Tlačítkem Ukázat se pozice objeví na šachovnici.' : S.tab === 'games' ? 'Skutečné partie mistrů z tvého repertoáru, každá s příběhem a klíčovými momenty.' : 'Najdi tah, který past vyřeší.';
  if (S.tab === 'ideas') return MG.game && S.plan && S.plan.mg ? mgRender() : renderIdeas();
  if (S.tab === 'guide') return renderGuide();
  if (S.tab === 'traps') return renderTraps();
  if (S.tab === 'games') return GM.game ? gmRender() : renderGames();
  const n = S.node, mineNext = n.pos.turn === o.side;
  const notes = A.P.notes[posKey(curPos())] || [];
  let head;
  const isVar = S.var && S.var.node === S.node && (S.off.length ? S.off.every((x, i) => S.var.all[i] === x) : false);
  if (isVar) head = '<p class="note" style="font-weight:400;border-left-color:var(--blue)"><b>Varianta od trenéra:</b> ' + S.var.all.map((x, i) => i < S.off.length ? '<b>' + esc(label(x.ply, x.san)) + '</b>' : '<span class="muted">' + esc(label(x.ply, x.san)) + '</span>').join(' ') + '<br><span class="small muted">Procházej šipkami ◀ ▶. Do repertoáru se vrátíš šipkou ◀ až na začátek varianty.</span></p>';
  else if (S.off.length) { const rh = S.repHint && S.repHint.node === S.node ? S.repHint.rep : null;
    head = '<p class="note" style="font-weight:400;border-left-color:#d9822b"><b>Tvoje odbočka:</b> ' + esc(S.off.map(x => label(x.ply, x.san)).join(' ')) + '<br>' + (rh ? 'V repertoáru se tu hraje <b>' + esc(label(rh.ply, rh.san)) + '</b>' + (rh.comment ? ' (' + esc(firstSentence(rh.comment)) + ')' : '') + '. ' : '') + '<span class="small muted">Táhni dál za obě strany a ukazuj trenérovi. Pravým tlačítkem myši kreslíš šipky a značíš pole. Zpět do repertoáru se vrátíš šipkou ◀.</span></p>' +
      '<div class="row" style="margin:-4px 0 10px"><button class="btn sm" id="oOffBack">↶ Zpět do repertoáru</button></div>'; }
  else head = '<p class="note"><b>' + esc(n.ply ? label(n.ply, n.san) : 'Výchozí pozice') + '</b>' + (n.comment ? '<br>' + esc(n.comment) : (n === o.startNode || !n.ply ? '<br>' + esc(o.intro || '') : '')) + '</p>';
  let next = '';
  if (!S.off.length) {
    if (n.children.length) next = optionsHtml(o, n);
    else {
      const devs = n.chapters.map(id => CH[id]).filter(c => c && c.dev && c.path[c.path.length - 1] === n).flatMap(c => c.dev);
      next = '<p class="small muted" style="margin:0">Konec větve. Tady začíná střední hra, zeptej se lektora na plány.</p>' + (devs.length ? '<h3 style="margin-top:12px">Co když soupeř uhne</h3><ul class="ideas">' + devs.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '');
    }
  }
  const chs = n.chapters.map(id => CH[id]).filter(Boolean);
  const chList = '<details class="chs"' + (chs.length <= 6 && !S.focus ? ' open' : '') + '><summary><b>Větve z této pozice (' + chs.length + ')</b></summary>' + chs.map(c => {
    const cd = card(c.id);
    return '<div class="lrow"><div><b>' + esc(c.name) + '</b><div class="muted small">' + (cd ? 'přihrádka ' + cd.box + '/6' + (isDue(c.id) && o !== ARCH ? ' · <span style="color:var(--red)">na řadě</span>' : '') : 'nová') + (S.focus === c.id ? ' · procházíš' : '') + '</div></div>' +
      '<div class="row"><button class="btn" data-learn="' + c.id + '">Projít</button><button class="btn" data-drill="' + c.id + '">Procvičit</button></div></div>';
  }).join('') + '</details>';
  const notesH = notes.length ? '<h3 style="margin-top:12px">Tvoje poznámky k pozici</h3>' + notes.map((x, i) => '<div class="pin"><div class="small muted">' + esc(x.q) + '</div><div style="white-space:pre-wrap">' + esc(x.a) + '</div><button class="lnk small" data-unpin="' + i + '">Smazat</button></div>').join('') : '';
  const gmc = S.off.length ? 0 : gamesFor(o, n).length;
  $('#oPane').innerHTML = navHtml(o, n) + (S.off.length ? '' : mapHtml(o, n)) + head + (gmc ? '<button class="gml" data-gmnode="' + idOf(n) + '">📜 Partie mistrů z této pozice: ' + gmc + ' <span>→</span></button>' : '') + next + '<div id="oAna"></div>' + notesH + chList +
    '<details class="chs" id="oFull"' + (A.P.fullTree ? ' open' : '') + '><summary><b>Celý strom tahů</b> <span class="small muted">(všechny varianty najednou)</span></summary><div class="moves tree" style="margin-top:8px">' + treeHtml(o) + '</div></details>' +
    '<div class="row" style="margin-top:12px"><button class="btn" id="oBack">Zpět na repertoár</button></div>';
  $('#oPane').querySelectorAll('[data-id]').forEach(e => e.onclick = () => { S.node = RID.get(+e.dataset.id); S.off = []; S.evalMsg = ''; markLearned(); renderOpen(); });
  if ($('#oOffBack')) $('#oOffBack').onclick = () => { S.off = []; S.var = null; S.evalMsg = ''; renderOpen(); };
  $('#oPane').querySelectorAll('[data-go]').forEach(e => e.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); S.node = RID.get(+e.dataset.go); S.off = []; S.evalMsg = ''; markLearned(); renderOpen(); });
  $('#oPane').querySelectorAll('[data-mapop]').forEach(e => e.onclick = ev => { ev.stopPropagation(); A.P.mapsSel = e.dataset.mapop; A.save(); });
  if ($('#oOl')) { bindOutline($('#oOl'), renderOpen); const oc = $('#oOl .olc.cur'); if (oc) { const w = $('#oOl'); w.scrollTop = oc.offsetTop - w.offsetTop - 40; } }
  $('#oPane').querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { A.P.mapMode = b.dataset.mm; A.save(); renderOpen(); });
  const om = $('#oMap'); if (om) om.ontoggle = () => { A.P.mapOff = !om.open; A.save(); };
  const mw = $('#oMapW'), mc = mw && mw.querySelector('.mpb.cur');
  if (mc) { let sl = Math.min(mc.offsetLeft - 170, mc.offsetLeft + mc.offsetWidth + 190 - mw.clientWidth); sl = Math.min(mc.offsetLeft - 10, Math.max(sl, mc.offsetLeft + mc.offsetWidth + 10 - mw.clientWidth)); mw.scrollLeft = Math.max(0, sl); mw.scrollTop = Math.max(0, mc.offsetTop - mw.clientHeight / 2 + mc.offsetHeight / 2); }
  const of = $('#oFull'); if (of) of.ontoggle = () => { A.P.fullTree = of.open; A.save(); };
  const cur = $('#oPane .nvc.on'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  $('#oPane').querySelectorAll('[data-learn]').forEach(b => b.onclick = () => { S.focus = b.dataset.learn; S.node = S.op.root; S.off = []; S.evalMsg = ''; renderOpen(); A.toast('Projdi větev šipkou ▶ nebo táhni sám.'); });
  $('#oPane').querySelectorAll('[data-drill]').forEach(b => b.onclick = () => startDrill([b.dataset.drill]));
  $('#oPane').querySelectorAll('[data-unpin]').forEach(b => b.onclick = () => { const k = posKey(curPos()); A.P.notes[k].splice(+b.dataset.unpin, 1); if (!A.P.notes[k].length) delete A.P.notes[k]; A.save(); renderOpen(); });
  $('#oBack').onclick = renderList;
  const c = $('#oPane .mv.cur'), box = $('#oPane .moves');
  if (c && box) box.scrollTop = Math.max(0, c.offsetTop - box.offsetTop - box.clientHeight / 2);
  anaRender();
}
/* ---------- ideas: story mode ---------- */
const IDEAS = window.IDEAS || {};
const STEPS = () => S.lesson ? S.lesson.steps : IDEAS[S.op.id];
let storyTimer = 0;
function storyGo(i, instant) {
  MG.game = null;
  if (READ.on) readStop();
  const steps = STEPS(), st = steps[i], prev = S.story && S.story.op === S.op ? steps[S.story.i] : null;
  const r = st.fen ? { pos: C.fromFen(st.fen), list: [] } : playMoves(st.moves), lm = r.list[r.list.length - 1];
  S.story = { op: S.op, i, solved: !st.quiz, tries: 0, msg: '', cls: '' };
  const full = parseShapeList(st.shapes);
  S.plan = { pos: r.pos, shapes: [], last: lm ? lm.move : null, story: true };
  clearTimeout(storyTimer); renderOpen();
  /* animate the moves that are new since the previous step, then draw the arrows one by one */
  const pm = prev && !prev.fen ? (prev.moves || '').trim() : '', cm = (st.moves || '').trim();
  let k0 = 0;
  if (instant) k0 = r.list.length;
  else if (pm && (cm + ' ').startsWith(pm + ' ')) k0 = pm.split(/\s+/).length;
  else k0 = 0;
  k0 = Math.max(k0, r.list.length - 8);
  const plan = S.plan, frames = [];
  for (let k = k0; k < r.list.length; k++) frames.push(() => { board.set({ pos: C.apply(r.list[k].before, r.list[k].move), orient: S.orient, last: r.list[k].move, shapes: [], interactive: false }); });
  for (let k = 1; k <= full.length; k++) frames.push(() => { plan.shapes = full.slice(0, k); board.shapes(plan.shapes); });
  if (k0 < r.list.length) board.set({ pos: r.list[k0].before, orient: S.orient, last: k0 ? r.list[k0 - 1].move : null, shapes: [], interactive: false });
  const run = j => { if (S.plan !== plan || j >= frames.length) { plan.done = true; if (S.plan === plan) draw(); return; } frames[j](); storyTimer = setTimeout(() => run(j + 1), j < r.list.length - k0 ? 600 : 450); };
  storyTimer = setTimeout(() => run(0), 250);
}
function storyMove(m) {
  const st = STEPS()[S.story.i], s = S.story;
  if (!st.quiz || s.solved) { board.shake(); return; }
  const pos = S.plan.pos, san = C.san(pos, m);
  const ok = st.quiz.ok.some(x => { const mm = C.parseSan(pos, x); return mm && mm.from === m.from && mm.to === m.to; });
  if (ok) {
    s.solved = true; s.cls = 'fb-ok'; s.msg = 'Ano! ' + st.quiz.a;
    if (!S.lesson) ideaGrade(S.op.id + ':' + s.i, s.tries === 0 && !s.shown); else if (st._ref) ideaGrade(st._ref[0] + ':' + st._ref[1], s.tries === 0 && !s.shown);
    S.plan = { pos: C.apply(pos, m), shapes: parseShapeList(st.quiz.shapes), last: m, story: true, before: pos };
  } else {
    s.tries++; s.cls = 'fb-no'; s.msg = san + ' tu není hlavní myšlenka. ' + (s.tries >= 2 ? 'Klidně si ukaž řešení nebo se zeptej trenéra.' : 'Zkus to ještě jednou.'); board.shake();
  }
  renderOpen();
}
/* master games from the Lichess masters database (needs the user's own Lichess token, no permissions) */

document.addEventListener('click', ev => {
  const el = ev.target.closest && ev.target.closest('[data-gmnode]'); if (!el) return;
  ev.preventDefault(); ev.stopPropagation();
  const nd = RID.get(+el.dataset.gmnode); if (!nd) return;
  const go = () => { S.tab = 'games'; S.node = nd; S.off = []; S.plan = null; GM.game = null; renderOpen(); window.scrollTo(0, 0); };
  if (S.mode === 'open' && S.op === nd.op && location.hash === '#zahajeni') go();
  else { location.hash = '#zahajeni'; setTimeout(() => { openOp(nd.op); go(); }, 40); }
}, true);
/* ---------- master games for every branch: real games with a story (data in master-games.js) ---------- */
const GM = { game: null, from: null };
const GAMES2 = (window.MASTER_GAMES || []).map(g => Object.assign(g, { mv: g.moves.split(' ') }));
function gamesFor(o, n) {
  const p = pathOf(n).map(x => x.san), k = p.length;
  return GAMES2.filter(g => g.op === o.id && (k === 0 || (g.mv.length >= k && p.every((s, i) => g.mv[i] === s))));
}
const HR = { win: ['Výhra', 'w'], draw: ['Remíza', 'd'], loss: ['Prohra', 'l'] };
function gmLabel(ply, san) { return (ply % 2 ? ((ply + 1) / 2) + '.' : (ply / 2) + '…') + san; }
function gmBadge(g) { const d = (A.P.gmDone || {})[g.id], wb = (window.WEB_NOTES || {})[g.id] ? ' <span class="gbadge" title="Komentáře a kontext z publikovaných zdrojů">📚 ' + (Object.keys(window.WEB_NOTES[g.id].n).length ? 'komentovaná' : 'kontext') + '</span>' : ''; if (!d) return wb; return ' <span class="gbadge">' + (d.seen ? '✓ přehraná' : '') + (d.guess != null ? (d.seen ? ' · ' : '') + '🎯 ' + d.guess + ' %' : '') + '</span>' + wb; }
function renderGames() {
  const o = S.op, n = S.node || o.root, list = gamesFor(o, n), here = n.ply ? label(n.ply, n.san) : '';
  const groups = {}; list.forEach(g => { const k = g.bn || 'Ostatní'; (groups[k] = groups[k] || []).push(g); });
  const dn = gmDone(), seenN = list.filter(g => dn[g.id] && dn[g.id].seen).length, gsc = list.map(g => dn[g.id] && dn[g.id].guess).filter(x => x != null), god = gameOfDay();
  const statH = '<div class="gstat"><span>Přehráno <b>' + seenN + '</b> z ' + list.length + '</span>' + (gsc.length ? '<span>Hádej tah: <b>' + gsc.length + '</b> partií, průměr <b>' + Math.round(gsc.reduce((a, b) => a + b, 0) / gsc.length) + ' %</b></span>' : '') + (god ? '<button class="lnk" id="gmGod">⭐ Partie dne: ' + esc(god.w + ' – ' + god.b + ', ' + god.year) + '</button>' : '') + '</div>';
  $('#oPane').innerHTML = navHtml(o, n) + statH + '<p class="small muted" style="margin:4px 0 10px">Skutečné partie mistrů, které prošly ' + (here ? 'pozicí po <b>' + esc(fig(here)) + '</b>' : 'tímto zahájením') + '. Každá má příběh: kde opustila teorii, jaký plán hráči hráli a kde se rozhodlo. Výsledek je z pohledu tvé strany.' + (n.ply ? ' <a href="#" id="gmAll">Ukázat všechny partie zahájení</a>' : '') + '</p>' +
    (list.length ? Object.entries(groups).map(([k, arr]) => '<h3 style="margin:14px 0 6px">' + esc(k) + ' <span class="small muted" style="font-weight:400">(' + arr.length + ')</span></h3>' + arr.sort((a, b) => a.year - b.year).map(g =>
      '<button class="gmi" data-gm="' + g.id + '"><span class="gmr ' + HR[g.hr][1] + '">' + HR[g.hr][0] + '</span><span><b>' + esc(g.w) + ' – ' + esc(g.b) + '</b>, ' + esc(g.year) + gmBadge(g) + '<br><span class="small muted">' + esc(g.event) + ' · teorie do ' + Math.ceil(g.dev / 2) + '. tahu · ' + Math.ceil(g.mv.length / 2) + ' tahů</span></span></button>').join('')).join('')
      : '<p>Z téhle pozice nemám vzorovou partii. Vrať se o tah zpět.</p>') + '<p class="small muted" style="margin-top:14px">Partie jsou skutečné turnajové a zápasové partie ze sbírek PgnMentor. Bez bleskovek, simultánek a online partií. Příběhy a klíčové momenty vycházejí z tahů a z rozboru Stockfishem 16.</p>';
  $('#oPane').querySelectorAll('[data-id]').forEach(e => e.onclick = () => { S.node = RID.get(+e.dataset.id); renderOpen(); });
  if ($('#gmAll')) $('#gmAll').onclick = e => { e.preventDefault(); S.node = o.root; renderOpen(); };
  $('#oPane').querySelectorAll('[data-gm]').forEach(b => b.onclick = () => gmOpen(b.dataset.gm));
  if ($('#gmGod')) $('#gmGod').onclick = () => { const x = gameOfDay(); if (x.op === S.op.id) gmOpen(x.id); else gmOpenAny(x.id); };
}
function gmNotes(g) { const x = ((window.MASTER_NOTES || {})[g.op] || {})[g.id]; return x ? (Array.isArray(x) ? x : x.n) : null; }
function gmBest(g) { const x = ((window.MASTER_NOTES || {})[g.op] || {})[g.id]; return x && x.b ? x.b : null; }
function gmShapes(G) {
  if (A.P.gmArrows === false || G.guess) return [];
  const g = G.g, bst = gmBest(g), out = []; if (!bst) return out;
  const nd = G.nodes[G.i], nx = bst[G.i];
  if (nx && G.i < G.nodes.length - 1) { const m = C.parseSan(nd.pos, nx); if (m) out.push({ type: 'arrow', from: m.from, to: m.to, color: 'b' }); }
  if (G.i > 0) { const pv = G.nodes[G.i - 1], alt = bst[G.i - 1]; if (alt && alt !== pv.san && C.san(pv.pos, nd.move) !== alt) { const sw = ((g.ev[G.i - 1] - g.ev[G.i]) * (G.i % 2 ? 1 : -1)); if (sw >= 6) { const m = C.parseSan(pv.pos, alt); if (m) out.push({ type: 'arrow', from: m.from, to: m.to, color: 'y' }); } } }
  return out;
}
const PV = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
function matHtml(pos) {
  const cnt = { w: {}, b: {} }; pos.b.forEach(k => { if (k) cnt[k[0]][k[1]] = (cnt[k[0]][k[1]] || 0) + 1; });
  const full = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, gl = { w: { Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' }, b: { Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' } };
  let sw = 0, sb = 0, tw = '', tb = '';
  for (const t of ['Q', 'R', 'B', 'N', 'P']) { const lw = Math.max(0, full[t] - (cnt.w[t] || 0)), lb = Math.max(0, full[t] - (cnt.b[t] || 0)); tb += gl.w[t].repeat(lb > 0 ? 0 : 0); tw += gl.b[t].repeat(lb); tb += gl.w[t].repeat(lw); sw += lb * PV[t]; sb += lw * PV[t]; }
  const d = sw - sb;
  return '<span class="gmat"><span title="Bílý sebral">' + tw + (d > 0 ? ' <b>+' + d + '</b>' : '') + '</span><span title="Černý sebral">' + tb + (d < 0 ? ' <b>+' + (-d) + '</b>' : '') + '</span></span>';
}
function evalBar(v) { const c = Math.max(-50, Math.min(50, v)), pct = 50 + c; const t = Math.abs(v) >= 60 ? (v > 0 ? 'bílý vyhrává' : 'černý vyhrává') : ((v > 0 ? '+' : v < 0 ? '−' : '') + (Math.abs(v) / 10).toFixed(1).replace('.', ',')); return '<div class="gbar"><i style="width:' + pct + '%"></i><span>' + t + '</span></div>'; }
function gmOpen(id, ply) {
  const g = GAMES2.find(x => x.id === id); if (!g) return;
  if (!(window.MASTER_NOTES || {})[g.op]) {
    const sc = document.createElement('script'); sc.src = 'notes-' + g.op + '.js?v=' + (document.querySelector('script[src^="openings.js"]') || { src: '' }).src.split('v=')[1];
    sc.onload = () => { if (GM.game && GM.game.g === g) gmRender(); }; sc.onerror = () => {}; document.head.appendChild(sc);
  }
  const nodes = [{ pos: C.start(), move: null, san: '' }];
  for (const t of g.mv) { const p = nodes[nodes.length - 1].pos, m = C.parseSan(p, t); if (!m) break; nodes.push({ pos: C.apply(p, m), move: m, san: C.san(p, m) }); }
  if (GM.game) gmCinStop(GM.game); GM.game = { g, nodes, i: ply != null ? ply : g.dev, mode: 'view', var: null, quiz: null, qdone: {}, gs: null, cin: null }; S.tab = 'games'; renderOpen(); window.scrollTo(0, 0);
}

/* ---------- human commentary and historical context for a master game: written on demand by Gemini (the user's key), context with Google Search grounding ---------- */
const GA = { busy: null };
const gkey = () => { try { return localStorage.getItem('gemini-key') || ''; } catch (e) { return ''; } };
const gaGet = id => { try { return JSON.parse(localStorage.getItem('gmweb:' + id) || 'null'); } catch (e) { return null; } };
const gaPut = (id, v) => { try { localStorage.setItem('gmweb:' + id, JSON.stringify(v)); } catch (e) { A.toast('Komentář se nevešel do paměti prohlížeče.'); } };
async function gaModel(key) {
  try { const m = localStorage.getItem('gemini-text-model'); if (m) return m; } catch (e) {}
  let pick = 'gemini-2.5-flash';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key));
    if (r.ok) {
      const names = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''))
        .filter(n => /^gemini-[\d.]+-(flash|pro)(-latest|-preview(-[\d-]+)?)?$/.test(n));
      const score = n => { const v = parseFloat(n.split('-')[1]) || 0; return v * 10 + (/flash/.test(n) ? 20 : 0) + (/preview/.test(n) ? 0 : 1); };
      if (names.length) pick = names.sort((a, b) => score(b) - score(a))[0];
    }
  } catch (e) {}
  try { localStorage.setItem('gemini-text-model', pick); } catch (e) {}
  return pick;
}
async function gaCall(key, model, body, retried) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (r.status === 404 && !retried) { try { localStorage.removeItem('gemini-text-model'); } catch (e) {} return gaCall(key, 'gemini-2.5-flash', body, true); }
  if (!r.ok) { let t = ''; try { t = (await r.json()).error.message; } catch (e) {} const err = new Error(r.status === 429 ? 'Denní limit Gemini je vyčerpaný, zkus to zítra.' : 'Gemini odpověděl chybou ' + r.status + (t ? ': ' + t.slice(0, 160) : '')); err.status = r.status; throw err; }
  const j = await r.json(), c = (j.candidates || [])[0] || {};
  const text = ((c.content || {}).parts || []).filter(x => !x.thought && x.text).map(x => x.text).join('');
  const src = (((c.groundingMetadata || {}).groundingChunks) || []).map(x => x.web).filter(Boolean).map(w => ({ t: w.title || w.uri, u: w.uri }));
  return { text, src };
}
async function gaRun(g) {
  const key = gkey(); if (!key) { A.toast('Nejdřív vlož Gemini klíč v kartě Živý trenér.'); return; }
  if (GA.busy) return; GA.busy = { id: g.id, msg: 'Hledám na webu komentáře a kontext k partii…' }; gmRender();
  try {
    const model = await gaModel(key), mv = g.mv;
    const head = g.w + ' – ' + g.b + ', ' + g.event + (g.site && g.site !== '?' ? ', ' + g.site : '') + ', ' + g.year + ', výsledek ' + g.res;
    const moves = mv.map((s, i) => (i % 2 ? '' : (i / 2 + 1) + '. ') + s).join(' ');
    const prompt = 'Vyhledej na webu tuto šachovou partii a PUBLIKOVANÉ komentáře k ní (komentované partie v knihách a turnajových sbornících, články, chessgames.com, Wikipedie, šachové weby).\nPartie: ' + head + '.\nTahy: ' + moves + '\n\n' +
      'Úkol: 1) kontext partie: kdy a kde se hrála, turnaj nebo zápas, kolo, stav turnaje, situace a forma hráčů, zajímavosti; 2) co ke konkrétním tahům napsali skuteční komentátoři (kdo, kde). ' +
      'PRAVIDLA: Používej JEN to, co jsi skutečně našel ve zdrojích. Nic si nevymýšlej a nepiš vlastní rozbor tahů. Komentáře převyprávěj stručně vlastními slovy česky (necituj dlouhé pasáže) a u každého uveď, čí je (např. „Steinitz v International Chess Magazine“). Když ke tahům komentáře nenajdeš, nech seznam prázdný. Když něco z kontextu nevíš, vynech to. Tahy piš anglickou notací jako v zadání.\n' +
      'Odpověz POUZE jedním JSON objektem bez dalšího textu: {"kontext": "2–3 odstavce, oddělené \\n", "komentatori": ["kdo partii komentoval a kde"], "tahy": [{"ply": číslo půltahu (1 = první tah bílého), "tah": "SAN", "kdo": "komentátor", "text": "co k tahu napsal"}]}';
    const out = await gaCall(key, model, { tools: [{ google_search: {} }], contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2 } });
    const m = out.text.match(/\{[\s\S]*\}/); let j = null; try { j = m && JSON.parse(m[0]); } catch (e) {}
    if (!j) throw new Error('Gemini vrátil nečitelnou odpověď, zkus to znovu.');
    const notes = [];
    (j.tahy || []).forEach(c => { let k = +c.ply; if (c.tah && !(k >= 1 && k <= mv.length && mv[k - 1] === String(c.tah).replace(/[!?]+$/, ''))) { const cand = mv.map((x, i) => i + 1).filter(i => mv[i - 1] === String(c.tah).replace(/[!?]+$/, '')); k = cand.sort((a, b) => Math.abs(a - c.ply) - Math.abs(b - c.ply))[0]; }
      if (k >= 1 && k <= mv.length && c.text) notes[k - 1] = (notes[k - 1] ? notes[k - 1] + ' ' : '') + '📚 ' + (c.kdo ? c.kdo + ': ' : '') + String(c.text); });
    gaPut(g.id, { ctx: String(j.kontext || ''), who: (j.komentatori || []).map(String).slice(0, 6), src: out.src.slice(0, 10), notes, model, at: new Date().toISOString().slice(0, 10) });
    GA.busy = null; gmRender();
    if (!notes.filter(Boolean).length) A.toast('Komentáře k jednotlivým tahům se na webu nenašly. Zůstávají poznámky ze Stockfishe.');
  } catch (e) { GA.busy = null; gmRender(); A.toast(e.message || String(e)); }
}


/* ---------- playing modes for master games: watch (with quizzes and "what if"), guess the move, cinema ---------- */
const gmCur = G => G.var ? G.var.nodes[G.var.i] : G.nodes[G.i];
const gmDone = () => (A.P.gmDone = A.P.gmDone || {});
function gmMark(id, k, v) { const d = gmDone(), r = d[id] = d[id] || {}; if (k === 'guess') r.guess = Math.max(r.guess || 0, v); else r[k] = v; A.save(); }
function gmInteractive(G) {
  if (G.quiz) return !G.quiz.done;
  if (G.mode === 'guess') return !!(G.gs && !G.gs.busy && G.i < G.nodes.length - 1 && G.nodes[G.i].pos.turn === G.gs.side);
  return true;
}
function quizFor(G, ply) {
  if (A.P.gmQuiz === false || G.mode !== 'view' || G.qdone[ply]) return null;
  const m = G.g.story.moments.find(x => x.ply === ply && /^(sac|turn|err|herr)$/.test(x.kind)); if (!m) return null;
  const bst = (gmBest(G.g) || [])[ply - 1], played = G.nodes[ply] && G.nodes[ply].san; if (!played) return null;
  const ans = /err/.test(m.kind) ? (bst && bst !== played ? [bst] : null) : [played].concat(bst && bst !== played ? [bst] : []);
  return ans ? { ply, kind: m.kind, ans, tries: 0, fb: '', done: false } : null;
}
function quizMove(G, m) {
  const q = G.quiz, nd = G.nodes[G.i], san = C.san(nd.pos, m);
  const qs = A.P.gmQuizS = A.P.gmQuizS || { ok: 0, n: 0 };
  if (q.ans.includes(san)) {
    if (!q.tries) qs.ok++; qs.n++; A.save();
    q.done = true; q.cls = 'ok';
    q.fb = '✓ Správně, ' + fig(gmLabel(q.ply, san)) + '!' + (/err/.test(q.kind) ? ' V partii ale padlo ' + fig(gmLabel(q.ply, G.nodes[q.ply].san)) + ' a to byla chyba.' : san !== G.nodes[q.ply].san ? ' Mistr zahrál ' + fig(gmLabel(q.ply, G.nodes[q.ply].san)) + ', tvůj tah je podle Stockfishe stejně silný.' : '');
    board.set({ pos: C.apply(nd.pos, m), orient: S.orient, last: m, shapes: [], interactive: false });
    $('#gmQfb') && ($('#gmQfb').textContent = q.fb, $('#gmQfb').className = 'gqfb ok');
    setTimeout(() => { if (GM.game === G && G.quiz === q) { G.quiz = null; G.i = q.ply; gmRender(); } }, 1600);
    return;
  }
  q.tries++; board.shake();
  if (q.tries >= 2) { qs.n++; A.save(); q.done = true; q.reveal = true; q.cls = 'no'; q.fb = '✗ Řešení je ' + fig(gmLabel(q.ply, q.ans[0])) + ' (šipka na desce). Klikni na Pokračovat.'; }
  else { q.cls = 'no'; q.fb = '✗ ' + fig(san) + ' to není. Zkus to ještě jednou.'; }
  gmRender();
}
async function gsMove(G, m) {
  const gs = G.gs, nd = G.nodes[G.i], nx = G.nodes[G.i + 1]; if (!nx || gs.busy) return;
  const san = C.san(nd.pos, m), bst = (gmBest(G.g) || [])[G.i], ply = G.i + 1;
  gs.busy = true; let pts = 0, fb;
  if (san === nx.san) { pts = 3; fb = '✓ Přesně! Mistr zahrál taky ' + fig(gmLabel(ply, nx.san)) + '.'; }
  else if (bst && san === bst) { pts = 3; fb = '✓ Výborně, ' + fig(san) + ' je nejlepší tah podle Stockfishe. Mistr zahrál ' + fig(gmLabel(ply, nx.san)) + '.'; }
  else {
    gs.fb = 'Počítám, jak dobrý byl tvůj tah ' + fig(san) + '…'; gs.cls = ''; board.set({ pos: C.apply(nd.pos, m), orient: S.orient, last: m, shapes: [], interactive: false }); if ($('#gmGsFb')) $('#gmGsFb').textContent = gs.fb;
    let loss = null;
    try { if (window.Engine) { await Engine.boot(); if (Engine.status.kind === 'stockfish') { const eu = await Engine.evalWhite(C.apply(nd.pos, m), 10); loss = (G.g.ev[ply] * 10 - eu) * (nd.pos.turn === 'w' ? 1 : -1); } } } catch (e) {}
    if (GM.game !== G || G.gs !== gs) return;
    if (loss != null && loss <= 30) { pts = 2; fb = '≈ ' + fig(san) + ' je skoro stejně dobrý jako tah mistra ' + fig(gmLabel(ply, nx.san)) + '.'; }
    else if (loss != null && loss <= 90) { pts = 1; fb = '~ ' + fig(san) + ' jde, ale ' + fig(gmLabel(ply, nx.san)) + ' od mistra je lepší.'; }
    else fb = '✗ Mistr zahrál ' + fig(gmLabel(ply, nx.san)) + (loss != null ? '. Tvůj tah ' + fig(san) + ' je podle Stockfishe znatelně slabší.' : '.') + (bst && bst !== nx.san ? ' Stockfish by hrál ' + fig(bst) + '.' : '');
  }
  gs.pts += pts; gs.max += 3; gs.log.push({ ply, you: san, m: nx.san, pts }); gs.fb = fb; gs.cls = pts >= 2 ? 'ok' : pts ? 'mid' : 'no';
  G.i = ply; gs.busy = true; gmRender();
  setTimeout(() => {
    if (GM.game !== G || G.gs !== gs) return;
    if (G.i < G.nodes.length - 1) G.i++;
    gs.busy = false;
    if (G.i >= G.nodes.length - 1) gsFinish(G); else gmRender();
  }, 900);
}
function gsFinish(G) { const gs = G.gs; gs.end = true; gs.busy = false; const pct = gs.max ? Math.round(gs.pts / gs.max * 100) : 0; gmMark(G.g.id, 'guess', pct); gmRender(); }
function gsStart(G, side, from) {
  G.mode = 'guess'; G.var = null; G.quiz = null; gmCinStop(G);
  G.gs = { side, pts: 0, max: 0, log: [], fb: '', cls: '', busy: false, from };
  G.i = Math.min(from, G.nodes.length - 1);
  if (G.i < G.nodes.length - 1 && G.nodes[G.i].pos.turn !== side) G.i++;
  gmRender();
}
async function varMove(G, m) {
  if (!G.var) {
    const nx = G.nodes[G.i + 1]; if (nx && C.san(G.nodes[G.i].pos, m) === nx.san) { gmGo(G.i + 1); return; }
    G.var = { base: G.i, nodes: [G.nodes[G.i]], i: 0, ev: null };
  } else G.var.nodes.length = G.var.i + 1;
  const V = G.var, p = V.nodes[V.i].pos;
  V.nodes.push({ pos: C.apply(p, m), move: m, san: C.san(p, m) }); V.i++; V.ev = null; V.think = true; gmRender();
  try {
    if (window.Engine) { await Engine.boot(); if (Engine.status.kind === 'stockfish') {
      const pos = V.nodes[V.i].pos, r = await Engine.analyse(pos, { depth: 12 }); if (GM.game !== G || G.var !== V) return;
      const l = r.lines && r.lines[0];
      if (l) { const sg = pos.turn === 'w' ? 1 : -1; V.ev = l.mate != null ? (l.mate * sg > 0 ? 100000 : -100000) : l.score * sg; const rm = C.fromUci(pos, l.pv[0]); if (rm) { V.nodes.push({ pos: C.apply(pos, rm), move: rm, san: C.san(pos, rm) }); V.i++; } }
      else if (r.terminal) V.ev = r.terminal === 'mate' ? (pos.turn === 'w' ? -100000 : 100000) : 0;
    } }
  } catch (e) {}
  if (G.var === V) { V.think = false; gmRender(); }
}
function gmMove(m) {
  const G = GM.game; if (!G) return;
  if (G.mode === 'cinema') { gmCinStop(G); G.mode = 'view'; G.cin = null; }
  if (G.quiz) { if (!G.quiz.done) quizMove(G, m); return; }
  if (G.mode === 'guess') { gsMove(G, m); return; }
  varMove(G, m);
}
/* cinema: autoplay, stops at key moments, can read the comments aloud with the browser's Czech voice */
function sayable(t) {
  const P = { K: 'král ', Q: 'dáma ', R: 'věž ', B: 'střelec ', N: 'jezdec ' };
  return String(t || '').replace(/[📖★⚠🔥♔♟✓✗≈~]/gu, '').replace(/\([^)]*→[^)]*\)/g, '').replace(/(\d+)…/g, '$1. ').replace(/\?\?|\?!|!\?|!!/g, '').replace(/O-O-O/g, 'velká rošáda').replace(/O-O/g, 'malá rošáda')
    .replace(/\b(\d+)\.(?:…|\.\.\.)?\s?([KQRBN])?([a-h]?[1-8]?)(x)?([a-h][1-8])(=[QRBN])?([+#])?/g, (x, n, pc, dis, cap, sq, pr, ch) => n + '. ' + (pc ? P[pc] : '') + (dis || '') + (cap ? ' bere ' : ' ') + sq + (pr ? ' proměna' : '') + (ch === '+' ? ' šach' : ch === '#' ? ' mat' : ''))
    .replace(/\b([KQRBN])([a-h]?[1-8]?)(x)?([a-h][1-8])([+#])?/g, (x, pc, dis, cap, sq, ch) => P[pc] + (dis || '') + (cap ? ' bere ' : ' ') + sq + (ch === '+' ? ' šach' : ch === '#' ? ' mat' : ''))
    .replace(/…/g, ' ').replace(/(^|\s)[?!]+(?=\s|$)/g, ' ').replace(/−/g, 'mínus ').replace(/\s+/g, ' ').trim();
}
const czVoice = () => { const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || []; return vs.find(v => /^cs/i.test(v.lang)) || null; };
function gmSay(text, done) {
  if (!window.speechSynthesis || !text) { done(); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sayable(text)); u.lang = 'cs-CZ'; const v = czVoice(); if (v) u.voice = v; u.rate = 1.05;
  let fin = false; const f = () => { if (!fin) { fin = true; done(); } }; u.onend = f; u.onerror = f; setTimeout(f, 30000); speechSynthesis.speak(u);
}
function gmCinStop(G) { if (G && G.cin) { G.cin.on = false; clearTimeout(G.cin.t); } try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
function gmCinTick(G) {
  const c = G.cin; if (GM.game !== G || G.mode !== 'cinema' || !c.on) return;
  const nx = G.i + 1; if (nx >= G.nodes.length) { c.on = false; c.msg = 'Konec partie. ' + G.g.res.replace('1/2-1/2', '½–½'); gmMark(G.g.id, 'seen', 1); gmRender(); return; }
  const mo = G.g.story.moments.find(m => m.ply === nx);
  G.i = nx; c.msg = ''; if (mo && !c.paused[nx]) { c.paused[nx] = 1; c.on = false; c.msg = 'Klíčový moment. Prohlédni si pozici a pokračuj tlačítkem ▶.'; }
  gmRender();
  const note = (gmNotesCur(G) || [])[G.i - 1];
  const next = () => { if (GM.game === G && c.on) c.t = setTimeout(() => gmCinTick(G), c.read ? 500 : c.speed); };
  const san = G.nodes[G.i].san, dest = (san.match(/[a-h][1-8](?=[^a-h1-8]*$)/) || [''])[0];
  const named = note && (/^O-O/.test(san) ? /rošád/i.test(note) : dest && note.toLowerCase().includes(dest));
  if (c.read && (c.on || mo)) gmSay((named ? '' : gmLabel(G.i, san) + '. ') + (note || '') + (mo ? ' ' + mo.text.replace(/\[\[\d+\]\]/g, '') : ''), next); else next();
}
function gmNotesCur(G) {
  const ai = gaGet(G.g.id), w = (window.WEB_NOTES || {})[G.g.id], mach = gmNotes(G.g); if (!mach && !ai && !w) return null;
  const n = G.nodes.length - 1, out = [];
  for (let k = 0; k < n; k++) { const parts = []; if (w && w.n[k + 1]) parts.push('📚 ' + w.n[k + 1]); if (ai && ai.notes && ai.notes[k]) parts.push(ai.notes[k]); if (mach && mach[k]) parts.push(mach[k]); out.push(parts.join(' · ')); }
  return out;
}
function gameOfDay() {
  if (!GAMES2.length) return null;
  const d = gmDone(), pool = GAMES2.filter(g => !(d[g.id] && (d[g.id].seen || d[g.id].guess))), L = pool.length ? pool : GAMES2;
  const k = A.todayKey(); let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return L[h % L.length];
}
function gmOpenAny(id, mode) {
  const g = GAMES2.find(x => x.id === id); if (!g) return;
  const o = OPS.find(x => x.id === g.op); if (!o) return;
  if (location.hash !== '#zahajeni') location.hash = '#zahajeni';
  setTimeout(() => { openOp(o); gmOpen(id); if (mode === 'guess' && GM.game) gsStart(GM.game, o.side, g.dev); }, 60);
}

function gmGo(i) {
  const G = GM.game; if (G.mode === 'guess' && !G.gs.end) return;
  G.var = null; if (G.cin && G.cin.on && G.mode === 'cinema') gmCinStop(G);
  if (i === G.i + 1) { const q = quizFor(G, i); if (q) { G.qdone[i] = 1; G.quiz = q; gmRender(); return; } }
  G.quiz = null; G.i = Math.max(0, Math.min(G.nodes.length - 1, i)); if (G.i === G.nodes.length - 1) gmMark(G.g.id, 'seen', 1); gmRender();
}
function storyHtml(t) { return esc(t).replace(/\[\[(\d+)\]\]/g, (_, k) => { const G = GM.game, nd = G.nodes[+k]; return nd ? '<button class="gmv" data-k="' + k + '">' + esc(fig(gmLabel(+k, nd.san))) + '</button>' : ''; }); }
function evalSvg(G) {
  const ev = G.g.ev, n = ev.length, W = 600, H = 70, x = i => i / Math.max(1, n - 1) * W, y = v => H / 2 - Math.max(-150, Math.min(150, v)) / 150 * (H / 2 - 3);
  let d = 'M0 ' + H; ev.forEach((v, i) => { d += 'L' + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }); d += 'L' + W + ' ' + H + 'Z';
  const mk = G.g.story.moments.map(m => '<line x1="' + x(m.ply) + '" x2="' + x(m.ply) + '" y1="0" y2="' + H + '" class="gmk ' + m.kind + '"/>').join('');
  return '<svg class="gev" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" id="gmEv"><path d="' + d + '" class="gfill"/><line x1="0" x2="' + W + '" y1="' + H / 2 + '" y2="' + H / 2 + '" class="gmid"/>' + mk +
    '<line x1="' + x(G.dev0 = G.g.dev) + '" x2="' + x(G.g.dev) + '" y1="0" y2="' + H + '" class="gdev"/><line x1="' + x(G.i) + '" x2="' + x(G.i) + '" y1="0" y2="' + H + '" class="gcur"/></svg>';
}
function gmRender() {
  const G = GM.game, g = G.g, nd = G.nodes[G.i], cu = gmCur(G), GS = G.mode === 'guess', CIN = G.mode === 'cinema';
  const ai = gaGet(g.id), WN = (window.WEB_NOTES || {})[g.id], human = !!((ai && ai.notes && ai.notes[G.i - 1]) || (WN && WN.n[G.i])), mach = gmNotes(g);
  const NOTES = gmNotesCur(G);
  S.plan = { pos: cu.pos, shapes: [], last: cu.move, gm: true };
  let shp = G.var || GS ? [] : gmShapes(G);
  if (G.quiz) { shp = []; if (G.quiz.reveal) { const mm = C.parseSan(nd.pos, G.quiz.ans[0]); if (mm) shp = [{ type: 'arrow', from: mm.from, to: mm.to, color: 'g' }]; } }
  board.set({ pos: cu.pos, orient: S.orient, last: cu.move, shapes: shp, interactive: gmInteractive(G) });
  const sideCz = t => t === 'w' ? 'bílého' : 'černého';
  const modeBar = '<div class="gmode">' + [['view', '📖 Přehrávat'], ['guess', '🎯 Hádej tah'], ['cinema', '🎬 Kino']].map(([k, t]) => '<button class="' + (G.mode === k ? 'on' : '') + '" data-gmode="' + k + '">' + t + '</button>').join('') + '</div>';
  let panel = '';
  if (G.quiz) {
    const q = G.quiz, who = nd.pos.turn === 'w' ? 'Bílý' : 'Černý';
    panel = '<div class="gq"><b>🧩 ' + (q.kind === 'sac' ? 'Teď přijde silný úder. Najdeš ho?' : q.kind === 'turn' ? 'Tady se partie láme. Jaký tah zvolíš?' : 'Tady padla chyba. Najdi lepší tah, než se zahrál.') + '</b> <span class="small muted">' + who + ' na tahu, táhni na šachovnici.</span>' +
      '<div id="gmQfb" class="gqfb ' + (q.cls || '') + '">' + esc(q.fb) + '</div><div class="row" style="margin-top:6px">' + (q.done ? '<button class="btn pri" id="gmQgo">Pokračovat ▶</button>' : '<button class="btn" id="gmQshow">Ukázat řešení</button><button class="btn" id="gmQskip">Přeskočit</button>') + '</div></div>';
  } else if (GS) {
    const gs = G.gs, pct = gs.max ? Math.round(gs.pts / gs.max * 100) : 0;
    panel = '<div class="gq"><div class="row" style="justify-content:space-between;align-items:center"><b>🎯 Hraješ za ' + sideCz(gs.side) + '</b><span class="gscore">' + gs.pts + ' / ' + gs.max + ' bodů' + (gs.max ? ' · ' + pct + ' %' : '') + '</span></div>' +
      (gs.end ? '<p style="margin:6px 0"><b>Konec partie.</b> Trefil ses na ' + pct + ' %' + (pct >= 75 ? ', hraješ jako mistr! 🏆' : pct >= 50 ? ', slušný výkon.' : '. Projdi si partii s komentářem a zkus to za pár dní znovu.') + ' Přesných tahů: ' + gs.log.filter(x => x.pts === 3).length + ' z ' + gs.log.length + '.</p>' +
        '<div class="glog">' + gs.log.map(x => '<span class="p' + x.pts + '" title="Mistr: ' + esc(x.m) + '">' + esc(fig(gmLabel(x.ply, x.you))) + (x.you !== x.m ? ' (' + esc(fig(x.m)) + ')' : '') + '</span>').join(' ') + '</div>'
        : '<p class="small muted" style="margin:4px 0">Táhni za mistra. Přesný tah nebo nejlepší tah podle Stockfishe = 3 body, skoro stejně dobrý 2, ucházející 1.</p>') +
      '<div id="gmGsFb" class="gqfb ' + (gs.cls || '') + '">' + esc(gs.fb) + '</div>' +
      '<div class="row" style="margin-top:6px">' + (gs.end ? '<button class="btn pri" id="gsAgain">Hrát znovu</button>' : '<button class="btn" id="gsGive">Nevím, ukaž tah</button>') + '<button class="btn" id="gsSide">Hrát za ' + sideCz(gs.side === 'w' ? 'b' : 'w') + '</button><button class="btn" id="gsFrom">' + (gs.from ? 'Od začátku partie' : 'Od konce teorie') + '</button></div></div>';
  } else if (CIN) {
    const c = G.cin;
    panel = '<div class="gq"><div class="row" style="align-items:center"><button class="btn pri" id="cinPlay">' + (c.on ? '⏸ Pauza' : '▶ Přehrávat') + '</button><label class="small">Rychlost <select id="cinSpd">' + [[1500, 'rychle'], [3000, 'normálně'], [5500, 'pomalu']].map(([v, t]) => '<option value="' + v + '"' + (c.speed === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>' +
      '<label class="small"><input type="checkbox" id="cinRead"' + (c.read ? ' checked' : '') + '> 🔊 číst komentáře nahlas</label></div>' + (c.msg ? '<div class="gqfb mid">' + esc(c.msg) + '</div>' : '') + (c.read && window.speechSynthesis && !czVoice() ? '<p class="small muted" style="margin:4px 0">Prohlížeč nemá český hlas, čtení může znít divně. Hezčí výklad dá Živý trenér tlačítkem 🎙 Vyprávěj příběh.</p>' : '') + '</div>';
  } else if (G.var) {
    const V = G.var, line = V.nodes.slice(1).map((x, k) => k + 1 === V.i ? '<b><u>' + esc(fig(gmLabel(V.base + k + 1, x.san))) + '</u></b>' : '<span' + (k + 1 > V.i ? ' class="muted"' : '') + '>' + esc(fig(gmLabel(V.base + k + 1, x.san))) + '</span>').join(' '), real = G.nodes[V.base + 1];
    const fe = v => v == null ? '' : Math.abs(v) >= 50000 ? (v > 0 ? 'mat pro bílého' : 'mat pro černého') : (v > 0 ? '+' : '') + (v / 100).toFixed(1).replace('.', ',');
    panel = '<div class="gq var"><b>🔀 Co kdyby:</b> ' + line + (V.think ? ' <span class="small muted">Stockfish přemýšlí…</span>' : '') +
      '<div class="small" style="margin-top:4px">' + (V.ev != null ? 'Stockfish: <b>' + fe(V.ev) + '</b> z pohledu bílého' : '') + (real ? ' · v partii se hrálo ' + esc(fig(gmLabel(V.base + 1, real.san))) + ' (' + fe((g.ev[V.base + 1] || 0) * 10) + ')' : '') + '</div>' +
      '<div class="row" style="margin-top:6px"><button class="btn pri" id="varBack">↶ Zpět do partie</button><span class="small muted">Táhni dál za kteroukoli stranu, Stockfish odpoví. ◀ vrací tahy.</span></div></div>';
  }
  const mom = g.story.moments, momAt = {}; mom.forEach(m => momAt[m.ply] = m);
  const cur = mom.filter(m => m.ply <= G.i).pop();
  const KIND = { plan: '♟ Plán', err: '⚠ Chyba soupeře', herr: '⚠ Chyba', turn: '★ Zlom', sac: '🔥 Oběť', endg: '♔ Koncovka' };
  const mv = G.nodes.slice(1, GS && !G.gs.end ? G.i + 1 : undefined).map((m, k) => (k % 2 ? '' : '<b>' + (k / 2 + 1) + '.</b> ') + '<span class="mv' + (k + 1 === G.i ? ' cur' : '') + (k + 1 <= g.dev ? ' th' : '') + (momAt[k + 1] ? ' mo' : '') + '" data-k="' + (k + 1) + '">' + esc(fig(m.san)) + '</span>').join(' ');
  $('#oPane').innerHTML = '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px"><button class="lnk" id="gmBack">← Seznam partií</button><span class="gmr ' + HR[g.hr][1] + '">' + HR[g.hr][0] + ' ' + esc(g.res.replace('1/2-1/2', '½–½')) + '</span></div>' +
    '<h3 class="stit" style="margin:2px 0">' + esc(g.w + ' – ' + g.b) + ', ' + esc(g.year) + '</h3><p class="small muted" style="margin:0 0 8px">' + esc(g.event + (g.site && g.site !== '?' ? ', ' + g.site : '')) + '</p>' + modeBar + (GS || CIN ? panel : '') +
    (WN ? '<details class="gctx" open><summary><b>📚 Komentáře z publikovaných zdrojů</b> <span class="small muted">(' + esc(WN.who) + ')</span></summary>' + (WN.ctx || '').split(/\n+/).filter(Boolean).map(t => '<p>' + esc(t) + '</p>').join('') +
      '<p class="small muted">' + (Object.keys(WN.n).length ? 'Komentáře u ' + Object.keys(WN.n).length + ' tahů jsou stručně převyprávěné česky a označené 📚. Celé znění najdeš ve zdroji.' : 'Komentáře k jednotlivým tahům se v dostupných zdrojích nenašly, poznámky u tahů jsou ze Stockfishe.') + '</p><p class="small">Zdroje: ' + WN.src.map(x => '<a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>').join(' · ') + '</p></details>' : '') +
    (ai ? '<details class="gctx" open><summary><b>📜 Kontext a komentáře z webu</b> <span class="small muted">(dohledáno vyhledáváním Google, převyprávěl Gemini)</span></summary>' + (ai.ctx ? ai.ctx.split(/\n+/).filter(Boolean).map(t => '<p>' + esc(t) + '</p>').join('') : '<p class="muted">Kontext se nepodařilo dohledat.</p>') +
      '<p>' + (ai.notes && ai.notes.filter(Boolean).length ? '📚 Publikované komentáře k ' + ai.notes.filter(Boolean).length + (ai.notes.filter(Boolean).length === 1 ? ' tahu' : ' tahům') + ' jsou v komentované partii níže' + (ai.who && ai.who.length ? ' (' + esc(ai.who.join('; ')) + ')' : '') + '. Ostatní poznámky jsou ze Stockfishe.' : 'Komentáře k jednotlivým tahům se na webu nenašly, poznámky u tahů jsou ze Stockfishe.') + '</p>' +
      (ai.src && ai.src.length ? '<p class="small">Zdroje: ' + ai.src.map(x => '<a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>').join(' · ') + '</p>' : '') +
      '<p class="small"><button class="lnk" id="gaRedo">Hledat znovu</button></p></details>'
      : '<div class="gai">' + (GA.busy && GA.busy.id === g.id ? '<b>🔎 ' + esc(GA.busy.msg) + '</b> <span class="small muted">Trvá to asi půl minuty.</span>' : '<button class="btn pri" id="gaGo">🔎 Dohledat komentáře a kontext na webu</button> <span class="small muted">Gemini s tvým klíčem vyhledá na Googlu publikované komentáře k partii a její historii, se zdroji. Nic nedomýšlí.</span>') + '</div>') +
    '<p class="small" style="margin:4px 0 8px">Komentáře jinde: <a href="https://www.chessgames.com/perl/ezsearch.pl?search=' + encodeURIComponent(g.w + ' ' + g.b + ' ' + g.year) + '" target="_blank" rel="noopener">chessgames.com</a> · <a href="https://www.google.com/search?q=' + encodeURIComponent(g.w + ' ' + g.b + ' ' + g.year + ' annotated game') + '" target="_blank" rel="noopener">Google</a></p>' +
    (GS ? '' : '<div class="gstory"><p>' + storyHtml(g.story.intro) + '</p><p><b>Zahájení.</b> ' + storyHtml(g.story.opening) + '</p>' +
    (mom.length ? '<ol class="gmom">' + mom.map(m => '<li class="' + m.kind + (cur === m ? ' on' : '') + '"><b>' + KIND[m.kind] + '.</b> ' + storyHtml(m.text) + '</li>').join('') + '</ol>' : '') +
    '<p><b>Konec.</b> ' + storyHtml(g.story.end) + '</p></div>' +
    '<div class="small muted" style="margin:6px 0 2px">Průběh podle Stockfishe (nahoře bílý, dole černý) · klikni do grafu</div>' + evalSvg(G)) + (!GS && !CIN ? panel : '') +
    (GS ? '' : '<div class="row" style="margin:8px 0"><button class="btn" id="gm0">⏮</button><button class="btn" id="gmP">◀</button><button class="btn" id="gmN">▶</button><button class="btn" id="gmE">⏭</button><button class="btn" id="gmD">Konec teorie</button><button class="btn" id="gmNext">▶ Další moment</button><button class="btn" id="gmTell">🎙 Vyprávěj příběh</button></div>' + '<p class="small muted" style="margin:-2px 0 6px">' + (CIN ? '' : 'Tip: zahraj na šachovnici vlastní tah a uvidíš, co by se stalo. ') + '<label><input type="checkbox" id="gmQz"' + (A.P.gmQuiz === false ? '' : ' checked') + '> 🧩 kvízy v klíčových momentech</label>' + (A.P.gmQuizS && A.P.gmQuizS.n ? ' (zatím ' + A.P.gmQuizS.ok + ' z ' + A.P.gmQuizS.n + ' napoprvé)' : '') + '</p>') +
    '<div class="ginfo">' + (GS && !G.gs.end ? '' : evalBar(G.var && G.var.ev != null ? G.var.ev / 10 : g.ev[G.i] || 0)) + matHtml(cu.pos) + (GS ? '' : '<label class="small"><input type="checkbox" id="gmArr"' + (A.P.gmArrows === false ? '' : ' checked') + '> šipky (modrá = tah Stockfishe, žlutá = lepší tah místo zahraného)</label>') + '</div>' +
    (G.var ? '' : NOTES ? '<div class="gnote' + (human ? ' hum' : '') + '"><b>' + (G.i ? esc(fig(gmLabel(G.i, nd.san))) : 'Výchozí pozice') + '</b> ' + (G.i ? esc(NOTES[G.i - 1] || '') : 'Klikni na ▶ a partie se začne přehrávat s komentářem ke každému tahu.') + '</div>' +
      (GS ? '' : '<details class="gfull" id="gmFull"' + (A.P.gmFull === false ? '' : ' open') + '><summary><b>Komentovaná partie</b> <span class="small muted">(všechny tahy s komentářem)</span></summary><div class="glist">' + G.nodes.slice(1).map((m, k) => '<div class="gl' + (k + 1 === G.i ? ' cur' : '') + (k + 1 <= g.dev ? ' th' : '') + (momAt[k + 1] ? ' mo' : '') + '" data-k="' + (k + 1) + '"><b>' + esc(fig(gmLabel(k + 1, m.san))) + '</b> ' + esc(NOTES[k] || '') + '</div>').join('') + '</div></details>')
      : '<div class="small muted">Načítám komentáře…</div>') +
    '<div class="moves gmoves" style="max-height:22vh;margin-top:8px">' + mv + '</div>' +
    '<p class="small muted">Šedě jsou tahy z tvého repertoáru, žlutě klíčové momenty. Zapni Živého trenéra a zeptej se třeba „Proč tady černý hrál …c5?“</p>';
  const P = $('#oPane');
  P.querySelectorAll('[data-k]').forEach(e => e.onclick = () => gmGo(+e.dataset.k));
  $('#gmBack').onclick = () => { gmCinStop(G); GM.game = null; S.plan = null; renderOpen(); };
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  on('#gm0', () => gmGo(0)); on('#gmP', () => step(-1)); on('#gmN', () => { if (CIN && !G.cin.on) { G.cin.on = true; gmCinTick(G); return; } step(1); }); on('#gmE', () => gmGo(G.nodes.length - 1)); on('#gmD', () => gmGo(g.dev));
  P.querySelectorAll('[data-gmode]').forEach(b => b.onclick = () => {
    const k = b.dataset.gmode; if (k === G.mode) return;
    gmCinStop(G); G.var = null; G.quiz = null;
    if (k === 'guess') { gsStart(G, S.op ? S.op.side : 'b', g.dev); return; }
    G.mode = k; G.gs = null;
    if (k === 'cinema') { G.cin = { on: true, speed: A.P.gmSpd || 3000, read: !!A.P.gmRead, paused: {}, msg: '' }; if (G.i >= G.nodes.length - 1) G.i = 0; gmRender(); G.cin.t = setTimeout(() => gmCinTick(G), 700); return; }
    gmRender();
  });
  on('#gmQgo', () => { const q = G.quiz; G.quiz = null; G.i = q.ply; gmRender(); });
  on('#gmQshow', () => { const q = G.quiz; q.done = true; q.reveal = true; q.cls = 'no'; q.fb = 'Řešení je ' + fig(gmLabel(q.ply, q.ans[0])) + ' (šipka na desce).'; const qs = A.P.gmQuizS = A.P.gmQuizS || { ok: 0, n: 0 }; qs.n++; A.save(); gmRender(); });
  on('#gmQskip', () => { const q = G.quiz; G.quiz = null; G.i = q.ply; gmRender(); });
  if ($('#gmQz')) $('#gmQz').onchange = e => { A.P.gmQuiz = e.target.checked; A.save(); };
  on('#gsGive', () => { const gs = G.gs; if (gs.busy) return; const nx = G.nodes[G.i + 1]; if (!nx) return; gs.max += 3; gs.log.push({ ply: G.i + 1, you: '—', m: nx.san, pts: 0 }); gs.fb = 'Mistr zahrál ' + fig(gmLabel(G.i + 1, nx.san)) + '.'; gs.cls = 'no'; G.i++; gs.busy = true; gmRender(); setTimeout(() => { if (GM.game !== G || G.gs !== gs) return; if (G.i < G.nodes.length - 1) G.i++; gs.busy = false; if (G.i >= G.nodes.length - 1) gsFinish(G); else gmRender(); }, 900); });
  on('#gsAgain', () => gsStart(G, G.gs.side, G.gs.from));
  on('#gsSide', () => gsStart(G, G.gs.side === 'w' ? 'b' : 'w', G.gs.from));
  on('#gsFrom', () => gsStart(G, G.gs.side, G.gs.from ? 0 : g.dev));
  on('#varBack', () => { G.var = null; gmRender(); });
  on('#cinPlay', () => { const c = G.cin; if (c.on) gmCinStop(G); else { c.on = true; if (G.i >= G.nodes.length - 1) G.i = 0; gmRender(); gmCinTick(G); return; } gmRender(); });
  if ($('#cinSpd')) $('#cinSpd').onchange = e => { G.cin.speed = A.P.gmSpd = +e.target.value; A.save(); };
  if ($('#cinRead')) $('#cinRead').onchange = e => { G.cin.read = A.P.gmRead = e.target.checked; A.save(); if (!e.target.checked) try { speechSynthesis.cancel(); } catch (x) {} gmRender(); };
  if ($('#gmArr')) $('#gmArr').onchange = e => { A.P.gmArrows = e.target.checked; A.save(); gmRender(); };
  if ($('#gaGo')) $('#gaGo').onclick = () => gaRun(g);
  if ($('#gaRedo')) $('#gaRedo').onclick = () => { try { localStorage.removeItem('gmweb:' + g.id); } catch (e) {} gaRun(g); };
  if ($('#gmTell')) $('#gmTell').onclick = () => { if (!window.LIVE || !LIVE.ready()) { A.toast('Zapni nahoře Živého trenéra a pak klikni znovu.'); return; } LIVE.event('[Žák chce slyšet příběh partie] Vyprávěj mu jako trenér příběh partie ' + g.w + ' – ' + g.b + ' (' + g.year + '): jak se vyvíjelo zahájení, jaký plán hráli, kde se partie zlomila a proč. Postupně ho prováděj klíčovými momenty, u každého ho požádej, ať si ho na šachovnici otevře (tlačítko Další moment), a vysvětli plán, ne jen hodnocení. Data máš v get_position.', true); };
  if ($('#gmNext')) $('#gmNext').onclick = () => { const nx = mom.find(m => m.ply > G.i); gmGo(nx ? nx.ply : G.nodes.length - 1); };
  if ($('#gmEv')) $('#gmEv').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); gmGo(Math.round((e.clientX - r.left) / r.width * (g.ev.length - 1))); };
  const c = P.querySelector('.gmoves .mv.cur'); if (c) { const box = P.querySelector('.gmoves'); box.scrollTop = c.offsetTop - box.offsetTop - 40; }
  const gl = P.querySelector('.glist .gl.cur'); if (gl) { const box = P.querySelector('.glist'); box.scrollTop = gl.offsetTop - box.offsetTop - 60; }
  const gf = $('#gmFull'); if (gf) gf.ontoggle = () => { A.P.gmFull = gf.open; A.save(); };
}

const MG = { open: false, cache: {}, game: null };
const lt = () => { try { return localStorage.getItem('lichess-token') || ''; } catch (e) { return ''; } };
const fenFull = p => C.fen(p) + ' 0 1';
function mgTokenForm(msg) {
  return '<p style="margin:6px 0">' + (msg ? esc(msg) + ' ' : '') + 'Databáze partií mistrů na Lichessu teď chce přihlášení. Stačí jednorázově vytvořit osobní klíč <b>bez jakýchkoli oprávnění</b>:</p>' +
    '<ol style="margin:4px 0 8px 18px;padding:0"><li><a href="https://lichess.org/account/oauth/token/create?description=Sachovy+trener" target="_blank" rel="noopener">Otevři Lichess → Vytvořit API klíč</a>, nic nezaškrtávej a dej Vytvořit.</li><li>Zkopírovaný klíč (lip_…) vlož sem. Zůstane jen v tomto prohlížeči.</li></ol>' +
    '<div class="in" style="display:flex;gap:6px"><input type="password" id="mgTok" placeholder="lip_…" aria-label="Lichess API klíč" style="flex:1;min-height:40px;font:inherit;padding:6px 10px;border:1px solid var(--line);border-radius:4px;background:var(--panel2);color:var(--ink)"><button class="btn" id="mgTokS">Uložit</button></div>' +
    '<p style="margin:8px 0 0"><a href="https://lichess.org/analysis/standard/' + encodeURIComponent(C.fen(S.plan.pos)).replace(/%2F/g, '/').replace(/%20/g, '_') + '#explorer" target="_blank" rel="noopener">Nebo otevři tuhle pozici v průzkumníku na Lichessu</a></p>';
}
async function mgLoad() {
  const box = $('#mgList'); if (!box || !S.plan) return;
  const pos = S.plan.before || S.plan.pos, key = C.fen(pos);
  const tok = lt();
  const wire = () => { const b = $('#mgTokS'); if (b) b.onclick = () => { const v = $('#mgTok').value.trim(); if (!/^lip_\w{10,}$/.test(v)) { $('#mgTok').focus(); return; } try { localStorage.setItem('lichess-token', v); } catch (e) {} MG.cache = {}; mgLoad(); }; };
  if (!tok) { box.innerHTML = mgTokenForm(''); wire(); return; }
  let data = MG.cache[key];
  if (!data) {
    box.textContent = 'Hledám partie mistrů…';
    try {
      const r = await fetch('https://explorer.lichess.ovh/masters?topGames=6&moves=0&fen=' + encodeURIComponent(fenFull(pos)), { headers: { Authorization: 'Bearer ' + tok } });
      if (r.status === 401 || r.status === 403) { try { localStorage.removeItem('lichess-token'); } catch (e) {} box.innerHTML = mgTokenForm('Klíč nefunguje.'); wire(); return; }
      if (!r.ok) { box.innerHTML = mgTokenForm('Lichess odpověděl chybou ' + r.status + '.'); wire(); return; }
      data = MG.cache[key] = await r.json();
    } catch (e) { box.innerHTML = mgTokenForm('Spojení s databází se nepovedlo.'); wire(); return; }
  }
  if (S.plan && C.fen(S.plan.before || S.plan.pos) !== key) return;
  const g = data.topGames || [];
  box.innerHTML = g.length ? '<p style="margin:4px 0">Nejlepší partie z databáze mistrů, ve kterých vznikla tahle pozice. Klikni a přehraj si, jak plán fungoval v praxi.</p>' + g.map((x, i) => '<button class="klink" data-mg="' + i + '">' + (x.winner === 'white' ? '1-0' : x.winner === 'black' ? '0-1' : '½') + ' · <b>' + esc(x.white.name) + '</b> (' + x.white.rating + ') – <b>' + esc(x.black.name) + '</b> (' + x.black.rating + '), ' + x.year + '</button>').join('') : 'V databázi mistrů tahle přesná pozice není. Zkus předchozí krok.';
  box.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => mgOpen(g[+b.dataset.mg], key));
}
async function mgOpen(x, key) {
  const box = $('#mgList'); box.textContent = 'Načítám partii…';
  try {
    const r = await fetch('https://explorer.lichess.ovh/masters/pgn/' + encodeURIComponent(x.id), { headers: { Authorization: 'Bearer ' + lt() } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const pgn = await r.text(), body = pgn.replace(/^\[.*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ').replace(/\([^()]*\)/g, ' ');
    const nodes = [{ pos: C.start(), move: null, san: '' }];
    for (let t of body.split(/\s+/)) { t = t.replace(/^\d+\.+/, '').replace(/[!?]+$/, ''); if (!t || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)) continue; const p = nodes[nodes.length - 1].pos, m = C.parseSan(p, t.replace(/[+#]$/, '')) || C.parseSan(p, t); if (!m) break; nodes.push({ pos: C.apply(p, m), move: m, san: C.san(p, m) }); }
    let at = nodes.findIndex(n => C.fen(n.pos) === key); if (at < 0) at = 0;
    MG.game = { x, nodes, i: at, start: at, back: { op: S.op, i: S.story.i } };
    mgRender();
  } catch (e) { box.textContent = 'Partii se nepodařilo načíst (' + (e.message || e) + ').'; }
}
function mgRender() {
  const G = MG.game, n = G.nodes[G.i];
  S.plan = { pos: n.pos, shapes: [], last: n.move, story: true, mg: true };
  board.set({ pos: n.pos, orient: S.orient, last: n.move, shapes: [], interactive: false });
  const mv = G.nodes.slice(1, GS && !G.gs.end ? G.i + 1 : undefined).map((m, k) => (k % 2 ? '' : '<b>' + (k / 2 + 1) + '.</b> ') + '<span class="mv' + (k + 1 === G.i ? ' cur' : '') + (k + 1 === G.start ? ' mine' : '') + '" data-k="' + (k + 1) + '">' + esc(A.fig ? A.fig(m.san) : m.san) + '</span>').join(' ');
  $('#oPane').innerHTML = '<p class="small muted" style="margin:0">Vzorová partie · pozice z myšlenky je zvýrazněná modře</p><h3 class="stit">' + esc(G.x.white.name + ' – ' + G.x.black.name + ', ' + G.x.year) + '</h3>' +
    '<div class="moves" style="max-height:34vh">' + mv + '</div><div class="row" style="margin-top:10px"><button class="btn" id="mgP">◀</button><button class="btn" id="mgN">▶</button><button class="btn" id="mgS">K pozici z myšlenky</button><button class="btn pri" id="mgB">Zpět k myšlence</button></div>' +
    '<p class="small muted">Zapni Živého trenéra a zeptej se: „Jak tady bílý (černý) provedl ten plán?“</p>';
  const go = i => { G.i = Math.max(0, Math.min(G.nodes.length - 1, i)); mgRender(); };
  $('#mgP').onclick = () => go(G.i - 1); $('#mgN').onclick = () => go(G.i + 1); $('#mgS').onclick = () => go(G.start);
  $('#mgB').onclick = () => { const b = G.back; MG.game = null; S.story = null; storyGo(b.i, true); };
  $('#oPane').querySelectorAll('[data-k]').forEach(e => e.onclick = () => go(+e.dataset.k));
  const c = $('#oPane .mv.cur'), bx = $('#oPane .moves'); if (c && bx) bx.scrollTop = Math.max(0, c.offsetTop - bx.offsetTop - bx.clientHeight / 2);
}
/* spaced review of idea questions: solved questions come back in Dnes */
function ideaGrade(key, good) {
  A.P.ideas = A.P.ideas || {}; const c = A.P.ideas[key] || { box: 0 };
  c.box = good ? Math.min(INTERVALS.length - 1, (c.box || 0) + 1) : 1; c.due = addDays(INTERVALS[c.box]); c.last = A.todayKey();
  A.P.ideas[key] = c; A.save();
  if (S.review && S.review.length) S.reviewDone = (S.reviewDone || 0) + 1;
}
const ideasDue = () => Object.entries(A.P.ideas || {}).filter(([k, c]) => c.due <= A.todayKey() && IDEAS[k.split(':')[0]] && OPS_BY_ID[k.split(':')[0]]).map(([k]) => k);
function nextReview() {
  const k = S.review && S.review.shift();
  if (!k) { S.review = null; A.markDaily('rep'); A.toast('Myšlenky zopakované. 👍'); renderOpen(); return; }
  const [id, i] = k.split(':'); const o = OPS_BY_ID[id];
  S.mode = 'open'; S.op = o; S.off = []; S.evalMsg = ''; S.tab = 'ideas'; S.orient = o.side; S.focus = null; S.node = o.startNode;
  S.story = null; storyGo(+i, true);
}
/* reading a step aloud: sentence by sentence, the board shows what the sentence talks about */
const READ = { on: false, auto: false, tok: 0 };
function sentSquares(t) {
  const out = new Set();
  for (const m of t.matchAll(/(?:^|[^A-Za-z0-9])(?:[KQRBN]?[a-h]?x?)([a-h][1-8])(?![0-9])/g)) out.add(m[1]);
  for (const m of t.matchAll(/([a-h][1-8])[–-]([a-h][1-8])/g)) { out.add(m[1]); out.add(m[2]); }
  return [...out];
}
function sentShapes(t, all) {
  const sq = sentSquares(t).map(x => C.sqIdx(x)); if (!sq.length) return all;
  const hit = all.filter(h => h.type === 'arrow' ? sq.includes(h.from) || sq.includes(h.to) : sq.includes(h.sq));
  const covered = new Set(hit.flatMap(h => h.type === 'arrow' ? [h.from, h.to] : [h.sq]));
  return hit.concat(sq.filter(x => !covered.has(x)).map(x => ({ type: 'square', sq: x, color: 'y' })));
}
function readStop() { READ.on = false; READ.tok++; A.stopSpeech(); document.querySelectorAll('#oPane .rs').forEach(e => e.classList.remove('on')); const b = $('#sRead'); if (b) b.textContent = '🔊 Přečíst'; if (S.plan && S.plan.story) draw(); }
async function readStep() {
  const steps = STEPS(), st = steps[S.story.i], q = st.quiz;
  const text = (st.t + '. ') + (st.txt || '') + (q ? ' ' + (S.story.solved ? S.story.msg : q.ask) : '');
  if (window.LIVE && window.LIVE.ready && window.LIVE.ready()) { window.LIVE.narrate(text); A.toast('Čte Živý trenér.'); return; }
  READ.on = true; const tok = ++READ.tok; $('#sRead').textContent = '■ Zastavit';
  const el = $('#oPane .stxt'), all = (S.plan.shapes && S.plan.shapes.length ? S.plan.shapes : parseShapeList(st.shapes));
  const sents = (st.txt || '').match(/[^.!?]+[.!?]*(?:\s|$)/g) || [];
  if (el && sents.length) el.innerHTML = sents.map((x, i) => '<span class="rs" data-r="' + i + '">' + esc(x) + '</span>').join('');
  try { await A.speakText(st.t); } catch (e) {}
  for (let i = 0; i < sents.length; i++) {
    if (tok !== READ.tok) return;
    document.querySelectorAll('#oPane .rs').forEach(e => e.classList.toggle('on', +e.dataset.r === i));
    board.shapes(sentShapes(sents[i], all));
    try { await A.speakText(sents[i]); } catch (e) { return readStop(); }
  }
  if (tok !== READ.tok) return;
  if (q && !S.story.solved) { try { await A.speakText(q.ask); } catch (e) {} readStop(); return; }
  readStop();
  if (READ.auto && S.story.i < steps.length - 1) {
    storyGo(S.story.i + 1); const t2 = READ.tok, plan = S.plan;
    const wait = () => { if (t2 !== READ.tok || S.tab !== 'ideas' || S.plan !== plan) return; if (plan.done) readStep(); else setTimeout(wait, 200); };
    setTimeout(wait, 300);
  }
}
function renderIdeas() {
  const steps = STEPS(), s = S.story, st = steps[s.i], q = st.quiz;
  board.set({ pos: S.plan.pos, orient: S.orient, last: S.plan.last, shapes: S.plan.shapes, interactive: !!q && !s.solved });
  $('#oPane').innerHTML = '<div class="sprog">' + steps.map((x, i) => '<button class="' + (i === s.i ? 'on' : '') + (x.quiz ? ' q' : '') + '" data-si="' + i + '" aria-label="Krok ' + (i + 1) + '">' + (x.quiz ? '?' : i + 1) + '</button>').join('') + '</div>' +
    (S.review ? '<p class="small muted" style="margin:0">Opakování myšlenek · ' + esc(S.op.name) + '</p>' : '') +
    (S.lesson ? '<p class="small muted" style="margin:0">Lekce z plánu · ' + esc(S.lesson.title) + ' · krok ' + (s.i + 1) + '/' + steps.length + '</p>' : '') +
    '<h3 class="stit">' + esc(st.t) + '</h3>' +
    (st.txt ? '<p class="stxt">' + esc(st.txt) + '</p>' : '') +
    (q ? '<p class="note ' + (s.cls || '') + '" style="font-weight:400">' + esc(s.msg || q.ask) + '</p>' + (!s.solved && s.tries >= 1 ? '<button class="btn sm" id="sShow">Ukázat řešení</button>' : '') : '') +
    '<div class="row" style="margin-top:12px"><button class="btn" id="sPrev"' + (s.i ? '' : ' disabled') + '>◀ Předchozí</button>' +
    (S.review && s.solved ? '<button class="btn pri" id="sRev">Další myšlenka k zopakování ▶ (' + S.review.length + ')</button>' : '') +
    (S.lesson && s.i === steps.length - 1 && s.solved ? '<button class="btn pri" id="sLesDone">Lekce hotová ✓</button>' : S.review && !s.solved ? '' : s.i < steps.length - 1 ? '<button class="btn' + (S.review ? '' : ' pri') + '" id="sNext">Další ▶</button>' : '<button class="btn pri" id="sTree">Projít strom tahů</button>') +
    '<button class="btn" id="sReplay" title="Přehrát znovu">↻</button><button class="btn" id="sRead">' + (READ.on ? '■ Zastavit' : '🔊 Přečíst') + '</button></div>' +
    '<label class="small hchk" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="sAuto"' + (READ.auto ? ' checked' : '') + '> Číst dál a pokračovat dalšími kroky</label>' +
    '<p class="small muted" style="margin-top:10px">Zeptej se trenéra: „Proč je tady tenhle plán dobrý?“ nebo „Co když soupeř zahraje něco jiného?“</p>' +
    '<details class="mg" id="mgBox"' + (MG.open ? ' open' : '') + '><summary><b>Vzorové partie mistrů z této pozice</b></summary><div id="mgList" class="small muted">Načítám…</div></details>';
  $('#oPane').querySelectorAll('[data-si]').forEach(b => b.onclick = () => storyGo(+b.dataset.si));
  $('#sPrev').onclick = () => storyGo(s.i - 1, true);
  if ($('#sNext')) $('#sNext').onclick = () => storyGo(s.i + 1);
  if ($('#sTree')) $('#sTree').onclick = () => { S.tab = 'tree'; S.plan = null; renderOpen(); };
  $('#sReplay').onclick = () => { const keep = s.i; S.story = null; storyGo(keep); };
  if ($('#sRev')) $('#sRev').onclick = () => nextReview();
  if ($('#sLesDone')) $('#sLesDone').onclick = () => { const L = S.lesson; S.lesson = null; S.story = null; S.mode = 'list'; if (L.onDone) L.onDone(); };
  $('#mgBox').ontoggle = () => { MG.open = $('#mgBox').open; if (MG.open) mgLoad(); };
  if (MG.open) mgLoad();
  $('#sRead').onclick = () => { if (READ.on) readStop(); else readStep(); };
  $('#sAuto').onchange = e => { READ.auto = e.target.checked; };
  if ($('#sShow')) $('#sShow').onclick = () => { const mm = C.parseSan(S.plan.pos, q.ok[0]); if (mm) { s.shown = true; storyMove(mm); } };
}
function renderGuide() {
  const g = S.op.guide;
  const GP = (window.GUIDE_POS || {})[S.op.id] || {};
  const sec2 = (t, arr, k) => arr && arr.length ? '<h3 style="margin-top:14px">' + t + '</h3><ul class="ideas gpl">' + arr.map((x, i) => { const key = k + ':' + i, on = S.plan && S.plan.i === key;
    return '<li' + (on ? ' class="on"' : '') + '>' + esc(x) + (GP[key] ? ' <button class="btn sm" data-gp="' + key + '">' + (on ? 'Na šachovnici ✓' : 'Ukázat') + '</button>' : '') + '</li>'; }).join('') + '</ul>' : '';
  $('#oPane').innerHTML = '<p style="margin-top:0">' + esc(S.op.intro) + '</p><h3>Pěšcová struktura</h3><p>' + esc(g.structure) + '</p><h3 style="margin-top:14px">Plány</h3>' +
    g.plans.map((p, i) => '<div class="plan' + (S.plan && S.plan.i === i ? ' on' : '') + '"><b>' + esc(p.t) + '</b><p style="margin:4px 0 6px">' + esc(p.txt) + '</p><button class="btn sm" data-plan="' + i + '">Ukázat na šachovnici</button></div>').join('') +
    sec2('Typické manévry', g.maneuvers, 'maneuvers') + sec2('Taktické motivy', g.tactics, 'tactics') + sec2('Typické koncovky', g.endgames, 'endgames') + sec2('Časté chyby na tvé úrovni', g.mistakes, 'mistakes') +
    '<div class="row" style="margin-top:12px"><button class="btn pri" id="oQuiz">Vyzkoušej mě z plánů</button><button class="btn" id="oBack">Zpět na repertoár</button></div>';
  $('#oPane').querySelectorAll('[data-plan]').forEach(b => b.onclick = () => {
    const i = +b.dataset.plan, p = g.plans[i], r = playMoves(p.moves), lm = r.list[r.list.length - 1];
    S.plan = { i, pos: r.pos, shapes: parseShapeList(p.shapes), last: lm ? lm.move : null, text: r.list.map((x, k) => plain(k + 1, C.san(x.before, x.move))).join(' ') };
    renderOpen();
  });
  $('#oPane').querySelectorAll('[data-gp]').forEach(b => b.onclick = () => {
    const key = b.dataset.gp, d = GP[key], [k, i] = key.split(':'), txt = (g[k] || [])[+i] || '';
    const r = d.fen ? { pos: C.fromFen(d.fen), list: [] } : playMoves(d.moves), lm = r.list[r.list.length - 1];
    S.plan = { i: key, pos: r.pos, shapes: parseShapeList(d.shapes), last: lm ? lm.move : null, text: (r.list.length ? r.list.map((x, k2) => plain(k2 + 1, C.san(x.before, x.move))).join(' ') : 'pozice ' + d.fen) + ' · ' + txt };
    const y = b.getBoundingClientRect().top; renderOpen();
    const nb = $('#oPane [data-gp="' + key + '"]'); if (nb) window.scrollBy(0, nb.getBoundingClientRect().top - y);
    if (innerWidth < 900) { const bd = document.querySelector('#v-zahajeni .board'); if (bd) bd.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  $('#oQuiz').onclick = () => tutor.ask('Vyzkoušej mě: polož mi jednu otázku k plánům a idejím tohoto zahájení v pozici na šachovnici. Neprozrazuj odpověď a počkej, co odpovím.', 'Vyzkoušej mě z plánů', 'quiz');
  $('#oBack').onclick = renderList;
}
function renderTraps() {
  $('#oPane').innerHTML = '<p class="muted small" style="margin-top:0">Každá past je pozice z tvého repertoáru, kde jedna strana udělala přirozenou chybu. Najdi tah, který ji potrestá, a zapamatuj si, čeho se vyvarovat.</p>' +
    S.op.traps.map(t => '<div class="lrow"><div><b>' + esc(t.title) + '</b><div class="muted small">' + ((A.P.traps || {})[t.id] ? 'vyřešeno' : 'nevyřešeno') + ' · najdi tah za ' + (t.find === 'w' ? 'bílé' : 'černé') + '</div></div><button class="btn" data-trap="' + t.id + '">Řešit</button></div>').join('') +
    '<div class="row" style="margin-top:12px"><button class="btn" id="oBack">Zpět na repertoár</button></div>';
  $('#oPane').querySelectorAll('[data-trap]').forEach(b => b.onclick = () => startTrap(S.op.traps.find(t => t.id === b.dataset.trap)));
  $('#oBack').onclick = renderList;
}

/* ---------- traps ---------- */
function startTrap(t) {
  const r = playMoves(t.moves), lm = r.list[r.list.length - 1];
  S.mode = 'trap'; S.orient = t.find; S.evalMsg = '';
  S.trap = { t, pos: r.pos, last: lm ? lm.move : null, done: false, tries: 0, msg: 'Na tahu jsou ' + (t.find === 'w' ? 'bílí' : 'černí') + '. Najdi nejsilnější tah.', cls: '', text: r.list.map((x, k) => plain(k + 1, C.san(x.before, x.move))).join(' ') };
  tutor.reset(); renderTrap();
}
function renderTrap() {
  const s = S.trap; draw(); setTabs(false);
  $('#oTitle').textContent = s.t.title; $('#oSub').textContent = 'Past · ' + S.op.name;
  $('#oPane').innerHTML = '<p class="small muted" style="margin-top:0">' + esc(s.text) + '</p><p class="note ' + s.cls + '" style="font-weight:400">' + esc(s.msg) + '</p>' +
    '<div class="row">' + (s.done ? '' : '<button class="btn" id="tHint">Nápověda</button><button class="btn" id="tShow">Ukaž řešení</button>') + '<button class="btn" id="tBack">Zpět na pasti</button></div>';
  if ($('#tHint')) $('#tHint').onclick = () => { const m = C.parseSan(s.pos, s.t.solution); draw([{ type: 'square', sq: m.from, color: 'y' }]); s.tries++; };
  if ($('#tShow')) $('#tShow').onclick = () => { s.tries++; solveTrap(false); };
  $('#tBack').onclick = () => { S.mode = 'open'; S.tab = 'traps'; S.orient = S.op.side; tutor.reset(); renderOpen(); };
}
function solveTrap(ok) {
  const s = S.trap, m = C.parseSan(s.pos, s.t.solution);
  s.done = true; s.cls = ok ? 'fb-ok' : '';
  s.msg = (ok ? 'Správně, ' : 'Řešení: ') + s.t.solution + '. ' + s.t.text;
  s.last = m; s.pos = C.apply(s.pos, m); s.text += ' ' + s.t.solution;
  if (ok && !s.tries) { A.P.traps = A.P.traps || {}; A.P.traps[s.t.id] = true; A.save(); }
  renderTrap();
}

/* ---------- drill ---------- */
function startDrill(ids) {
  ids = ids.filter(id => CH[id]); if (!ids.length) return;
  S.drill = { queue: ids.slice(), ch: null, k: 0, mistakes: 0, waiting: false, msg: '', cls: '' };
  nextDrill();
}
function leaveDrill(end, focus) {
  S.drill = null;
  if (S.op) { S.mode = 'open'; S.tab = 'tree'; S.node = end || S.op.startNode; S.focus = focus || null; S.orient = S.op.side; renderOpen(); } else renderList();
}
function nextDrill() {
  const d = S.drill, id = d.queue.shift();
  if (!id) { A.markDaily('rep'); A.save(); A.toast('Opakování hotovo.'); leaveDrill(); return; }
  const c = CH[id]; S.op = c.op; S.mode = 'drill'; S.plan = null; S.off = []; S.evalMsg = '';
  d.ch = c; d.k = 0; d.mistakes = 0; d.cls = ''; S.orient = c.op.side; tutor.reset();
  d.msg = 'Zahraj větev „' + c.name + '“ zpaměti za ' + (c.op.side === 'w' ? 'bílé' : 'černé') + '. Tahy soupeře se zahrají samy.';
  autoOpp();
}
function autoOpp() {
  const d = S.drill; renderDrill();
  if (d.k >= d.ch.path.length) return finishLine();
  if (curPos().turn !== d.ch.op.side) { d.waiting = true; setTimeout(() => { if (S.drill !== d || S.mode !== 'drill') return; d.k++; d.waiting = false; autoOpp(); }, 450); }
}
function renderDrill() {
  const d = S.drill; draw(); setTabs(false);
  $('#oCrumb').textContent = 'Škola zahájení · opakování'; $('#oTitle').textContent = d.ch.op.name;
  $('#oSub').textContent = d.ch.name + (d.queue.length ? ' · ve frontě ještě ' + d.queue.length : '');
  $('#oPane').innerHTML = '<p class="note ' + d.cls + '" style="font-weight:400">' + esc(d.msg) + '</p><div class="row"><button class="btn" id="oHint">Nápověda</button>' +
    (d.wrong ? '<button class="btn" id="oExpW">🔀 Prozkoumat můj tah ' + esc(d.wrong.san) + '</button>' : '<button class="btn" id="oExp">🔀 Odbočit a zkoušet vlastní tahy</button>') + '<button class="btn" id="oStop">Ukončit</button></div>';
  const explore = extra => { const node = d.k ? d.ch.path[d.k - 1] : d.ch.op.root, op = d.ch.op, cid = d.ch.id; S.drill = null; S.op = op; S.mode = 'open'; S.tab = 'tree'; S.plan = null; S.node = node; S.focus = cid; S.orient = op.side; S.off = extra ? [extra] : []; S.evalMsg = ''; renderOpen();
    A.toast('Volné zkoušení: táhni za obě strany. K opakování se vrátíš přes Procvičit.'); };
  if ($('#oExp')) $('#oExp').onclick = () => explore(null);
  if ($('#oExpW')) $('#oExpW').onclick = () => { const w = d.wrong; S.repHint = { node: d.k ? d.ch.path[d.k - 1] : d.ch.op.root, rep: d.ch.path[d.k] }; explore(w); };
  $('#oHint').onclick = () => { const t = d.ch.path[d.k]; if (!t) return; d.mistakes++; draw([{ type: 'arrow', from: t.move.from, to: t.move.to, color: 'b' }]); };
  $('#oStop').onclick = () => leaveDrill();
}
function finishLine() {
  const d = S.drill, c = d.ch, old = card(c.id) || { box: 0 };
  const box = d.mistakes ? 1 : Math.min(6, (old.box || 0) + 1);
  if (ACTIVE.includes(c.id)) { A.P.rep[c.id] = { box, due: addDays(INTERVALS[box]), last: A.todayKey() }; A.save(); }
  d.cls = d.mistakes ? 'fb-no' : 'fb-ok';
  d.msg = d.mistakes ? 'Větev dokončena s ' + d.mistakes + ' chybami. Zopakuješ ji zítra.' : 'Bez chyby. Další opakování za ' + INTERVALS[box] + ' dní.';
  const end = c.path[c.path.length - 1]; if (end && end.comment) d.msg += ' ' + end.comment;
  renderDrill();
  $('#oPane .row').innerHTML = '<button class="btn pri" id="oNextL">' + (d.queue.length ? 'Další větev' : 'Hotovo') + '</button><button class="btn" id="oOpenT">Otevřít ve stromu</button>';
  $('#oNextL').onclick = nextDrill;
  $('#oOpenT').onclick = () => leaveDrill(end, c.id);
}

/* ---------- moves on the board ---------- */
/* ---------- analysis: Lichess cloud evaluation (Stockfish on Lichess servers), local Stockfish as fallback ---------- */
const ANA = { cache: {}, tok: 0 };
const anaOn = () => !!A.P.anaOn || S.off.length > 0;
function fmtEval(l, turn) {
  if (l.mate != null) return (l.mate > 0 ? '#' : '#-') + Math.abs(l.mate);
  return (l.cp > 0 ? '+' : '') + (l.cp / 100).toFixed(1).replace('.', ',');
}
async function anaGet(pos) {
  const k = C.fen(pos); if (ANA.cache[k]) return ANA.cache[k];
  try {
    const r = await fetch('https://lichess.org/api/cloud-eval?multiPv=3&fen=' + encodeURIComponent(k + ' 0 1'));
    if (r.ok) { const j = await r.json(); return ANA.cache[k] = { src: 'Lichess cloud, hloubka ' + j.depth, lines: j.pvs.map(v => ({ cp: v.cp != null ? v.cp : null, mate: v.mate != null ? v.mate : null, uci: v.moves.split(' ') })) }; }
  } catch (e) {}
  if (!window.Engine) return null;
  await Engine.boot(); if (Engine.status.kind !== 'stockfish') return null;
  const res = await Engine.analyse(pos, { depth: 16, multipv: 3 }), sg = pos.turn === 'w' ? 1 : -1;
  return ANA.cache[k] = { src: 'Stockfish v prohlížeči, hloubka 16', lines: res.lines.map(l => ({ cp: l.mate != null ? null : l.score * sg, mate: l.mate != null ? l.mate * sg : null, uci: l.pv })) };
}
async function anaRender() {
  const box = $('#oAna'); if (!box || S.mode !== 'open' || S.tab !== 'tree') return;
  const pos = curPos(), lfen = C.fen(pos).split(' ').slice(0, 2).join('_').replace(/ /g, '_');
  const link = '';
  void lfen;
  if (!anaOn()) { box.innerHTML = '<div class="row" style="margin:8px 0"><button class="btn sm" id="anaT">🔎 Analýza (Stockfish)</button> ' + link + '</div>'; $('#anaT').onclick = () => { A.P.anaOn = true; A.save(); anaRender(); }; return; }
  const tok = ++ANA.tok;
  box.innerHTML = '<div class="ana"><div class="ah"><b>🔎 Analýza</b> <span class="small muted" id="anaSrc">počítám…</span>' + (S.off.length ? '' : '<button class="lnk small" id="anaX">skrýt</button>') + '</div><div id="anaL"></div></div>';
  if ($('#anaX')) $('#anaX').onclick = () => { A.P.anaOn = false; A.save(); anaRender(); draw(); };
  const d = await anaGet(pos);
  if (tok !== ANA.tok || !$('#anaL')) return;
  if (!d || !d.lines.length) { $('#anaSrc').textContent = 'Analýza není k dispozici (Lichess ani Stockfish neodpověděly).'; return; }
  $('#anaSrc').textContent = d.src + ', hodnocení z pohledu bílého';
  const rows = d.lines.map((l, i) => {
    let p = pos; const sans = [];
    for (const u of l.uci.slice(0, 10)) { const m = C.fromUci(p, u); if (!m) break; sans.push({ san: C.san(p, m), ply: sans.length }); p = C.apply(p, m); }
    const startNo = Math.floor((S.off.length ? S.off[S.off.length - 1].ply : S.node.ply) / 2) + 1, white = pos.turn === 'w';
    const txt = sans.map((x, k) => { const pl = k + (white ? 0 : 1); return (pl % 2 === 0 ? '<b>' + (startNo + pl / 2) + '.</b> ' : k === 0 ? '<b>' + startNo + '…</b> ' : '') + '<span class="mv" data-l="' + i + '" data-k="' + k + '">' + esc(fig(x.san)) + '</span>'; }).join(' ');
    return '<div class="al"><span class="ev' + ((l.cp != null ? l.cp : l.mate > 0 ? 1 : -1) >= 0 ? ' w' : ' b') + '">' + fmtEval(l) + '</span><span>' + txt + '</span></div>';
  });
  const top = d.lines[0], wcp = top.mate != null ? (top.mate > 0 ? 1000 : -1000) : top.cp, pct = Math.round(50 + 50 * (2 / (1 + Math.exp(-0.00368208 * wcp)) - 1));
  $('#anaL').innerHTML = '<div class="abar" title="Šance bílého podle hodnocení"><i style="width:' + pct + '%"></i><span>' + fmtEval(top) + '</span></div>' + rows.join('');
  const arrows = d.lines.slice(0, 3).map((l, i) => { const m = C.fromUci(pos, l.uci[0]); return m ? { type: 'arrow', from: m.from, to: m.to, color: i ? 'b' : 'g' } : null; }).filter(Boolean);
  board.shapes(arrows);
  $('#anaL').querySelectorAll('[data-l]').forEach(e => e.onclick = () => {
    const l = d.lines[+e.dataset.l]; let p = pos;
    for (const u of l.uci.slice(0, +e.dataset.k + 1)) { const m = C.fromUci(p, u); if (!m) break;
      const ch = !S.off.length && S.node.children.find(x => x.move.from === m.from && x.move.to === m.to);
      if (ch) S.node = ch; else S.off.push({ move: m, san: C.san(p, m), pos: C.apply(p, m), ply: (S.off.length ? S.off[S.off.length - 1].ply : S.node.ply) + 1 });
      p = C.apply(p, m); }
    S.evalMsg = ''; renderOpen();
  });
}
async function compareMoves(pos, user, rep) {
  if (!window.Engine) return;
  const tag = S.evalMsg = 'Porovnávám tahy Stockfishem…'; $('#oEval').textContent = tag;
  await Engine.boot();
  if (Engine.status.kind !== 'stockfish') { if (S.evalMsg === tag) { S.evalMsg = ''; $('#oEval').textContent = ''; } return; }
  const sg = pos.turn === 'w' ? 1 : -1;
  const eu = await Engine.evalWhite(C.apply(pos, user), 12), er = await Engine.evalWhite(C.apply(pos, rep), 12);
  if (S.evalMsg !== tag) return;
  const f = v => Math.abs(v) >= 50000 ? (v > 0 ? 'mat pro bílého' : 'mat pro černého') : (v > 0 ? '+' : '') + (v / 100).toFixed(1).replace('.', ',');
  const diff = (er - eu) * sg;
  S.evalMsg = 'Stockfish (z pohledu bílého): tvůj tah ' + C.san(pos, user) + ' ' + f(eu) + ', repertoár ' + C.san(pos, rep) + ' ' + f(er) + (diff <= 25 ? '. Tvůj tah je prakticky stejně dobrý.' : diff >= 100 ? '. Tvůj tah je zřetelně slabší.' : '. Repertoárový tah je o něco lepší.');
  $('#oEval').textContent = S.evalMsg;
}
function onMove(m) {
  if (S.mode === 'open' && S.tab === 'games' && GM.game) { gmMove(m); return; }
  if (S.mode === 'trap') {
    const s = S.trap; if (s.done) return;
    const sol = C.parseSan(s.pos, s.t.solution);
    if (sol.from === m.from && sol.to === m.to) return solveTrap(true);
    s.tries++; s.cls = 'fb-no'; s.msg = C.san(s.pos, m) + ' to není. ' + (s.tries >= 2 ? 'Zkus nápovědu nebo se zeptej lektora.' : 'Hledej šach, braní nebo útok.'); board.shake(); renderTrap(); return;
  }
  if (S.mode === 'open' && S.tab === 'ideas' && S.story) { storyMove(m); return; }
  if (S.mode === 'open') {
    if (S.tab !== 'tree' || S.plan) { S.tab = 'tree'; S.plan = null; S.node = S.node || S.op.startNode; }
    const pos = curPos();
    if (!S.off.length) {
      const ch = S.node.children.find(x => x.move.from === m.from && x.move.to === m.to && (x.move.promo || '') === (m.promo || ''));
      if (ch) { S.node = ch; S.evalMsg = ''; markLearned(); renderOpen(); return; }
      if (pos.turn === S.op.side && S.node.children.length) {
        /* own move outside the repertoire: play it as a side branch, show what the repertoire plays and compare */
        const rep = S.node.children[0];
        S.off.push({ move: m, san: C.san(pos, m), pos: C.apply(pos, m), ply: S.node.ply + 1 });
        S.repHint = { node: S.node, rep }; S.evalMsg = ''; renderOpen();
        compareMoves(pos, m, rep.move); return;
      }
    }
    S.off.push({ move: m, san: C.san(pos, m), pos: C.apply(pos, m), ply: (S.off.length ? S.off[S.off.length - 1].ply : S.node.ply) + 1 });
    S.evalMsg = ''; renderOpen(); return;
  }
  if (S.mode !== 'drill') return;
  const d = S.drill; if (d.waiting) return;
  const t = d.ch.path[d.k]; if (!t) return;
  if (t.move.from === m.from && t.move.to === m.to) {
    d.k++; d.wrong = null; d.cls = 'fb-ok'; d.msg = t.comment ? 'Správně. ' + t.comment : 'Správně.'; S.evalMsg = ''; autoOpp();
  } else {
    const pos = curPos();
    d.mistakes++; d.cls = 'fb-no'; board.shake(); d.wrong = { move: m, san: C.san(pos, m), pos: C.apply(pos, m), ply: t.ply };
    d.msg = 'Tady se v repertoáru hraje ' + label(t.ply, t.san) + '. ' + (t.comment || 'Zahraj ho na šachovnici.');
    renderDrill(); draw([{ type: 'arrow', from: t.move.from, to: t.move.to, color: 'g' }]);
    compareMoves(pos, m, t.move);
  }
}

const st = document.createElement('style');
st.textContent = '.lrow{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);flex-wrap:wrap}.lrow>div:first-child{flex:1 1 220px}' +
  '.btn.sm{min-height:40px;padding:4px 12px;font-size:15px}.nx{margin-bottom:6px}' +
  '.moves.tree{max-height:38vh}.moves .mv.mine{color:light-dark(#1f5c99,#7fb7ef)}.moves .mv.cur{color:light-dark(#000,#fff)}.fq{font-size:9px;letter-spacing:-1px;margin-left:1px;color:var(--muted)}.fq.f3{color:var(--green)}' +
  '.chs{margin-top:12px}.chs summary{cursor:pointer;min-height:32px}' +
  '.plan{border-top:1px solid var(--line);padding:10px 0}.plan.on{background:var(--panel2);margin:0 -16px;padding:10px 16px}' +
  '.abar{position:relative;height:16px;background:#333;border-radius:4px;overflow:hidden;margin:6px 0 4px}.abar i{position:absolute;left:0;top:0;bottom:0;background:#f4f4f4;transition:width .4s}.abar span{position:absolute;right:6px;top:0;font-size:11px;font-weight:700;color:#888;line-height:16px}.ana{background:var(--panel2);border-radius:6px;padding:8px 10px;margin:10px 0}.ana .ah{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.ana .al{display:grid;grid-template-columns:56px minmax(0,1fr);gap:6px;padding:4px 0;border-top:1px solid var(--line);font-size:14px}.ana .ev{font-weight:700;text-align:center;border-radius:4px;padding:1px 4px;height:fit-content}.ana .ev.w{background:#fff;color:#111;border:1px solid var(--line)}.ana .ev.b{background:#333;color:#fff}.ana .mv{cursor:pointer}.ana .mv:hover{text-decoration:underline}' +
  '.pin{background:var(--panel2);border-radius:4px;padding:8px 10px;margin:6px 0;font-size:15px}.lnk{border:0;background:none;color:var(--blue);padding:4px 0;min-height:32px}';
document.head.appendChild(st);

window.APPVIEWS.zahajeni = {
  _ops: () => OPS,
  render: () => { if (S.mode === 'drill' && S.drill) renderDrill(); else if (S.mode === 'trap') renderTrap(); else if (S.mode === 'open') renderOpen(); else renderList(); },
  dueCount: () => dueIds().length,
  gameOfDay: () => { const g = gameOfDay(); return g ? { id: g.id, title: g.w + ' – ' + g.b + ', ' + g.year, op: (OPS.find(o => o.id === g.op) || {}).name || '', bn: g.bn || '' } : null; },
  openGame: (id, mode) => gmOpenAny(id, mode),
  /* the voice coach shows a side line: from the current position, follow the tree as far as it goes, the rest becomes a variation the student can step through */
  showVariation: (sans, onStep) => {
    if (S.mode === 'open' && S.tab === 'games' && GM.game) {
      const G = GM.game; gmCinStop(G); if (G.mode !== 'view') { G.mode = 'view'; G.gs = null; } G.quiz = null;
      const baseNodes = G.var ? G.var.nodes.slice(0, G.var.i + 1) : [G.nodes[G.i]], base = G.var ? G.var.base : G.i;
      let p = baseNodes[baseNodes.length - 1].pos; const add = [];
      for (const t of sans || []) { const m = C.parseSan(p, t); if (!m) return { ok: false, illegal: t, legalHere: C.legal(p).map(x => C.san(p, x)).slice(0, 40) }; const np = C.apply(p, m); add.push({ pos: np, move: m, san: C.san(p, m) }); p = np; }
      const V = G.var = { base, nodes: baseNodes.concat(add), i: baseNodes.length - 1, ev: null, think: false };
      gmRender();
      (async () => { for (let k = 0; k < add.length; k++) { await A.sleep(900); if (GM.game !== G || G.var !== V) return; V.i = Math.min(V.nodes.length - 1, V.i + 1); gmRender(); } })();
      return { ok: true, zahrano: add.map(x => x.san), poznamka: 'Varianta se přehrává tah po tahu na šachovnici partie jako odbočka „Co kdyby“. Žák ji projde šipkami ◀ ▶ a tlačítkem „Zpět do partie“ se vrátí na tah, kde partie skončila.' };
    }
    if (S.mode !== 'open' || !S.op) return { ok: false, error: 'varianta jde ukázat jen v zahájení' };
    let base;
    if (S.tab === 'ideas' && S.story && STEPS()[S.story.i] && !STEPS()[S.story.i].fen) base = (STEPS()[S.story.i].moves || '').split(/\s+/).filter(Boolean).concat(S.plan && S.plan.before ? [C.san(S.plan.before, S.plan.last)] : []);
    else if (S.tab === 'tree' && S.node) base = pathOf(S.node).filter(n => n.ply).map(n => n.san).concat(S.off.map(x => x.san));
    else return { ok: false, error: 'tady variantu do stromu přidat nejde' };
    const all = base.concat(sans || []);
    let node = S.op.root, p = C.start(), i = 0; const played = [];
    for (; i < all.length; i++) { const m = C.parseSan(p, all[i]); if (!m) return { ok: false, illegal: all[i], legalHere: C.legal(p).map(x => C.san(p, x)).slice(0, 40) }; const ch = node.children.find(x => x.move.from === m.from && x.move.to === m.to && (x.move.promo || '') === (m.promo || '')); if (!ch) break; node = ch; p = ch.pos; if (i >= base.length) played.push(ch.san); }
    const off = []; let ply = node.ply;
    for (; i < all.length; i++) { const m = C.parseSan(p, all[i]); if (!m) return { ok: false, illegal: all[i], legalHere: C.legal(p).map(x => C.san(p, x)).slice(0, 40) }; const san = C.san(p, m); p = C.apply(p, m); ply++; off.push({ move: m, san, pos: p, ply }); if (off.length > 0 && i >= base.length) played.push(san); }
    const baseOff = Math.max(0, base.length - (all.length - off.length));
    MG.game = null; if (READ.on) readStop(); S.tab = 'tree'; S.plan = null; S.story = null; S.evalMsg = ''; S.focus = null;
    S.node = node; S.var = off.length ? { node, all: off } : null; S.off = off.slice(0, baseOff);
    /* if the whole line is inside the tree, show the start of the line and step through tree nodes */
    const treeSteps = []; if (!off.length) { let n = node; for (let k = 0; k < (sans || []).length && n.parent; k++) { treeSteps.unshift(n); n = n.parent; } S.node = treeSteps.length ? treeSteps[0].parent : node; }
    renderOpen();
    const token = S.varTok = (S.varTok || 0) + 1;
    (async () => {
      for (let k = 0; k < Math.max(treeSteps.length, off.length - baseOff); k++) {
        await A.sleep(900); if (S.varTok !== token || S.mode !== 'open' || S.tab !== 'tree') return;
        if (treeSteps.length) S.node = treeSteps[k]; else S.off = off.slice(0, baseOff + k + 1);
        renderOpen();
      }
    })();
    return { ok: true, zahrano: played, poznamka: 'Varianta se přehrává tah po tahu (asi 1 tah za sekundu) a zůstane ve stromu tahů. Žák ji může procházet šipkami.' };
  },
  openLesson: (key, onDone) => { const L = (window.LESSONS || {})[key]; if (!L || !OPS_BY_ID[L.op]) return false;
    const steps = L.steps.map(x => x.ref ? Object.assign({ _ref: x.ref }, IDEAS[x.ref[0]][x.ref[1]]) : x).filter(x => x && (x.moves !== undefined || x.fen));
    location.hash = '#zahajeni'; setTimeout(() => { S.review = null; S.story = null; openOp(OPS_BY_ID[L.op], { lesson: { key, title: L.title, steps, onDone } }); }, 50); return true; },
  ideasDue: () => ideasDue().length,
  startIdeas: () => { location.hash = '#zahajeni'; setTimeout(() => {
    let q = ideasDue();
    if (!q.length) { const all = []; for (const [id, st] of Object.entries(IDEAS)) if (OPS_BY_ID[id]) st.forEach((x, i) => { if (x.quiz) all.push(id + ':' + i); }); q = [all[Math.floor(Math.random() * all.length)]]; }
    S.review = q; S.reviewDone = 0; nextReview(); }, 50); },
  startDue: () => { location.hash = '#zahajeni'; setTimeout(() => { const d = dueIds(); if (d.length) startDrill(d); else { const nw = newIds(); if (nw.length) openOp(CH[nw[0]].op, { focus: nw[0] }); } }, 50); }
};
}
