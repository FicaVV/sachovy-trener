{
const C = window.Chess, K = window.COURSE;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BLOCK_COL = ['#c0392b', '#d35400', '#2e86c1', '#7d3c98', '#16a085', '#629924'];
const NAG = { 1: '!', 2: '?', 3: '!!', 4: '??', 5: '!?', 6: '?!' };
const FIG = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
const fig = s => s.replace(/^[KQRBN]/, m => FIG[m] + '︎').replace(/=([QRBN])/, (_, m) => '=' + FIG[m] + '︎');
const NAMES = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };

/* ---------- data ---------- */
const GAMES = C.parsePGN(window.PGN_TEXT);
const mainline = g => { const a = [g.root]; let n = g.root; while (n.children.length) { n = n.children[0]; a.push(n); } return a; };
GAMES.forEach((g, i) => { g.meta = K.games[i]; g.main = mainline(g); g.winner = g.tags.Result === '1-0' ? 'w' : 'b'; });
const pathTo = n => { const a = []; while (n && n.parent) { a.unshift(n); n = n.parent; } return a; };
const moveLabel = n => (n.ply % 2 ? ((n.ply + 1) / 2) + '.' : (n.ply / 2) + '...') + n.san;

/* ---------- piece set (Lichess cburnett via chessground css, fallback glyphs) ---------- */
let pieceImg = false; const redrawers = new Set();
(function loadPieces() {
  const vers = ['9.1.1', '9.0.4', '8.3.0', '7.12.0'];
  const test = () => {
    const w = document.createElement('div'); w.className = 'cg-wrap'; w.style.cssText = 'position:absolute;left:-99px;width:10px;height:10px';
    const p = document.createElement('piece'); p.className = 'pawn white'; w.appendChild(p); document.body.appendChild(w);
    const ok = /url\(/.test(getComputedStyle(p).backgroundImage); w.remove(); return ok;
  };
  const tryV = i => {
    if (i >= vers.length) return;
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://cdn.jsdelivr.net/npm/chessground@' + vers[i] + '/assets/chessground.cburnett.css';
    l.onload = () => { if (test()) { pieceImg = true; redrawers.forEach(f => f()); } else { l.remove(); tryV(i + 1); } };
    l.onerror = () => { l.remove(); tryV(i + 1); };
    document.head.appendChild(l);
  };
  tryV(0);
})();

/* ---------- board component ---------- */

/* ---------- move sounds (synthesised, no files): move, capture, check, end ---------- */
const SND = (() => {
  let ac = null;
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  const unlock = () => { if (P.sound === false) return; const a = ctx(); if (!a) return; if (a.state !== 'running') a.resume().catch(() => {}); loadLi(a); };
  ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  function knock(a, t, freq, vol, dur) {
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4;
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(t); src.stop(t + dur + 0.02);
    const o = a.createOscillator(), og = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(freq / 6, t); o.frequency.exponentialRampToValueAtTime(freq / 10, t + dur);
    og.gain.setValueAtTime(vol * 0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(og); og.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function tone(a, t, freq, vol, dur) { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02); }
  /* Lichess's own sounds are not freely licensed, so they are not copied into this repo:
     the browser loads them straight from the lichess-org/lila repository when available. */
  const LI = 'https://raw.githubusercontent.com/lichess-org/lila/master/public/sound/standard/', BUF = {}; let loading = null;
  function loadLi(a) {
    if (loading) return loading;
    loading = Promise.all([['move', 'Move'], ['capture', 'Capture'], ['end', 'GenericNotify']].map(([k, f]) =>
      fetch(LI + f + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((res, rej) => a.decodeAudioData(b, res, rej))).then(buf => { BUF[k] = buf; }).catch(() => {})));
    return loading;
  }
  function sample(a, t, buf, vol) { const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(a.destination); s.start(t); }
  return {
    play(kind) {
      if (P.sound === false) return; const a = ctx(); if (!a) return;
      if (a.state !== 'running') { a.resume().then(() => this.play(kind)).catch(() => {}); return; }
      loadLi(a);
      const t = a.currentTime + 0.01;
      if (kind === 'error') { tone(a, t, 220, 0.22, 0.12); tone(a, t + 0.1, 165, 0.22, 0.2); return; }
      const k = kind === 'check' ? 'move' : kind;
      if (BUF[k]) { sample(a, t, BUF[k], 1); if (kind === 'check') tone(a, t + 0.06, 880, 0.15, 0.18); if (kind === 'end' && BUF.move) sample(a, t, BUF.move, 1); return; }
      if (kind === 'capture') { knock(a, t, 1400, 2.2, 0.1); knock(a, t + 0.055, 850, 1.8, 0.12); }
      else knock(a, t, 1900, 1.8, 0.08);
      if (kind === 'check') tone(a, t + 0.06, 880, 0.25, 0.2);
      if (kind === 'end') { tone(a, t + 0.08, 660, 0.25, 0.25); tone(a, t + 0.3, 880, 0.25, 0.35); }
    }
  };
})();
window.SND = SND;
function moveSound(prev, pos, last) {
  try {
    const cnt = p => p.b.reduce((n, x) => n + (x ? 1 : 0), 0);
    const cap = prev && cnt(pos) < cnt(prev);
    const chk = C.inCheck(pos, pos.turn), none = !C.legal(pos).length;
    SND.play(none ? 'end' : chk ? 'check' : cap ? 'capture' : 'move');
  } catch (e) {}
}
function Board(host, opt = {}) {
  host.innerHTML = '<div class="board cg-wrap"><div class="sqs"></div><div class="pcs"></div><svg class="arr" viewBox="0 0 8 8"></svg></div>';
  const el = host.firstChild, sqs = el.querySelector('.sqs'), pcs = el.querySelector('.pcs'), svg = el.querySelector('svg');
  let st = { pos: C.start(), orient: 'w', last: null, shapes: [], interactive: false }, sel = -1, dests = [], drag = null;
  let ud = [], rdraw = null; /* the user's own arrows and circles (right mouse button, like Lichess) */
  const xy = s => { const f = s % 8, r = s >> 3; return st.orient === 'w' ? [f, 7 - r] : [7 - f, r]; };
  function drawSquares() {
    let h = '';
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      const f = st.orient === 'w' ? col : 7 - col, r = st.orient === 'w' ? 7 - row : row, s = r * 8 + f;
      const cls = ['sq']; if ((f + r) % 2 === 0) cls.push('d');
      if (st.last && (st.last.from === s || st.last.to === s)) cls.push('last');
      if (s === sel) cls.push('sel');
      if (dests.includes(s)) { cls.push('dest'); if (st.pos.b[s]) cls.push('occ'); }
      const k = st.pos.b[s]; if (k && k[1] === 'K' && k[0] === st.pos.turn && C.inCheck(st.pos, st.pos.turn)) cls.push('chk');
      for (const sh of st.shapes) if (sh.type === 'square' && sh.sq === s) cls.push('hl-' + sh.color);
      let coords = '';
      if (col === 7) coords += '<span class="cr">' + (r + 1) + '</span>';
      if (row === 7) coords += '<span class="cf">' + 'abcdefgh'[f] + '</span>';
      h += '<div class="' + cls.join(' ') + '">' + coords + '</div>';
    }
    sqs.innerHTML = h;
  }
  function drawPieces() {
    let h = '';
    st.pos.b.forEach((k, s) => {
      if (!k) return;
      const [x, y] = xy(s), col = k[0] === 'w' ? 'white' : 'black';
      h += '<piece data-s="' + s + '" class="' + NAMES[k[1]] + ' ' + col + (pieceImg ? '' : ' fb') + '" style="left:' + x * 12.5 + '%;top:' + y * 12.5 + '%">' + (pieceImg ? '' : GLYPH[k[1]] + '︎') + '</piece>';
    });
    pcs.innerHTML = h;
  }
  const COLS = { g: '#15781B', r: '#882020', b: '#003088', y: '#e68f00' };
  const UCOLS = { g: '#15781B', r: '#c33', b: '#1b5fc4', y: '#e6a100' };
  function drawArrows() {
    let h = '<defs>' + Object.entries(COLS).map(([k, c]) => '<marker id="ah' + k + opt.id + '" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4z" fill="' + c + '"/></marker>').join('') + '</defs>';
    for (const sh of st.shapes) {
      if (sh.type !== 'arrow') continue;
      const [x1, y1] = xy(sh.from), [x2, y2] = xy(sh.to);
      const ax = x1 + .5, ay = y1 + .5, bx = x2 + .5, by = y2 + .5, L = Math.hypot(bx - ax, by - ay) || 1, cut = .32;
      h += '<line x1="' + ax + '" y1="' + ay + '" x2="' + (bx - (bx - ax) / L * cut) + '" y2="' + (by - (by - ay) / L * cut) + '" stroke="' + COLS[sh.color] + '" stroke-width=".16" stroke-linecap="round" opacity=".8" marker-end="url(#ah' + sh.color + opt.id + ')"/>';
    }
    const all = rdraw && rdraw.to >= 0 && rdraw.to !== rdraw.from ? ud.concat([{ type: 'arrow', from: rdraw.from, to: rdraw.to, color: rdraw.color, tmp: true }]) : ud;
    for (const sh of all) {
      const c = UCOLS[sh.color];
      if (sh.type === 'circle') { const [x, y] = xy(sh.sq); h += '<circle cx="' + (x + .5) + '" cy="' + (y + .5) + '" r=".45" fill="none" stroke="' + c + '" stroke-width=".07" opacity=".85"/>'; continue; }
      const [x1, y1] = xy(sh.from), [x2, y2] = xy(sh.to);
      const ax = x1 + .5, ay = y1 + .5, bx = x2 + .5, by = y2 + .5, L = Math.hypot(bx - ax, by - ay) || 1, cut = .32;
      h += '<line x1="' + ax + '" y1="' + ay + '" x2="' + (bx - (bx - ax) / L * cut) + '" y2="' + (by - (by - ay) / L * cut) + '" stroke="' + c + '" stroke-width=".15" stroke-linecap="round" opacity="' + (sh.tmp ? .5 : .85) + '" marker-end="url(#uh' + sh.color + opt.id + ')"/>';
    }
    if (all.length) h += '<defs>' + Object.entries(UCOLS).map(([k, c]) => '<marker id="uh' + k + opt.id + '" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4z" fill="' + c + '"/></marker>').join('') + '</defs>';
    svg.innerHTML = h;
  }
  const draw = () => { drawSquares(); drawPieces(); drawArrows(); };
  redrawers.add(draw);
  function sqAt(e) {
    const r = el.getBoundingClientRect(), col = Math.floor((e.clientX - r.left) / r.width * 8), row = Math.floor((e.clientY - r.top) / r.height * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return -1;
    return st.orient === 'w' ? (7 - row) * 8 + col : row * 8 + (7 - col);
  }
  const movable = s => st.interactive && st.pos.b[s] && st.pos.b[s][0] === st.pos.turn && (!opt.side || opt.side() === null || opt.side() === st.pos.turn);
  function select(s) { sel = s; dests = s < 0 ? [] : C.legal(st.pos).filter(m => m.from === s).map(m => m.to); drawSquares(); }
  function tryMove(from, to) {
    const ms = C.legal(st.pos).filter(m => m.from === from && m.to === to);
    if (!ms.length) return false;
    const m = ms.find(x => !x.promo || x.promo === 'Q');
    justMoved = { from, to, drag: !!dragging };
    select(-1); opt.onMove && opt.onMove(m); justMoved = null; return true;
  }
  let sw = null, justMoved = null, dragging = false;
  el.addEventListener('contextmenu', e => e.preventDefault());
  const udColor = e => e.shiftKey && e.altKey ? 'y' : e.shiftKey ? 'r' : (e.altKey || e.metaKey) ? 'b' : 'g';
  const udChanged = () => { drawArrows(); clearTimeout(el._udT); el._udT = setTimeout(() => { try { opt.onDraw && opt.onDraw(ud.slice()); window.dispatchEvent(new CustomEvent('boarddraw', { detail: { id: opt.id, shapes: ud.slice() } })); } catch (x) {} }, 500); };
  el.addEventListener('pointerdown', e => {
    if (e.button === 2) { const s = sqAt(e); if (s < 0) return; e.preventDefault(); rdraw = { from: s, to: s, color: udColor(e) }; el.setPointerCapture(e.pointerId); return; }
    if (e.button === 0 && ud.length) { ud = []; udChanged(); }
    const s = sqAt(e); if (s < 0) return;
    sw = opt.onSwipe ? { x: e.clientX, y: e.clientY } : null;
    if (sel >= 0 && dests.includes(s)) { tryMove(sel, s); return; }
    if (movable(s)) {
      select(s);
      const p = pcs.querySelector('piece[data-s="' + s + '"]');
      if (p) { drag = { p, s, x: e.clientX, y: e.clientY, moved: false }; el.setPointerCapture(e.pointerId); }
    } else { select(-1); if (sw) el.setPointerCapture(e.pointerId); }
  });
  el.addEventListener('pointermove', e => {
    if (rdraw) { const t = sqAt(e); if (t !== rdraw.to) { rdraw.to = t; drawArrows(); } return; }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) { drag.p.classList.add('drag'); drag.p.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
  });
  const end = e => {
    if (rdraw) { const r = rdraw; rdraw = null; const t = e.type === 'pointercancel' ? -1 : sqAt(e);
      if (t >= 0) {
        const same = x => r.from === t ? x.type === 'circle' && x.sq === t : x.type === 'arrow' && x.from === r.from && x.to === t;
        const i = ud.findIndex(same);
        if (i >= 0 && ud[i].color === r.color) ud.splice(i, 1); else { if (i >= 0) ud.splice(i, 1); ud.push(r.from === t ? { type: 'circle', sq: t, color: r.color } : { type: 'arrow', from: r.from, to: t, color: r.color }); }
      }
      udChanged(); return; }
    if (sw && !drag) { const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.abs(dx) > 50 && Math.abs(dy) < 45) { opt.onSwipe(dx < 0 ? 1 : -1); return; } }
    sw = null;
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved) { const s = sqAt(e); dragging = true; const ok = s >= 0 && s !== d.s && tryMove(d.s, s); dragging = false; if (!ok || d.p.isConnected) { d.p.classList.remove('drag'); d.p.style.transform = ''; } if (!ok) select(-1); }
    else { d.p.classList.remove('drag'); d.p.style.transform = ''; }
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  return {
    set(o) {
      const pp = st.pos, pl = st.last, po = st.orient;
      Object.assign(st, o); sel = -1; dests = [];
      if (o.pos && o.pos !== pp && ud.length && (!pp || C.fen(o.pos) !== C.fen(pp))) { ud = []; udChanged(); }
      if (st.pos === pp && st.orient === po && !drag) { drawSquares(); drawArrows(); } else draw();
      /* slide the moved piece (and the rook when castling) from its old square, unless it was dragged there */
      const L = st.last;
      if (o.pos && pp && o.pos !== pp && L && po === st.orient && pp.b[L.from] && st.pos.b[L.to] && !(justMoved && justMoved.drag && justMoved.from === L.from && justMoved.to === L.to) && (!pl || pl.from !== L.from || pl.to !== L.to) && !st.pos.b[L.from]) {
        const slide = (f, t) => { const pe = pcs.querySelector('piece[data-s="' + t + '"]'); if (!pe) return; const [x1, y1] = xy(f), [x2, y2] = xy(t);
          pe.style.transition = 'none'; pe.style.transform = 'translate(' + (x1 - x2) * 100 + '%,' + (y1 - y2) * 100 + '%)'; void pe.offsetWidth;
          pe.style.transition = 'transform .16s ease-out'; pe.style.transform = ''; };
        slide(L.from, L.to);
        const k = pp.b[L.from]; if (k && k[1] === 'K' && Math.abs(L.to - L.from) === 2) { const r0 = L.to > L.from ? L.from + 3 : L.from - 4, r1 = L.to > L.from ? L.from + 1 : L.from - 1; slide(r0, r1); }
      }
      if (o.pos && o.pos !== pp && st.last && (!pl || pl.from !== st.last.from || pl.to !== st.last.to || o.pos.turn !== (pp && pp.turn)) && host.offsetParent && !opt.silent) moveSound(pp, st.pos, st.last);
    },
    shapes(sh) { st.shapes = sh; drawSquares(); drawArrows(); },
    get state() { return st; },
    get drawings() { return ud.slice(); },
    clearDrawings() { if (ud.length) { ud = []; udChanged(); } },
    /* a move dictated by voice: same path as a move made with the mouse */
    userMove(m) { if (!st.interactive || !opt.onMove) return false; opt.onMove(m); return true; },
    /* wrong move: no movement of the board, just a soft sound and a short red outline */
    shake() { SND.play('error'); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); clearTimeout(el._badT); el._badT = setTimeout(() => el.classList.remove('bad'), 450); },
    flip() { st.orient = st.orient === 'w' ? 'b' : 'w'; draw(); }
  };
}
let bid = 0;

/* ---------- progress store (db per person, local fallback) ---------- */
const P = { studied: {}, opening: {}, guess: {}, puzzles: {}, unlockAll: false, rep: {}, end: {}, notes: {}, traps: {}, daily: {}, goal: 3, user: 'FicaV', profile: null, guessLoss: [], think: 0, vis: {} };
let dbDoc = null, saveT = 0;
try { Object.assign(P, JSON.parse(localStorage.getItem('psm-progress') || '{}')); } catch (e) {}
function merge(o) {
  for (const k of ['studied', 'opening']) for (const i in o[k] || {}) if (o[k][i]) P[k][i] = true;
  for (const i in o.guess || {}) P.guess[i] = Math.max(P.guess[i] || 0, o.guess[i]);
  for (const i in o.puzzles || {}) { const a = P.puzzles[i] || {}, b = o.puzzles[i]; P.puzzles[i] = { solved: a.solved || b.solved, clean: a.clean || b.clean }; }
  if (o.unlockAll) P.unlockAll = true;
  for (const k of ['rep', 'end', 'vis', 'traps']) { P[k] = P[k] || {}; Object.assign(P[k], o[k] || {}, P[k]); }
  if (o.notes) { P.notes = P.notes || {}; for (const k in o.notes) if (!P.notes[k] || (o.notes[k] || []).length > P.notes[k].length) P.notes[k] = o.notes[k]; }
  for (const d in o.daily || {}) P.daily[d] = Object.assign({}, o.daily[d], P.daily[d]);
  if (o.profile && (!P.profile || (o.profile.history || []).length > (P.profile.history || []).length)) P.profile = o.profile;
  if (o.goal) P.goal = o.goal; if (o.user) P.user = o.user;
  P.guessLoss = (o.guessLoss || []).length > P.guessLoss.length ? o.guessLoss : P.guessLoss;
  P.think = Math.max(P.think || 0, o.think || 0);
}
function save() {
  try { localStorage.setItem('psm-progress', JSON.stringify(P)); } catch (e) {}
  clearTimeout(saveT);
  saveT = setTimeout(() => { if (dbDoc) dbDoc.set(JSON.parse(JSON.stringify(P))).catch(() => {}); }, 600);
  checkBadges();
}
(async () => {
  try {
    const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user');
    if (!db || !user) { $('#storeInfo').textContent = 'Postup se ukládá jen v tomto prohlížeči.'; return; }
    const id = await user.id();
    const ref = db.doc('data/users/' + id + '/state/progress');
    const snap = await ref.get();
    if (snap.exists) merge(snap.data());
    dbDoc = ref; save(); render();
    $('#storeInfo').textContent = 'Postup se ukládá k tvému účtu, takže ho uvidíš i na jiném zařízení.';
  } catch (e) { $('#storeInfo').textContent = 'Postup se ukládá jen v tomto prohlížeči.'; }
})();
$('#storeInfo').textContent = 'Postup se ukládá v tomto prohlížeči.';

const pad = n => String(n).padStart(2, '0');
const todayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function markDaily(k) { const d = todayKey(); P.daily[d] = P.daily[d] || {}; if (!P.daily[d][k]) { P.daily[d][k] = true; save(); } }
function streak() {
  let n = 0; const d = new Date();
  const ok = k => Object.keys(P.daily[k] || {}).length >= 3;
  if (!ok(todayKey(d))) d.setDate(d.getDate() - 1);
  while (ok(todayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const unlocked = i => P.unlockAll || i === 0 || !!P.studied[i - 1];
const puzzleClean = () => Object.values(P.puzzles).filter(x => x.clean).length;
const puzzleSolved = () => Object.values(P.puzzles).filter(x => x.solved).length;
function earned() {
  const e = new Set(), done = i => !!P.studied[i];
  if (Object.values(P.studied).some(Boolean)) e.add('first');
  K.blocks.forEach((b, bi) => { if (K.games.every((g, i) => g.block !== bi || done(i))) e.add('b' + bi); });
  if (K.games.every((g, i) => P.opening[i])) e.add('openings');
  if (puzzleClean() >= 5) e.add('sharp');
  if (puzzleSolved() >= K.puzzles.length) e.add('puzzles');
  if (Object.values(P.guess).some(v => v >= 80)) e.add('eye');
  if (K.games.every((g, i) => (P.guess[i] || 0) >= 60)) e.add('gm');
  if (K.games.every((g, i) => done(i))) e.add('all');
  const RL = window.REPERTOIRE ? window.REPERTOIRE.lines : [];
  if (RL.length && RL.every(l => (P.rep[l.id] || {}).box >= 3)) e.add('rep');
  const EG = window.ENDGAMES || [];
  if (EG.length && EG.every(x => (P.end[x.id] || {}).solved)) e.add('endg');
  if ((P.think || 0) >= 10) e.add('think');
  if (streak() >= 7) e.add('streak7');
  return e;
}
let knownBadges = earned();
function checkBadges() {
  const now = earned();
  for (const id of now) if (!knownBadges.has(id)) toast('Nový odznak: ' + K.badges.find(b => b.id === id).name);
  knownBadges = now;
}
function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), 3500);
}
const badgeSvg = (i, on) => '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" fill="' + (on ? BLOCK_COL[i % 6] : '#888') + '"/><circle cx="28" cy="28" r="20" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><text x="28" y="37" text-anchor="middle" font-size="26" fill="#fff">' + ['♙', '♘', '♗', '♖', '♕', '♔'][i % 6] + '</text></svg>';

/* ---------- tutor (Claude) ---------- */
const CZ_FILE = { a: 'á', b: 'bé', c: 'cé', d: 'dé', e: 'é', f: 'ef', g: 'gé', h: 'há' };
const CZ_NUM = ['', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm'];
const czSq = s => CZ_FILE[s[0]] + ' ' + CZ_NUM[+s[1]];
function speakify(t) {
  const P2 = { K: 'král', Q: 'dáma', R: 'věž', B: 'střelec', N: 'jezdec' };
  return t.replace(/\*\*/g, '').replace(/\[\[[^\]]*\]\]/g, '').replace(/O-O-O/g, 'velká rošáda').replace(/O-O/g, 'malá rošáda')
    .replace(/(\d+)\.(\.\.|…)?\s?(?=[KQRBNa-hO])/g, (m, n, b) => n + '. tah' + (b ? ' černého ' : ' '))
    .replace(/(^|[^A-Za-z0-9])([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(=[QRBN])?([+#])?(?![A-Za-z0-9])/g, (m, pre, p, f, r, x, to, pr, ch) =>
      pre + [p ? P2[p] : (f && x ? 'pěšec ' + CZ_FILE[f] : ''), x ? 'bere' : '', czSq(to), pr ? 'proměna na ' + P2[pr[1]] : '', ch === '#' ? 'mat' : ch === '+' ? 'šach' : ''].filter(Boolean).join(' '))
    .replace(/…/g, '').replace(/\b([a-h])-pěšec/g, (m, f) => 'pěšec ' + CZ_FILE[f]);
}
/* spoken Czech chess -> notation, so the tutor gets "e5" instead of "é pět" */
function unspeak(t) {
  const F = { 'á': 'a', 'a': 'a', 'bé': 'b', 'b': 'b', 'cé': 'c', 'c': 'c', 'dé': 'd', 'd': 'd', 'é': 'e', 'e': 'e', 'ef': 'f', 'f': 'f', 'gé': 'g', 'g': 'g', 'há': 'h', 'h': 'h' };
  const N = { 'jedna': 1, 'jedničk[auy]': 1, 'dva': 2, 'dvě': 2, 'dvojk[auy]': 2, 'tři': 3, 'trojk[auy]': 3, 'čtyři': 4, 'čtyřk[auy]': 4, 'pět': 5, 'pětk[auy]': 5, 'šest': 6, 'šestk[auy]': 6, 'sedm': 7, 'sedmičk[auy]': 7, 'osm': 8, 'osmičk[auy]': 8 };
  const fre = Object.keys(F).sort((a, b) => b.length - a.length).join('|'), nre = Object.keys(N).join('|');
  return t.replace(new RegExp('(^|[\\s,(])(' + fre + ')\\s*-?\\s*(' + nre + '|[1-8])(?=$|[\\s,.?!)])', 'gi'), (m, pre, f, n) => {
    let v = +n; if (!v) for (const k in N) if (new RegExp('^' + k + '$', 'i').test(n)) v = N[k];
    return pre + F[f.toLowerCase()] + v;
  });
}
/* browser speech recognition (Chrome/Edge, Google's recogniser, good Czech) wrapped like the dictation capability */
function browserRec() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  const H = { p: [], f: [], s: [] }; let r = null, want = false, state = 'idle', failed = false;
  const set = (st, reason) => { state = st; H.s.forEach(h => h(reason ? { state: st, reason } : { state: st })); };
  function make() {
    r = new SR(); r.lang = 'cs-CZ'; r.continuous = true; r.interimResults = true;
    r.onstart = () => set('listening');
    r.onresult = e => { let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) { H.p.forEach(h => h({ text: '' })); H.f.forEach(h => h({ text: ' ' + x[0].transcript.trim() })); } else interim += x[0].transcript; } if (interim) H.p.forEach(h => h({ text: interim })); };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture' || e.error === 'network' || e.error === 'language-not-supported') { failed = true; want = false; set('idle', 'not_granted'); } };
    r.onend = () => { if (want && !failed) { try { r.start(); return; } catch (e) {} } if (state !== 'idle') set('idle', failed ? 'not_granted' : 'stopped'); };
  }
  return {
    kind: 'browser', get failed() { return failed; },
    start() { if (failed) return Promise.reject({ code: 'not_granted' }); want = true; make(); try { r.start(); set('starting'); } catch (e) { return Promise.reject({ code: 'upstream_error' }); } return new Promise((res, rej) => { const t0 = Date.now(), w = () => state === 'listening' ? res() : failed ? rej({ code: 'not_granted' }) : Date.now() - t0 > 8000 ? rej({ code: 'upstream_error' }) : setTimeout(w, 80); w(); }); },
    stop() { want = false; try { r && r.stop(); } catch (e) {} return Promise.resolve(); },
    active: () => state !== 'idle',
    onPartial: h => { H.p.push(h); }, onFinal: h => { H.f.push(h); }, onState: h => { H.s.push(h); }
  };
}
const FOCUS = {
  auto: 'Zaměř se na to, co je v této fázi partie nejdůležitější.',
  opening: 'Jsi učitel ZAHÁJENÍ. Vysvětluj principy (centrum, vývoj, bezpečí krále, tempa), typické plány a struktury tohoto zahájení a co si z nich hráč odnese do vlastního repertoáru.',
  middle: 'Jsi učitel STŘEDNÍ HRY. Vysvětluj pěšcovou strukturu, slabá pole, aktivitu figur, plány, taktické motivy a hrozby.',
  endgame: 'Jsi učitel KONCOVEK. Vysvětluj aktivitu krále, volné pěšce, věže za pěšci, opozici, zugzwang a techniku proměny výhody.'
};
let DICT_OWNER = null;
function Tutor(host, getCtx, board) {
  const ME = {};
  (window.TUTORS = window.TUTORS || []).push({ host, getCtx, board });
  host.innerHTML = '<div class="tut"><h3>Lektor <small id="tst' + host.id + '"></small></h3>' +
    '<div class="opts"><label>Zaměření <select class="foc"><option value="auto">Podle fáze</option><option value="opening">Učitel zahájení</option><option value="middle">Učitel střední hry</option><option value="endgame">Učitel koncovek</option></select></label>' +
    '<label hidden class="vwrap"><input type="checkbox" class="voice"> Číst odpovědi nahlas</label><button class="btn pri conv" hidden>🎙︎ Hlasový rozhovor</button></div>' +
    '<div class="q"><button data-k="threats" data-q="Co hrozí? Projdi hrozby obou stran (šachy, braní, útoky) a ukaž je šipkami.">Co hrozí?</button><button data-k="plans" data-q="Jaké jsou plány obou stran v této pozici? Ukaž klíčová pole a směry šipkami.">Jaké jsou plány?</button><button data-k="last" data-q="Vysvětli smysl posledního tahu a co změnil v pozici.">Proč poslední tah?</button><button data-k="think" data-q="Proveď mě krok za krokem tím, jak má silný hráč v této pozici přemýšlet: co chtěl soupeř, hrozby, slabiny, plán, kandidátní tahy.">Jak tu přemýšlet?</button><button data-k="quiz" data-q="Vyzkoušej mě: polož mi jednu otázku k této pozici, která prověří, jestli jí rozumím. Neprozrazuj odpověď a počkej, co odpovím.">Vyzkoušej mě</button></div>' +
    '<div class="log" aria-live="polite"></div><div class="tier muted small"></div>' +
    '<div class="in"><input type="text" class="txt" placeholder="Zeptej se nebo odpověz lektorovi…" aria-label="Zpráva pro lektora"><button class="icon mic" hidden aria-label="Diktovat zprávu">🎙︎</button><button class="btn pri send">Poslat</button></div>' +
    '<p class="vhint small" hidden aria-live="polite"></p><p class="recinfo muted small" style="margin:2px 0 0"></p>' +
    '<div class="row" style="margin-top:8px"><button class="btn deep" hidden>Prohloubit rozbor</button><button class="btn pinb" hidden>Uložit k pozici</button><button class="btn back" hidden>Zpět na pozici</button><button class="btn stop" hidden>Zastavit čtení</button><button class="btn clr" hidden>Smazat šipky lektora</button><button class="btn new" hidden>Nový rozhovor</button></div></div>';
  const q = s => host.querySelector(s), log = q('.log'), txt = q('.txt'), st = q('small');
  let sample = null, tts = null, dict = null, busy = false, hist = [], ctrl = null, live = false, demo = null;
  st.textContent = 'připojuji…';
  (async () => {
    sample = await window.claude?.use?.('sample');
    st.textContent = sample ? 'Claude · ověřuje tahy na šachovnici' : 'není v tomto zobrazení dostupný';
    if (!sample) host.querySelectorAll('button,input,select').forEach(b => b.disabled = true);
  })();
  const voiceOn = () => conv;
  const showCw = () => { q('.conv').hidden = !dict; };
  (async () => { tts = await window.claude?.use?.('tts'); if (tts) { q('.vwrap').hidden = false; tts.onState(({ state }) => { q('.stop').hidden = state === 'idle' && !(window.speechSynthesis && speechSynthesis.speaking); }); } })();
  /* --- voice conversation: one click opens the microphone for the whole conversation (up to 60 min).
     A pause of ~1.7 s sends what was said. The answer is read by the browser's Czech voice while the
     microphone stays open (what it hears meanwhile is ignored); without a Czech browser voice the Claude
     voice reads it and the microphone pauses, so one tap or Space continues. --- */
  let base = '', conv = false, muted = false, silT = 0, partial = '', resumeAfter = false;
  const csVoice = () => { try { return (speechSynthesis.getVoices() || []).find(v => /^cs/i.test(v.lang)) || null; } catch (e) { return null; } };
  try { window.speechSynthesis && speechSynthesis.getVoices(); } catch (e) {}
  let resumeTries = 0;
  function autoResume() {
    if (!conv || live) return;
    if (resumeTries++ > 4) { convUi('Mikrofon se zastavil. Klepni na Pokračovat nebo stiskni mezerník.'); return; }
    convUi('Znovu zapínám mikrofon…');
    setTimeout(() => { if (!conv || live) return; (DICT_OWNER = ME, dict).start({ language: 'cs' }).then(() => { resumeTries = 0; convUi('Poslouchám.'); }).catch(() => convUi('Mikrofon se zastavil. Klepni na Pokračovat nebo stiskni mezerník.')); }, 400);
  }
  function setRecInfo(t) { q('.recinfo').textContent = t; }
  function convUi(msg) {
    const b = q('.conv');
    b.textContent = conv ? (live ? 'Ukončit hlasový rozhovor' : 'Pokračovat v rozhovoru') : '🎙︎ Hlasový rozhovor';
    b.classList.toggle('pri', !conv); b.classList.toggle('live', conv && live);
    q('.vhint').hidden = !conv; if (msg != null) q('.vhint').textContent = msg;
  }
  function micToggle() {
    if (!dict) return;
    if (live) { dict.stop().catch(() => {}); return; }
    stopVoice();
    base = txt.value ? txt.value + ' ' : '';
    (DICT_OWNER = ME, dict).start({ language: 'cs' }).catch(e => { if (e && e.code === 'not_granted') { q('.mic').hidden = true; q('.conv').hidden = true; conv = false; convUi(); } });
  }
  function convToggle() {
    if (!dict) return;
    if (conv && live) { conv = false; txt.value = ''; base = ''; dict.stop().catch(() => {}); stopVoice(); convUi(); return; }
    conv = true; q('.voice').checked = true; muted = false; base = ''; txt.value = '';
    stopVoice();
    (DICT_OWNER = ME, dict).start({ language: 'cs' }).catch(e => { if (e && e.code === 'not_granted') { conv = false; q('.conv').hidden = true; q('.mic').hidden = true; } convUi(); });
    convUi('Poslouchám. Mluv normálně, po krátké pauze se zpráva odešle sama.');
  }
  function stopVoice() { try { tts && tts.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
  function armSilence() {
    clearTimeout(silT);
    if (!conv || muted) return;
    silT = setTimeout(() => { const t = (base + partial).trim(); if (t && !busy && !muted && !partial) { base = ''; ask(t); } else if (t && partial) armSilence(); }, 1700);
  }
  (async () => {
    const plat0 = await window.claude?.use?.('dictation'), brw = browserRec();
    let platLang = 'cs-CZ';
    const plat = plat0 && Object.assign(Object.create(null), { kind: 'claude', stop: () => plat0.stop(), active: () => plat0.active(), onPartial: h => plat0.onPartial(h), onFinal: h => plat0.onFinal(h), onState: h => plat0.onState(h),
      start: () => plat0.start({ language: platLang }).then(() => setRecInfo('Rozpoznávání řeči: Claude (' + platLang + ')')).catch(e => { if (e && e.code === 'unavailable' && platLang === 'cs-CZ') { platLang = 'cs'; return plat0.start({ language: 'cs' }).then(() => setRecInfo('Rozpoznávání řeči: Claude (cs)')); } if (e && e.code === 'unavailable') setRecInfo('Rozpoznávání řeči Claude češtinu nepodporuje.'); throw e; }) });
    dict = brw || plat; if (!dict) return;
    if (brw && plat) { const origStart = brw.start; brw.start = o => origStart.call(brw, o).then(() => setRecInfo('Rozpoznávání řeči: Chrome (čeština)')).catch(e => { if (e && e.code === 'not_granted' && dict === brw) { dict = plat; wire(plat); setRecInfo('Chrome rozpoznávání v aplikaci zablokoval, používám Claude.'); return plat.start(); } throw e; }); }
    wire(dict);
  })();
  function wire(dict) {
    const mic = q('.mic'); mic.hidden = false; showCw(); convUi();
    if (dict.kind !== 'browser') { /* platform dictation */ }
    dict.onPartial(({ text }) => { if (DICT_OWNER !== ME) return; if (muted && !(conv && bargeIn(text))) return; partial = text; txt.value = base + text; if (conv) armSilence(); });
    dict.onFinal(({ text }) => { if (DICT_OWNER !== ME) return; if (muted && !(conv && bargeIn(text))) return; partial = ''; base = (base + text).replace(/^\s+/, ''); txt.value = base; if (conv) armSilence(); });
    dict.onState(({ state, reason }) => {
      if (DICT_OWNER !== ME) { live = false; q('.mic').classList.remove('live'); return; }
      const was = live; live = state === 'listening'; mic.classList.toggle('live', live && !conv);
      if (conv) {
        if (!live && state === 'idle') {
          if (reason === 'stopped' && resumeAfter) convUi('Lektor mluví…');
          else if (reason !== 'stopped' && reason !== 'viewer_stopped' && reason !== 'not_granted' && reason !== 'unavailable') { autoResume(); }
          else if (reason !== 'stopped') { convUi(reason === 'hidden' ? 'Rozhovor se pozastavil, když jsi odešel ze stránky. Klepni na Pokračovat.' : reason === 'time_limit' ? 'Hodina uplynula, klepni na Pokračovat.' : 'Mikrofon se zastavil. Klepni na Pokračovat.'); }
          else convUi();
        } else convUi();
        return;
      }
      if (was && !live && txt.value.trim()) ask(txt.value.trim());
    });
    if (!mic.dataset.w) { mic.dataset.w = 1; mic.addEventListener('click', micToggle); }
  }
  q('.conv').addEventListener('click', () => { if (conv && !live) { resumeAfter = false; (DICT_OWNER = ME, dict).start({ language: 'cs' }).catch(() => {}); muted = false; base = ''; convUi('Poslouchám.'); stopVoice(); return; } convToggle(); });
  document.addEventListener('keydown', e => {
    if (e.key !== ' ' || !conv || !dict || !host.offsetParent || e.repeat) return;
    const t = e.target, tag = (t && t.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(tag) || (t && t.isContentEditable)) return;
    e.preventDefault();
    if (!live) { resumeAfter = false; stopVoice(); muted = false; base = ''; (DICT_OWNER = ME, dict).start({ language: 'cs' }).catch(() => {}); convUi('Poslouchám.'); }
  });
  function parseParas(out) {
    return out.split(/\n+/).map(t => t.trim()).filter(Boolean).map(t => {
      const shapes = []; const ok = x => /^[a-h][1-8]$/.test(x);
      const text = t.replace(/\[\[([^\]]*)\]\]\s*/g, (m, list) => {
        for (const it of list.split(/[\s,]+/).filter(Boolean)) {
          const col = { G: 'g', R: 'r', B: 'b', Y: 'y' }[it[0].toUpperCase()]; const sq = col ? it.slice(1).toLowerCase() : it.toLowerCase(); const c = col || 'y';
          if (sq.length === 4 && ok(sq.slice(0, 2)) && ok(sq.slice(2))) shapes.push({ type: 'arrow', from: C.sqIdx(sq.slice(0, 2)), to: C.sqIdx(sq.slice(2)), color: c });
          else if (ok(sq)) shapes.push({ type: 'square', sq: C.sqIdx(sq), color: c });
        }
        return '';
      }).trim();
      return { text, shapes: shapes.slice(0, 6) };
    }).filter(x => x.text);
  }
  function showPara(pp) {
    log.querySelectorAll('.para.on').forEach(e => e.classList.remove('on'));
    if (pp.el) pp.el.classList.add('on');
    if (pp.shapes.length) { board().shapes(pp.shapes.slice()); q('.clr').hidden = false; }
  }
  /* live speech while the answer streams in (browser Czech voice only: it can talk while the mic listens) */
  let SP = null, interrupted = false;
  const normW = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 1);
  function streamStart() {
    const v = csVoice(); if (!conv || !v) return null;
    try { speechSynthesis.cancel(); } catch (e) {}
    muted = true; partial = ''; base = ''; txt.value = '';
    return SP = { v, said: 0, shown: -1, queued: 0, done: false, heard: new Set(), t0: Date.now() };
  }
  function speakChunk(text) {
    const sp = SP; if (!sp || !text.trim()) return;
    const u = new SpeechSynthesisUtterance(speakify(text)); u.lang = sp.v.lang; u.voice = sp.v;
    normW(u.text).forEach(w => sp.heard.add(w)); sp.queued++;
    u.onstart = () => { q('.stop').hidden = false; convUi('Lektor mluví… Můžeš ho kdykoli přerušit.'); };
    u.onend = u.onerror = () => { if (SP !== sp) return; sp.queued--; if (sp.done && sp.queued <= 0) streamEnd(); };
    speechSynthesis.speak(u);
  }
  function streamFeed(raw, final) {
    const sp = SP; if (!sp) return;
    const paras = raw.split(/\n+/);
    paras.forEach((t, i) => { if (i > sp.shown && /^\s*\[\[[^\]]*\]\]/.test(t)) { sp.shown = i; const pp = parseParas(t)[0]; if (pp) showPara(pp); } });
    const clean = raw.replace(/\[\[[^\]]*\]\]\s*/g, '').replace(/\[\[[^\]]*$/, '').replace(/\*\*/g, '');
    let end = final ? clean.length : -1;
    if (!final) { const re = /(?<![0-9])[.!?…:](?=\s)|\n/g; let m; while ((m = re.exec(clean))) if (m.index + 1 > sp.said) end = m.index + 1; }
    if (end > sp.said) { speakChunk(clean.slice(sp.said, end)); sp.said = end; }
    if (final) { sp.done = true; if (sp.queued <= 0) streamEnd(); }
  }
  function streamEnd() {
    if (!SP) return; SP = null;
    setTimeout(() => { muted = false; base = ''; partial = ''; txt.value = ''; q('.stop').hidden = true; if (conv && !live) autoResume(); else if (conv) convUi('Poslouchám.'); }, 500);
  }
  function bargeIn(text) {
    const sp = SP; if (!sp && !(busy && conv)) return false;
    const w = normW(text); if (w.length < 2) return false;
    if (sp) { const echo = w.filter(x => sp.heard.has(x)).length / w.length; if (echo >= 0.5) return false; }
    interrupted = true; SP = null; stopVoice(); if (busy && ctrl) ctrl.abort();
    muted = false; q('.stop').hidden = true; convUi('Poslouchám.'); return true;
  }
  function speakAnswer(pp) {
    const paras = pp.map(x => speakify(x.text));
    const v = window.speechSynthesis && window.SpeechSynthesisUtterance ? csVoice() : null;
    if (v) {
      muted = true; partial = ''; base = ''; txt.value = ''; convUi('Lektor mluví… Pak mluv ty.'); q('.stop').hidden = false;
      try { speechSynthesis.cancel(); } catch (e) {}
      paras.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = v.lang; u.voice = v; u.onstart = () => showPara(pp[i]); if (i === paras.length - 1) { u.onend = u.onerror = () => setTimeout(() => { muted = false; base = ''; partial = ''; txt.value = ''; q('.stop').hidden = true; if (conv && !live) autoResume(); else convUi('Poslouchám.'); }, 700); } speechSynthesis.speak(u); });
      return;
    }
    if (!tts) { if (conv) { muted = false; convUi('Poslouchám.'); } return; }
    const stopFirst = conv && live ? (resumeAfter = true, dict.stop().catch(() => {})) : Promise.resolve();
    stopFirst.then(() => { const off = tts.onLine ? tts.onLine(({ id }) => { const k = +String(id || '').slice(1); if (pp[k]) showPara(pp[k]); }) : null; return tts.speak(paras.map((t, i) => ({ text: t.slice(0, 1990), id: 'p' + i })), { language: 'cs' }).finally(() => { if (typeof off === 'function') off(); }); }).catch(() => {}).then(() => { if (conv) { muted = false; resumeAfter = false; if (!live) autoResume(); else convUi('Poslouchám.'); } });
  }
  q('.stop').addEventListener('click', () => { stopVoice(); if (conv) { muted = false; base = ''; partial = ''; txt.value = ''; q('.stop').hidden = true; convUi(live ? 'Poslouchám.' : 'Klepni na Pokračovat nebo stiskni mezerník.'); } });
  q('.clr').addEventListener('click', () => { board().shapes(getCtx().shapes || []); q('.clr').hidden = true; });
  q('.back').addEventListener('click', endDemo);
  q('.new').addEventListener('click', () => reset());
  host.querySelectorAll('.q button').forEach(b => b.addEventListener('click', () => ask(b.dataset.q, b.textContent, null, b.dataset.k)));
  let lastQ = null;
  q('.deep').addEventListener('click', () => { if (lastQ) ask(lastQ.question, lastQ.label, lastQ.next, lastQ.kind, true); });
  q('.pinb').addEventListener('click', () => { if (lastQ && lastQ.ctx.onSave && lastQ.out) { lastQ.ctx.onSave(lastQ.label || lastQ.question, lastQ.out); q('.pinb').hidden = true; } });
  q('.send').addEventListener('click', () => txt.value.trim() && ask(txt.value.trim()));
  txt.addEventListener('keydown', e => { if (e.key === 'Enter' && txt.value.trim()) ask(txt.value.trim()); });

  function bubble(role, text) {
    const d = document.createElement('div'); d.className = 'msg ' + role; d.textContent = text; log.appendChild(d);
    while (log.children.length > 40) log.firstChild.remove();
    log.scrollTop = log.scrollHeight; return d;
  }
  function endDemo() {
    if (demo) { demo.stop = true; if (board().state.pos === demo.lastPos) board().set(demo.snap); demo = null; }
    q('.back').hidden = true;
  }
  async function runDemo(start, moves) {
    endDemo();
    const b = board(), s = b.state, snap = { pos: s.pos, orient: s.orient, last: s.last, shapes: s.shapes, interactive: s.interactive };
    const me = demo = { stop: false, snap, lastPos: null };
    q('.back').hidden = false;
    let p = start;
    for (const m of moves) {
      await new Promise(r => setTimeout(r, 900));
      if (me.stop || demo !== me) return;
      p = C.apply(p, m); me.lastPos = p; b.set({ pos: p, last: m, shapes: [], interactive: false, orient: snap.orient });
    }
  }
  function facts(pos) {
    const side = pos.turn, o = side === 'w' ? 'b' : 'w', val = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
    const mat = { w: 0, b: 0 }, hang = [];
    pos.b.forEach((k, s) => {
      if (!k) return; mat[k[0]] += val[k[1]];
      if (k[1] === 'K') return;
      const att = C.attackers(pos, s, k[0] === 'w' ? 'b' : 'w'), def = C.attackers(pos, s, k[0]);
      if (att.length) hang.push({ square: C.sqName(s), piece: (k[0] === 'w' ? 'bílý ' : 'černý ') + NAMES[k[1]], attackedBy: att.map(a => pos.b[a][1] + C.sqName(a)), defendedBy: def.length });
    });
    const legal = C.legal(pos), sans = legal.map(m => C.san(pos, m));
    const ks = pos.b.indexOf(o + 'K'), ring = [];
    for (let d = -9; d <= 9; d++) { const t = ks + d; if (t >= 0 && t < 64 && Math.abs((t % 8) - (ks % 8)) <= 1 && Math.abs((t >> 3) - (ks >> 3)) <= 1) ring.push(t); }
    return {
      fen: C.fen(pos), sideToMove: side === 'w' ? 'bílý' : 'černý', inCheck: C.inCheck(pos, side), checkmate: C.isMate(pos),
      material: { bily: mat.w, cerny: mat.b }, legalMoves: sans,
      checks: sans.filter(s => /[+#]/.test(s)), captures: sans.filter(s => s.includes('x')),
      attackedPieces: hang,
      enemyKingZoneAttackedBy: [...new Set(ring.flatMap(t => C.attackers(pos, t, side)).map(a => pos.b[a][1] + C.sqName(a)))]
    };
  }
  function walk(pos, moves) {
    let p = pos; const played = [], ms = [];
    for (const mv of (moves || []).slice(0, 16)) {
      const m = C.parseSan(p, String(mv));
      if (!m) return { ok: false, played, ms, p, illegal: mv, legalHere: C.legal(p).map(x => C.san(p, x)) };
      played.push(C.san(p, m)); ms.push(m); p = C.apply(p, m);
    }
    return { ok: true, played, ms, p };
  }
  const TIERS = ['quick', 'default', 'complex'], TNAME = { quick: 'rychlý model', default: 'silnější model', complex: 'nejsilnější model' };
  function pickTier(question, kind, f) {
    if (kind === 'plans' || kind === 'think' || kind === 'quiz') return 'default';
    if (!kind && question.length > 90) return 'default';
    if (hist.length >= 2) return 'default';
    if (f.inCheck || f.checks.length >= 2 || f.captures.length >= 5) return 'default';
    return 'quick';
  }
  async function ask(question, label, forceTier, kind, deeper) {
    if (busy || !sample) return;
    const spoken = !!(live || conv); question = unspeak(question);
    if (live && dict && !conv) dict.stop().catch(() => {});
    clearTimeout(silT); if (conv) { muted = true; partial = ''; convUi('Lektor přemýšlí…'); }
    const ctx = deeper && lastQ ? lastQ.ctx : getCtx();
    busy = true; txt.value = ''; base = '';
    bubble('you', (label || question) + (deeper ? ' (hlubší rozbor)' : ''));
    const ans = bubble('ai', 'Lektor přemýšlí…');
    q('.deep').hidden = true; q('.pinb').hidden = true; q('.tier').textContent = ''; q('.new').hidden = false;
    const pos = ctx.pos, foc = q('.foc').value, voice = voiceOn();
    let tier = forceTier || (conv ? 'default' : pickTier(question, kind, facts(pos))), escalate = null;
    interrupted = false; const sp = streamStart();
    const autoF = ctx.ply <= (ctx.openingEnd || 0) ? 'opening' : (Object.values(facts(pos).material).reduce((a, b) => a + b, 0) <= 26 ? 'endgame' : 'middle');
    const drawn = []; let demoUsed = false;
    const tools = [
      { name: 'position_facts', description: 'Vrátí přesná fakta o aktuální pozici: FEN, kdo je na tahu, materiál, všechny legální tahy v SAN, šachy, braní, napadené figury a útočníky kolem soupeřova krále. Zavolej vždy jako první.', inputSchema: { type: 'object', properties: {} }, execute: () => facts(pos) },
      { name: 'try_line', description: 'Zahraje posloupnost tahů v SAN (anglická písmena N,B,R,Q,K) od aktuální pozice a ověří jejich legalitu. Vrátí, které tahy prošly, chybu a fakta o výsledné pozici. Každou variantu, kterou zmíníš, nejdřív ověř tímto nástrojem.', inputSchema: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } }, required: ['moves'] },
        execute: ({ moves }) => {
          const r = walk(pos, moves);
          if (!r.ok) return { ok: false, played: r.played, illegal: r.illegal, legalHere: r.legalHere };
          const f = facts(r.p); return { ok: true, played: r.played, after: { fen: f.fen, sideToMove: f.sideToMove, inCheck: f.inCheck, checkmate: f.checkmate, material: f.material, checks: f.checks, captures: f.captures } };
        } },
      { name: 'show_on_board', description: 'Nakreslí na šachovnici šipky a zvýrazní pole. Barvy: green = plán/dobrý tah, red = hrozba/slabina, blue = alternativa, yellow = klíčové pole. Nejvýš 6 tvarů. Kresli vždy, když mluvíš o konkrétních polích nebo tazích.', inputSchema: { type: 'object', properties: { arrows: { type: 'array', items: { type: 'object', properties: { from: { type: 'string' }, to: { type: 'string' }, color: { type: 'string' } } } }, squares: { type: 'array', items: { type: 'object', properties: { square: { type: 'string' }, color: { type: 'string' } } } } } },
        execute: ({ arrows = [], squares = [] }) => {
          const ok = s => /^[a-h][1-8]$/.test(s || ''), cc = c => ({ green: 'g', red: 'r', blue: 'b', yellow: 'y' }[c] || 'g');
          for (const a of arrows) if (ok(a.from) && ok(a.to)) drawn.push({ type: 'arrow', from: C.sqIdx(a.from), to: C.sqIdx(a.to), color: cc(a.color) });
          for (const s of squares) if (ok(s.square)) drawn.push({ type: 'square', sq: C.sqIdx(s.square), color: cc(s.color) });
          drawn.splice(0, Math.max(0, drawn.length - 6));
          board().shapes(drawn.slice()); q('.clr').hidden = false; return 'nakresleno';
        } }
    ];
    if (!ctx.secret) {
      tools.push({ name: 'play_line', description: 'Přehraje variantu tah po tahu na šachovnici, aby ji žák viděl (asi 1 tah za sekundu). Tahy v SAN od aktuální pozice, nejvýš 10. Použij nejvýš jednou za odpověď, až když variantu vysvětluješ; žák se pak tlačítkem vrátí na původní pozici.', inputSchema: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } }, required: ['moves'] },
        execute: ({ moves }) => {
          if (demoUsed) return { ok: false, error: 'variantu už jsi v této odpovědi přehrál' };
          const r = walk(pos, (moves || []).slice(0, 10));
          if (!r.ok) return { ok: false, played: r.played, illegal: r.illegal, legalHere: r.legalHere };
          demoUsed = true; runDemo(pos, r.ms); return { ok: true, played: r.played };
        } });
      tools.push({ name: 'engine_eval', description: 'Zeptá se Stockfishe na hodnocení pozice po zadaných tazích (prázdný seznam = aktuální pozice). Vrátí 3 nejlepší pokračování v SAN a hodnocení v pěšcích z pohledu bílého. Použij, když si nejsi jistý hodnocením nebo když žák navrhuje vlastní tah.', inputSchema: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } } },
        execute: async ({ moves }) => {
          const r = walk(pos, moves || []);
          if (!r.ok) return { ok: false, illegal: r.illegal, legalHere: r.legalHere };
          if (!window.Engine) return { ok: false, error: 'engine není k dispozici' };
          await Engine.boot();
          if (Engine.status.kind !== 'stockfish') return { ok: false, error: 'Stockfish se nenačetl' };
          const res = await Engine.analyse(r.p, { depth: 14, multipv: 3 });
          const sg = r.p.turn === 'w' ? 1 : -1;
          return { ok: true, sideToMove: r.p.turn === 'w' ? 'bílý' : 'černý', lines: res.lines.map(l => {
            let p = r.p; const san = [];
            for (const u of l.pv.slice(0, 6)) { const m = C.fromUci(p, u); if (!m) break; san.push(C.san(p, m)); p = C.apply(p, m); }
            return { moves: san.join(' '), eval: l.mate != null ? 'mat v ' + Math.abs(l.mate) + ' pro ' + ((l.mate > 0) === (sg > 0) ? 'bílého' : 'černého') : (l.score * sg / 100).toFixed(2) };
          }) };
        } });
    }
    const escTool = { name: 'need_deeper_analysis', description: 'Zavolej, pokud je pozice nebo otázka na tebe příliš složitá (hluboká taktika, mnoho variant, nejasné hodnocení). Odpověď se přeruší a otázku převezme silnější model. Nepiš pak už nic dalšího.', inputSchema: { type: 'object', properties: { reason: { type: 'string' } } },
      execute: ({ reason }) => { escalate = reason || 'složitá pozice'; setTimeout(() => ctrl && ctrl.abort(), 0); return 'předávám'; } };
    const brief = [
      'Jsi šachový trenér a mluvíš česky. Žák hraje na Lichessu rapid kolem 2100–2200. Taktiku a střední hru zvládá; v zahájení si buduje repertoár (za černé francouzská a slovanská obrana) a chce hlavně rozumět idejím.',
      FOCUS[foc === 'auto' ? autoF : foc],
      'Styl: uč způsob myšlení, ne jen tahy. Používej strukturu: 1) Co chtěl soupeř posledním tahem. 2) Hrozby obou stran. 3) Slabiny a pěšcová struktura. 4) Plán. 5) Kandidátní tahy.',
      'Vedete rozhovor: navazuj na předchozí výměny a odkazuj na ně. Pokud jsi v předchozí odpovědi položil žákovi otázku a teď odpovídá, nejdřív jeho odpověď ohodnoť (co je správně, co chybí), pak doplň vysvětlení a můžeš položit další otázku.',
      kind === 'quiz' ? 'Žák chce být vyzkoušen: polož JEDNU konkrétní otázku k pozici (plán, slabina, pěšcový zlom, nejhorší figura, kandidátní tah). Neodpovídej na ni a nekresli řešení. Nejvýš 60 slov.' : '',
      'Pravidla: nejdřív zavolej position_facts. Každý tah nebo variantu, kterou uvedeš, nejdřív ověř přes try_line. Nikdy netvrď nic, co fakta nepotvrzují; když si nejsi jistý hodnocením, ověř ho přes engine_eval nebo to řekni. Na šachovnici kresli přes show_on_board.' + (ctx.secret ? '' : ' Variantu, kterou chceš ukázat tah po tahu, přehraj nástrojem play_line.'),
      ctx.secret ? 'DŮLEŽITÉ: žák právě hádá nebo opakuje tah. Nikdy neprozraď konkrétní nejlepší tah ani tah z partie či repertoáru. Dávej jen myšlenkové nápovědy (na co se dívat, které pole nebo figura je důležitá) a nekresli šipku řešení.' : '',
      'KRESLENÍ BĚHEM VÝKLADU: začni každý odstavec značkou s tvary, které k němu patří, např. [[Gc7c5 Gd8b6 Rd4 Ye5]] (G zelená = plán, R červená = hrozba/slabina, B modrá = alternativa, Y žlutá = klíčové pole; 4 znaky pole-pole = šipka, 2 znaky = pole). Když žák odstavec čte nebo poslouchá, šachovnice ukáže právě tyto tvary. Max 5 tvarů na odstavec, šipky jen pro tahy figur, které na výchozím poli opravdu stojí. ' +
      'Tahy piš v SAN s anglickými písmeny (N, B, R, Q, K). ' + (voice ? 'Je to živý hlasový rozhovor jako po telefonu: odpovídej rychle a přirozeně, 2 až 4 krátké věty (nejvýš 70 slov), mluvený jazyk, žádné seznamy ani závorky. Nástroje volej jen nezbytně (position_facts jednou, try_line jen pro konkrétní variantu). Na konci můžeš položit krátkou otázku.' : 'Odpověď nejvýš 200 slov, krátké odstavce, bez nadpisů.'),
      '', 'KONTEXT: ' + ctx.title + '. ' + ctx.desc,
      ctx.knowledge ? 'ZNALOSTI Z REPERTOÁRU A KURZU:\n' + ctx.knowledge : '',
      'Tahy až k aktuální pozici: ' + (ctx.moves || '(výchozí pozice)'),
      ctx.comment ? 'Komentář kurzu k této pozici: ' + ctx.comment : '',
      spoken ? 'Pozor: zpráva byla nadiktována česky a automatický přepis mohl slova zkomolit nebo je přepsat jako podobně znějící anglická slova. Vykládej ji foneticky jako češtinu o šachu; když si nejsi jistý, krátce se zeptej, co žák myslel.' : '', '', 'ZPRÁVA ŽÁKA: ' + question
    ].filter(Boolean).join('\n');
    const msgs = hist.slice(-12).concat([{ role: 'user', content: brief }]);
    let r = null, err = null;
    for (;;) {
      escalate = null; ctrl = new AbortController();
      const canEsc = tier !== 'complex' && !conv;
      q('.tier').textContent = 'Odpovídá ' + TNAME[tier] + '…';
      try {
        r = await sample(msgs, { tools: canEsc ? tools.concat([escTool]) : tools, modelTier: tier, signal: ctrl.signal, cache: false, onText: ({ text }) => { if (sp && SP === sp && !escalate) streamFeed(text, false); if (!escalate) { ans.textContent = text.replace(/\*\*/g, '').replace(/\[\[[^\]]*\]\]\s*/g, '').replace(/\[\[[^\]]*$/, ''); log.scrollTop = log.scrollHeight; } } });
        err = null;
      } catch (e) { err = e; }
      if (escalate && canEsc) { tier = TIERS[TIERS.indexOf(tier) + 1]; ans.textContent = 'Pozice je složitější (' + escalate + '), předávám silnějšímu modelu…'; continue; }
      break;
    }
    if (interrupted) {
      const shown = ans.textContent.trim();
      ans.textContent = shown ? shown + ' (přerušeno)' : '(přerušeno)';
      if (shown) hist.push({ role: 'user', content: 'Pozice po tazích ' + (ctx.moves || '-') + '. Žák: ' + question }, { role: 'assistant', content: shown + ' [žák mě přerušil]' });
      q('.tier').textContent = ''; busy = false; armSilence(); return;
    }
    try {
      if (err) throw err;
      const out = (r.text || '').replace(/\*\*/g, '').trim();
      const paras = parseParas(out);
      ans.textContent = '';
      if (!paras.length) ans.textContent = 'Lektor neodpověděl.';
      paras.forEach((pp, i) => { const el = document.createElement('div'); el.className = 'para' + (pp.shapes.length ? ' has' : ''); el.textContent = pp.text; if (pp.shapes.length) { el.title = 'Ukázat na šachovnici'; el.onclick = () => showPara(pp); } pp.el = el; ans.appendChild(el); });
      const plainOut = paras.map(x => x.text).join('\n\n');
      if (paras[0]) showPara(paras.find(x => x.shapes.length) || paras[0]);
      log.scrollTop = log.scrollHeight;
      q('.tier').textContent = 'Odpověděl ' + TNAME[tier] + '.';
      const nx = TIERS[TIERS.indexOf(tier) + 1];
      lastQ = { question, label, kind, ctx, next: nx, out: plainOut };
      q('.deep').hidden = !nx; q('.pinb').hidden = !(ctx.onSave && out && kind !== 'quiz');
      hist.push({ role: 'user', content: 'Pozice po tazích ' + (ctx.moves || '-') + '. Žák: ' + question }, { role: 'assistant', content: plainOut });
      if (sp && SP === sp) { streamFeed(out, true); } else if (sp) { /* stream was stopped */ } else if ((q('.voice').checked || conv) && paras.length) speakAnswer(paras); else if (conv) { muted = false; convUi('Poslouchám.'); }
    } catch (e) {
      q('.tier').textContent = '';
      ans.textContent = e && e.code === 'rate_limited' ? 'Lektor je teď přetížený, zkus to za chvíli.' : e && e.code === 'not_granted' ? 'Lektor není povolený.' : 'Lektor teď neodpověděl' + (e && e.text ? ': ' + e.text : '.');
      if (conv) { SP = null; muted = false; convUi('Poslouchám.'); }
    }
    busy = false;
  }
  function reset() { endDemo(); stopVoice(); hist = []; lastQ = null; log.innerHTML = ''; q('.tier').textContent = ''; q('.deep').hidden = true; q('.pinb').hidden = true; q('.clr').hidden = true; q('.new').hidden = true; }
  return { reset, ask: (question, label, kind) => ask(question, label, null, kind) };
}

/* ---------- game view ---------- */
const G = { gi: -1, mode: 'study', node: null, orient: 'w', guess: null, usr: 0 };
const gBoard = Board($('#gBoard'), { id: bid++, onMove: m => onGameMove(m), side: () => G.mode === 'guess' ? G.game.winner : null, onSwipe: d => step(d) });
const ctxDesc = () => {
  const g = G.game, m = g.meta;
  return g.tags.White + ' – ' + g.tags.Black + ', ' + m.place + ' ' + m.year + '. Zahájení: ' + m.opening.name + '. Téma: ' + m.theme + '. Režim: ' + ({ opening: 'lekce zahájení', study: 'studium partie', guess: 'hádání tahů' })[G.mode] + '.';
};
const tutor1 = Tutor($('#tutor'), () => {
  const n = G.node; return { pos: n.pos, ply: n.ply, openingEnd: G.game.meta.opening.end, title: G.game.meta.title, desc: ctxDesc(), moves: pathTo(n).map(moveLabel).join(' '), comment: G.mode === 'guess' ? '' : n.comment, secret: G.mode === 'guess', shapes: n.shapes };
}, () => gBoard);

function openGame(i, mode) {
  if (G.gi !== i) { tutor1.reset(); G.gi = i; G.game = GAMES[i]; G.orient = G.game.tags.Orientation === 'black' ? 'b' : 'w'; }
  const g = G.game, m = g.meta;
  $('#gWeek').textContent = 'Týden ' + m.week + ' · ' + K.blocks[m.block].name;
  $('#gTitle').textContent = m.title;
  $('#gSub').textContent = g.tags.White + ' – ' + g.tags.Black + ' · ' + m.place + ' ' + m.year + ' · ' + m.opening.name;
  const pm = G.pending; G.pending = null;
  setMode(mode || pm || (P.opening[i] ? 'study' : 'opening'));
}
function setPlayers() {
  const g = G.game, top = G.orient === 'w' ? 'b' : 'w', res = g.tags.Result.split('-');
  const nm = c => (c === 'w' ? '○ ' + g.tags.White : '● ' + g.tags.Black);
  $('#pTop').textContent = nm(top); $('#pBot').textContent = nm(G.orient);
  $('#rTop').textContent = top === 'w' ? res[0] : res[1]; $('#rBot').textContent = G.orient === 'w' ? res[0] : res[1];
}
function setMode(mode) {
  G.mode = mode;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  if (mode === 'opening') G.node = G.game.main[0];
  if (mode === 'study') G.node = G.game.main[0];
  if (mode === 'guess') startGuess();
  else showNode();
}
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));

function showNode() {
  const n = G.node;
  gBoard.set({ pos: n.pos, orient: G.orient, last: n.move || null, shapes: G.mode === 'guess' ? [] : (n.shapes || []), interactive: true });
  setPlayers();
  if (G.mode === 'opening') renderOpening();
  else if (G.mode === 'study') renderStudy();
  else renderGuess();
}
function go(n) { if (n) { G.node = n; showNode(); } }
function step(d) {
  if (G.mode === 'guess') return;
  const n = G.node, lim = G.mode === 'opening' ? G.game.meta.opening.end : 1e9;
  if (d === -1) go(n.parent);
  if (d === 1 && n.children[0] && n.ply < lim) go(n.children[0]);
  if (d === -2) go(G.game.root);
  if (d === 2) { let x = n; while (x.children[0] && x.ply < lim) x = x.children[0]; go(x); }
}
$('#bFirst').onclick = () => step(-2); $('#bPrev').onclick = () => step(-1); $('#bNext').onclick = () => step(1); $('#bLast').onclick = () => step(2);
$('#bFlip').onclick = () => { G.orient = G.orient === 'w' ? 'b' : 'w'; showNode(); };
document.addEventListener('keydown', e => {
  if (!$('#v-game').classList.contains('on') || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowUp') step(-2); else if (e.key === 'ArrowDown') step(2);
});

function onGameMove(m) {
  if (G.mode === 'guess') return guessMove(m);
  const n = G.node, ex = n.children.find(c => c.move.from === m.from && c.move.to === m.to && c.move.promo === m.promo);
  if (ex) { if (G.mode === 'opening' && ex.ply > G.game.meta.opening.end) { G.mode = 'study'; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === 'study')); } return go(ex); }
  const node = { san: C.san(n.pos, m), move: m, pos: C.apply(n.pos, m), children: [], parent: n, ply: n.ply + 1, comment: '', shapes: [], user: true };
  n.children.push(node);
  if (G.mode === 'opening') { G.mode = 'study'; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === 'study')); }
  go(node);
}

function renderOpening() {
  const o = G.game.meta.opening, n = G.node;
  const ml = G.game.main.slice(1, o.end + 1);
  const note = n.ply === 0 ? 'Projdi úvodní tahy šipkou ▶ nebo táhni sám. U každého tahu uvidíš jeho smysl.' : (o.notes[n.ply] || (n.user ? 'Vlastní tah mimo partii. Zeptej se lektora, co se tím změnilo.' : 'Pokračuj dalším tahem.'));
  if (n.ply >= o.end && !n.user && !P.opening[G.gi]) { P.opening[G.gi] = true; save(); }
  $('#pane').innerHTML = '<h3>' + esc(o.name) + ' <span class="muted small">' + esc(o.eco) + '</span></h3>' +
    '<p class="note">' + esc(note) + '</p>' +
    '<div class="moves">' + ml.map(x => (x.ply % 2 ? '<span class="num">' + (x.ply + 1) / 2 + '.</span>' : '') + '<span class="mv' + (x === n ? ' cur' : '') + '" data-p="' + x.ply + '">' + esc(fig(x.san)) + '</span> ').join('') + '</div>' +
    '<h3 style="margin-top:14px">Hlavní myšlenky</h3><ul class="ideas">' + o.ideas.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<p class="small"><b>Dnes:</b> ' + esc(o.today) + '</p>' +
    '<div class="row"><button class="btn pri" id="toStudy">Pokračovat partií</button></div>';
  $('#pane').querySelectorAll('.mv').forEach(e => e.onclick = () => go(G.game.main[+e.dataset.p]));
  $('#toStudy').onclick = () => { G.mode = 'study'; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === 'study')); G.node = G.game.main[Math.min(o.end, G.game.main.length - 1)]; showNode(); };
}

function moveHtml(n) {
  return '<span class="mv' + (n === G.node ? ' cur' : '') + (n.user ? ' usr' : '') + '" data-id="' + idOf(n) + '">' + esc(fig(n.san)) + (n.nag ? '<span class="nag' + n.nag + '">' + NAG[n.nag] + '</span>' : '') + '</span>';
}
const ids = new Map(); let idc = 0;
const idOf = n => { if (!ids.has(n)) ids.set(n, ++idc); return ids.get(n); };
function lineHtml(n, first, isVar) {
  // render n and its continuation; variations of each node rendered after it
  let h = '', x = n, f = first;
  while (x) {
    if (x.ply % 2 || f) h += '<span class="num">' + Math.ceil(x.ply / 2) + (x.ply % 2 ? '.' : '...') + '</span>';
    h += moveHtml(x) + ' ';
    f = false;
    if (x.comment) { h += '<span class="cm">' + esc(x.comment) + '</span>'; f = true; }
    const par = x.parent, sibs = par && par.children[0] === x ? par.children.slice(1) : [];
    for (const v of sibs) { h += '<span class="var">(' + lineHtml(v, true, true) + ')</span>'; f = true; }
    x = x.children[0];
  }
  return h;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ttsNs; (async () => { ttsNs = await window.claude?.use?.('tts'); })();
async function speakText(t) {
  const text = speakify(t).slice(0, 1990);
  if (ttsNs) { try { await ttsNs.speak(text, { language: 'cs' }); return; } catch (e) { if (e && e.code === 'viewer_stopped') throw e; } }
  if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
    return new Promise(r => { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; u.onend = r; u.onerror = r; speechSynthesis.speak(u); } catch (e) { r(); } });
  }
  await sleep(Math.min(9000, 1500 + text.length * 45));
}
function stopSpeech() { try { ttsNs && ttsNs.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
const AUDIO = { on: false };
async function playAudio() {
  AUDIO.on = true; const gi = G.gi;
  let n = G.node; renderStudy();
  try {
    if (n.ply === 0 && G.game.root.comment) await speakText(G.game.root.comment);
    while (AUDIO.on && G.gi === gi && G.mode === 'study' && n.children[0]) {
      n = n.children[0]; G.node = n; showNode();
      if (n.comment) await speakText(moveLabel(n) + '. ' + n.comment); else await sleep(1200);
    }
  } catch (e) {}
  AUDIO.on = false; if (G.mode === 'study') renderStudy();
}
function renderStudy() {
  const n = G.node, last = G.game.main[G.game.main.length - 1];
  if (n === last && !P.studied[G.gi]) { P.studied[G.gi] = true; save(); }
  const head = G.game.root.comment;
  const cur = n.ply === 0 ? head : (n.comment || (n.user ? 'Vlastní tah mimo partii. Zkoumej dál nebo se zeptej lektora.' : ''));
  const label = n.ply ? moveLabel(n) + (n.nag ? NAG[n.nag] : '') : 'Úvod';
  $('#pane').innerHTML = '<p class="note"><b>' + esc(fig(label)) + '</b><br>' + esc(cur || 'Bez komentáře. Zkus si sám odpovědět: co hrozí a jaký je plán?') + '</p>' +
    '<div class="moves" id="mvlist">' + (G.game.root.children[0] ? lineHtml(G.game.root.children[0], true) : '') +
    ' <b>' + esc(G.game.tags.Result) + '</b></div>' +
    (n === last ? '<p class="fb-ok" style="margin:10px 0 0">Partie prostudována. Zkus teď režim Hádej tah.</p>' : '') +
    '<div class="row" style="margin-top:10px"><button class="btn" id="aud">' + (AUDIO.on ? '■ Zastavit výklad' : '▶ Přehrát s výkladem') + '</button></div>';
  $('#aud').onclick = () => { if (AUDIO.on) { AUDIO.on = false; stopSpeech(); renderStudy(); } else playAudio(); };
  $('#pane').querySelectorAll('.mv').forEach(e => e.onclick = () => { for (const [k, v] of ids) if (v === +e.dataset.id) go(k); });
  const c = $('#mvlist .cur'); if (c) c.scrollIntoView({ block: 'nearest' });
}

/* guess-the-move */
const TIME_PER_MOVE = 20;
let gTimer = 0;
function startGuess() {
  const g = G.game, m = g.meta;
  let start = m.opening.end; if (start % 2 === (g.winner === 'w' ? 1 : 0)) start++;
  G.orient = g.winner;
  clearInterval(gTimer);
  G.guess = { i: start, score: 0, max: 0, tries: 0, hint: false, msg: 'Hraješ za ' + (g.winner === 'w' ? 'bílého (' + g.tags.White + ')' : 'černého (' + g.tags.Black + ')') + '. Zahraj tah, který podle tebe zahrál mistr.', done: false, cls: '', busy: false, timed: !!P.timed, firstLoss: null };
  G.node = g.main[start];
  showNode(); armTimer();
}
function guessTarget() { return G.game.main[G.guess.i + 1]; }
function armTimer() {
  clearInterval(gTimer); const gs = G.guess;
  if (!gs || !gs.timed || gs.done) return;
  gs.deadline = Date.now() + TIME_PER_MOVE * 1000;
  gTimer = setInterval(() => {
    if (G.mode !== 'guess' || G.guess !== gs) return clearInterval(gTimer);
    const left = Math.max(0, Math.ceil((gs.deadline - Date.now()) / 1000)), el = document.getElementById('gClock');
    if (el) el.textContent = left + ' s';
    if (left <= 0 && !gs.busy) { clearInterval(gTimer); revealGuess('Čas vypršel.'); }
  }, 250);
}
function recordLoss(l) { P.guessLoss.push(Math.min(500, Math.max(0, Math.round(l)))); if (P.guessLoss.length > 400) P.guessLoss.shift(); }
async function guessMove(m) {
  const gs = G.guess, t = guessTarget(); if (!t || gs.done || gs.busy) return;
  const mover = G.node.pos.turn, sgn = mover === 'w' ? 1 : -1;
  if (m.from === t.move.from && m.to === t.move.to) {
    const pts = gs.hint ? 1 : gs.tries === 0 ? 3 : gs.tries === 1 ? 2 : 1;
    if (gs.tries === 0 && !gs.hint) recordLoss(0);
    gs.score += pts; gs.max += 3; gs.cls = 'fb-ok';
    gs.msg = 'Správně, ' + moveLabel(t) + ' (+' + pts + ').' + (t.comment ? ' ' + t.comment : '');
    return advanceGuess();
  }
  const userSan = C.san(G.node.pos, m);
  if (window.Engine && Engine.status.kind === 'stockfish') {
    gs.busy = true; gs.msg = 'Ověřuji tah ' + userSan + ' Stockfishem…'; gs.cls = ''; renderGuess();
    const [eu, em] = [await Engine.evalWhite(C.apply(G.node.pos, m), 11), await Engine.evalWhite(t.pos, 11)];
    gs.busy = false;
    if (G.guess !== gs) return;
    const loss = Math.max(0, (em - eu) * sgn);
    if (gs.tries === 0 && !gs.hint) recordLoss(loss);
    if (loss <= 30) {
      gs.score += 2; gs.max += 3; gs.cls = 'fb-ok';
      gs.msg = 'Tvůj tah ' + userSan + ' je podle Stockfishe stejně dobrý (+2). Mistr hrál ' + moveLabel(t) + '.' + (t.comment ? ' ' + t.comment : '');
      return advanceGuess();
    }
    gs.tries++; gs.cls = 'fb-no'; gBoard.shake();
    gs.msg = 'Tah ' + userSan + ' mistr nezahrál a je slabší přibližně o ' + (loss >= 5000 ? 'mat' : (loss / 100).toFixed(1) + ' pěšce') + '. ' + (gs.tries >= 2 ? 'Zkus nápovědu nebo se zeptej lektora.' : 'Zkus to znovu.');
    return showNode();
  }
  if (gs.tries === 0 && !gs.hint) gs.firstLoss = null;
  gs.tries++; gs.cls = 'fb-no'; gBoard.shake();
  gs.msg = 'Tah ' + userSan + ' mistr nezahrál. ' + (gs.tries >= 2 ? 'Zkus nápovědu nebo se zeptej lektora.' : 'Zkus to znovu.');
  showNode();
}
function revealGuess(prefix) {
  const gs = G.guess, t = guessTarget(); if (!t) return;
  gs.max += 3; gs.cls = ''; gs.msg = (prefix ? prefix + ' ' : '') + 'Mistr zahrál ' + moveLabel(t) + ' (0 bodů).' + (t.comment ? ' ' + t.comment : '');
  advanceGuess();
}
function advanceGuess() {
  const gs = G.guess; gs.tries = 0; gs.hint = false; clearInterval(gTimer);
  G.node = G.game.main[gs.i + 1]; showNode();
  const opp = G.game.main[gs.i + 2];
  if (!opp) return finishGuess();
  setTimeout(() => {
    if (G.mode !== 'guess' || G.guess !== gs) return;
    gs.i += 2; G.node = opp; showNode();
    if (!G.game.main[gs.i + 1]) finishGuess(); else armTimer();
  }, 650);
}
function finishGuess() {
  const gs = G.guess; gs.done = true; clearInterval(gTimer);
  const pct = gs.max ? Math.round(gs.score / gs.max * 100) : 0;
  if (pct > (P.guess[G.gi] || 0)) P.guess[G.gi] = pct;
  markDaily('guess'); save();
  gs.msg = 'Konec partie. Výsledek ' + pct + ' % (' + gs.score + ' z ' + gs.max + ' bodů). ' + (pct >= 80 ? 'Výborné, hraješ jako mistr.' : pct >= 50 ? 'Dobrá práce.' : 'Projdi partii v režimu Studium a zkus to znovu.');
  gs.cls = 'fb-ok'; showNode();
}
function perfEstimate() {
  const a = P.guessLoss; if (a.length < 20) return null;
  const acpl = a.slice(-150).reduce((x, y) => x + y, 0) / Math.min(150, a.length);
  return { acpl: Math.round(acpl), elo: Math.round(3100 * Math.exp(-0.01 * acpl) / 10) * 10, n: a.length };
}
function renderGuess() {
  const gs = G.guess, total = Math.ceil((G.game.main.length - 1 - gs.i) / 2) + gs.max / 3, best = P.guess[G.gi], pe = perfEstimate();
  const sfOn = window.Engine && Engine.status.kind === 'stockfish';
  $('#pane').innerHTML = '<div class="score"><div><b>' + gs.score + '</b> <span class="muted">bodů</span></div><div class="bar"><i style="width:' + (total ? gs.max / 3 / total * 100 : 0) + '%"></i></div><span class="muted small">' + (best != null ? 'nejlepší ' + best + ' %' : '') + '</span>' + (gs.timed && !gs.done ? '<b id="gClock" style="font-size:22px">' + TIME_PER_MOVE + ' s</b>' : '') + '</div>' +
    '<p class="note ' + gs.cls + '" style="font-weight:400">' + esc(gs.msg) + '</p>' +
    '<p class="small muted">Body: 3 na první pokus, 2 na druhý' + (sfOn ? ' nebo za tah, který je podle Stockfishe stejně dobrý' : '') + ', 1 po nápovědě. Lektor ti v tomto režimu neprozradí tah, jen poradí, kam se dívat.</p>' +
    '<div class="row"><button class="btn" id="gHint"' + (gs.done ? ' disabled' : '') + '>Nápověda</button><button class="btn" id="gShow"' + (gs.done ? ' disabled' : '') + '>Ukaž tah</button><button class="btn" id="gRe">Začít znovu</button></div>' +
    '<p class="small" style="margin:12px 0 0"><label><input type="checkbox" id="gTimed"' + (P.timed ? ' checked' : '') + '> Na čas: ' + TIME_PER_MOVE + ' s na tah, jako v partii 5+3</label></p>' +
    (pe ? '<p class="small muted" style="margin:8px 0 0">Tvoje tahy ztrácejí oproti mistrům průměrně ' + pe.acpl + ' setin pěšce (' + pe.n + ' tahů). Orientační výkon: <b>' + pe.elo + '</b> Elo (velmi hrubý odhad).</p>' : sfOn ? '' : '<p class="small muted" style="margin:8px 0 0">Odhad výkonu a uznávání rovnocenných tahů potřebuje Stockfish, který se zatím nenačetl.</p>');
  $('#gHint').onclick = () => { const t = guessTarget(); if (!t) return; gs.hint = true; gBoard.shapes([{ type: 'square', sq: t.move.from, color: 'y' }]); gs.msg = 'Táhni figurou na zvýrazněném poli.'; $('#pane .note').textContent = gs.msg; };
  $('#gShow').onclick = () => revealGuess('');
  $('#gRe').onclick = () => startGuess();
  $('#gTimed').onchange = e => { P.timed = e.target.checked; save(); startGuess(); };
}

/* ---------- puzzles view ---------- */
const PZ = { k: 0, node: null, step: 0, mistakes: 0, hint: false, done: false, msg: '' };
const pzBoard = Board($('#pzBoard'), { id: bid++, onMove: m => pzMove(m) });
const tutor2 = Tutor($('#tutor2'), () => {
  const p = K.puzzles[PZ.k], g = GAMES[p.g], n = PZ.node;
  return { pos: n.pos, ply: n.ply, openingEnd: g.meta.opening.end, title: 'Hádanka: ' + p.title, desc: g.tags.White + ' – ' + g.tags.Black + ' ' + g.meta.year + '. Žák řeší hádanku z partie.', moves: pathTo(n).map(moveLabel).join(' '), comment: '', secret: !PZ.done, shapes: [] };
}, () => pzBoard);
function openPuzzle(k) {
  const p = K.puzzles[k], g = GAMES[p.g];
  Object.assign(PZ, { k, node: g.main[p.ply], step: 0, mistakes: 0, hint: false, done: false, msg: (p.ply % 2 ? 'Černý' : 'Bílý') + ' na tahu. ' + (p.n > 1 ? 'Najdi celé pokračování (' + p.n + ' tahy).' : 'Najdi nejlepší tah.') });
  tutor2.reset(); renderPuzzle();
}
function pzTarget() { const p = K.puzzles[PZ.k]; return GAMES[p.g].main[p.ply + PZ.step * 2 + 1]; }
function pzMove(m) {
  if (PZ.done) return;
  const p = K.puzzles[PZ.k], t = pzTarget(), np = C.apply(PZ.node.pos, m);
  const ok = (m.from === t.move.from && m.to === t.move.to) || (C.isMate(t.pos) && C.isMate(np));
  if (!ok) { PZ.mistakes++; pzBoard.shake(); PZ.msg = 'To není ono. ' + (PZ.mistakes > 1 ? 'Zkus nápovědu.' : 'Zkus to znovu.'); renderPuzzle(); return; }
  PZ.node = (m.from === t.move.from && m.to === t.move.to) ? t : { san: C.san(PZ.node.pos, m), move: m, pos: np, parent: PZ.node, ply: t.ply, children: [] };
  PZ.step++;
  if (PZ.step >= p.n) {
    PZ.done = true; PZ.msg = 'Vyřešeno! ' + (t.comment || '');
    const prev = P.puzzles[p.id] || {}; P.puzzles[p.id] = { solved: true, clean: prev.clean || (PZ.mistakes === 0 && !PZ.hint) }; markDaily('pz'); save();
    renderPuzzle(); return;
  }
  PZ.msg = 'Správně. Soupeř odpovídá…'; renderPuzzle();
  setTimeout(() => { PZ.node = GAMES[p.g].main[p.ply + PZ.step * 2]; PZ.msg = 'Pokračuj.'; renderPuzzle(); }, 600);
}
function renderPuzzle() {
  const p = K.puzzles[PZ.k], g = GAMES[p.g], turn = p.ply % 2 ? 'b' : 'w';
  pzBoard.set({ pos: PZ.node.pos, orient: turn, last: PZ.node.move || null, shapes: [], interactive: !PZ.done });
  $('#pzTurn').textContent = (turn === 'w' ? '○ Bílý' : '● Černý') + ' na tahu';
  $('#pzMeta').textContent = g.meta.short + ' ' + g.meta.year;
  $('#pzPane').innerHTML = '<h2>' + esc(p.title) + '</h2><p class="note ' + (PZ.done ? 'fb-ok' : PZ.mistakes ? 'fb-no' : '') + '" style="font-weight:' + (PZ.done ? 700 : 400) + '">' + esc(PZ.msg) + '</p>' +
    '<div class="row"><button class="btn" id="pzHint"' + (PZ.done ? ' disabled' : '') + '>Nápověda</button><button class="btn" id="pzRe">Znovu</button>' +
    '<a class="btn" href="#partie-' + p.g + '">Otevřít partii</a><button class="btn pri" id="pzNext">Další hádanka</button></div>';
  $('#pzHint').onclick = () => { PZ.hint = true; PZ.msg = p.hint; pzBoard.shapes([{ type: 'square', sq: pzTarget().move.from, color: 'y' }]); $('#pzPane .note').textContent = p.hint; };
  $('#pzRe').onclick = () => openPuzzle(PZ.k);
  $('#pzNext').onclick = () => openPuzzle((PZ.k + 1) % K.puzzles.length);
  $('#plist').innerHTML = K.puzzles.map((q, k) => { const s = P.puzzles[q.id]; return '<button data-k="' + k + '" class="' + (k === PZ.k ? 'on' : '') + '">' + esc(q.title) + (s && s.solved ? ' <span class="ok">✓</span>' : '') + '<small>' + esc(GAMES[q.g].meta.short) + ' · ' + GAMES[q.g].meta.year + '</small></button>'; }).join('');
  $('#plist').querySelectorAll('button').forEach(b => b.onclick = () => openPuzzle(+b.dataset.k));
}

/* ---------- home, masters, badges ---------- */
const heroB = Board($('#heroBoard'), { id: bid++ });
const minis = [];
function renderHome() {
  const next = K.games.findIndex((g, i) => !P.studied[i]), ni = next < 0 ? 0 : next, g = GAMES[ni];
  const pz = K.puzzles.find(p => p.g === ni), hn = pz ? g.main[pz.ply] : g.main[g.main.length - 1];
  heroB.set({ pos: hn.pos, orient: pz ? (pz.ply % 2 ? 'b' : 'w') : 'w', last: hn.move, shapes: [] });
  $('#heroCap').textContent = 'Týden ' + g.meta.week + ': ' + g.meta.short + ', ' + g.meta.year + (pz ? ' · najdeš pokračování?' : '');
  $('#contBtn').href = '#partie-' + ni; $('#contBtn').textContent = next < 0 ? 'Zopakovat kurz' : (Object.keys(P.studied).length ? 'Pokračovat: týden ' + g.meta.week : 'Začít týdnem 1');
  const st = Object.values(P.studied).filter(Boolean).length;
  $('#stats').innerHTML = [[st + '/13', 'partií'], [puzzleSolved() + '/' + K.puzzles.length, 'hádanek'], [knownBadges.size + '/' + K.badges.length, 'odznaků']].map(([a, b]) => '<div><b>' + a + '</b><span>' + b + '</span></div>').join('');
  $('#blocks').innerHTML = K.blocks.map((b, bi) => '<section class="blk"><h2><span style="color:' + BLOCK_COL[bi] + '">●</span> ' + esc(b.name) + ' <small>' + b.years + '</small></h2><p>' + esc(b.text) + '</p><div class="games">' +
    K.games.map((m, i) => m.block !== bi ? '' : (unlocked(i) ? '<a class="card gc" href="#partie-' + i + '">' : '<div class="card gc lock" title="Odemkne se po prostudování předchozí partie">') +
      '<div class="mini" data-mini="' + i + '"></div><div><div class="meta">Týden ' + m.week + ' · ' + m.year + '</div><h3>' + esc(m.title) + '</h3><div class="meta">' + esc(m.short) + ' · ' + esc(m.opening.name) + '</div><div class="pr">' +
      (unlocked(i) ? '' : '<span class="tag">Zamčeno</span>') +
      '<span class="tag' + (P.opening[i] ? ' ok' : '') + '">Zahájení</span><span class="tag' + (P.studied[i] ? ' ok' : '') + '">Studium</span><span class="tag' + (P.guess[i] != null ? ' ok' : '') + '">Hádej tah' + (P.guess[i] != null ? ' ' + P.guess[i] + ' %' : '') + '</span></div></div>' + (unlocked(i) ? '</a>' : '</div>')).join('') +
    '</div></section>').join('');
  document.querySelectorAll('[data-mini]').forEach(el => {
    const gm = GAMES[+el.dataset.mini], last = gm.main[gm.main.length - 1];
    Board(el, { id: bid++ }).set({ pos: last.pos, orient: gm.tags.Orientation === 'black' ? 'b' : 'w', last: last.move, shapes: [] });
  });
  $('#unlockAll').checked = !!P.unlockAll;
}
$('#unlockAll').onchange = e => { P.unlockAll = e.target.checked; save(); renderHome(); };
function renderMasters() {
  const y0 = 1845, y1 = 1978, pct = y => ((y - y0) / (y1 - y0) * 100).toFixed(2) + '%';
  let h = '<div class="axis"></div>';
  for (const y of [1850, 1875, 1900, 1925, 1950, 1975]) h += '<span class="yr" style="left:' + pct(y) + ';top:110px">' + y + '</span>';
  K.games.forEach((m, i) => {
    const up = i % 2 === 0;
    h += '<a href="#partie-' + i + '" style="left:' + pct(m.year + (i === 7 ? 1.2 : i === 8 ? -1.2 : 0)) + ';--c:' + BLOCK_COL[m.block] + '" class="' + (P.studied[i] ? 'ok' : '') + '" title="' + esc(m.short + ' ' + m.year) + '">' + (i + 1) + '</a>' +
      '<span style="left:' + pct(m.year) + ';top:' + (up ? 8 + (i % 4) * 9 : 126) + 'px">' + esc(m.short.split(' – ')[0]) + ' ' + m.year + '</span>';
  });
  $('#tl').innerHTML = h;
  $('#legend').innerHTML = K.blocks.map((b, i) => '<span><i style="background:' + BLOCK_COL[i] + '"></i>' + esc(b.name) + '</span>').join('');
  $('#pcards').innerHTML = K.players.map(p => '<div class="card"><h3>' + esc(p.name) + '</h3><div class="muted small">' + esc(p.life + ' · ' + p.from) + '</div><p style="margin:8px 0 0">' + esc(p.text) + '</p></div>').join('');
}
function renderBadges() {
  const e = earned();
  $('#bsum').textContent = 'Získáno ' + e.size + ' z ' + K.badges.length + '. Hádanky bez chyby: ' + puzzleClean() + ', vyřešené: ' + puzzleSolved() + '.';
  $('#bgrid').innerHTML = K.badges.map((b, i) => '<div class="card bdg' + (e.has(b.id) ? '' : ' off') + '">' + badgeSvg(i, e.has(b.id)) + '<div><h3>' + esc(b.name) + '</h3><p>' + esc(b.text) + '</p></div></div>').join('');
}
$('#resetBtn').onclick = () => { $('#resetAsk').hidden = false; };
$('#resetNo').onclick = () => { $('#resetAsk').hidden = true; };
$('#resetYes').onclick = () => {
  Object.assign(P, { studied: {}, opening: {}, guess: {}, puzzles: {}, unlockAll: false, rep: {}, end: {}, notes: {}, traps: {}, daily: {}, profile: null, guessLoss: [], think: 0, vis: {} });
  try { localStorage.setItem('psm-progress', JSON.stringify(P)); } catch (e) {}
  if (dbDoc) dbDoc.set(JSON.parse(JSON.stringify(P))).catch(() => {});
  knownBadges = earned(); $('#resetAsk').hidden = true; renderBadges(); toast('Postup smazán.');
};

/* ---------- shared API for modules ---------- */
window.APPVIEWS = window.APPVIEWS || {};
function miniBoard(pos, orient, last, size) {
  orient = orient || 'w'; let h = '';
  const xy = s => { const f = s % 8, r = s >> 3; return orient === 'w' ? [f, 7 - r] : [7 - f, r]; };
  if (last) [last.from, last.to].forEach(s => { const [x, y] = xy(s); h += '<i style="left:' + x * 12.5 + '%;top:' + y * 12.5 + '%"></i>'; });
  pos.b.forEach((k, s) => { if (!k) return; const [x, y] = xy(s); h += '<piece class="' + NAMES[k[1]] + ' ' + (k[0] === 'w' ? 'white' : 'black') + (pieceImg ? '' : ' fb') + '" style="left:' + x * 12.5 + '%;top:' + y * 12.5 + '%">' + (pieceImg ? '' : GLYPH[k[1]] + '︎') + '</piece>'; });
  return '<div class="mb cg-wrap' + (orient === 'b' ? ' fl' : '') + '"' + (size ? ' style="width:' + size + 'px"' : '') + '>' + h + '</div>';
}
window.APP = { C, K, miniBoard, GAMES, Board, Tutor, P, save, toast, esc, fig, moveLabel, pathTo, markDaily, todayKey, streak, speakText, stopSpeech, earned, newBoardId: () => bid++, openGame: (i, mode) => { G.pending = mode || null; if (location.hash === '#partie-' + i) render(); else location.hash = '#partie-' + i; }, sleep };

/* ---------- routing ---------- */
function render() {
  const h = (location.hash || '#dnes').slice(1);
  const mods = window.APPVIEWS;
  const v = /^partie-\d+$/.test(h) ? 'game' : (['domu', 'hadanky', 'mistri', 'odznaky'].includes(h) || mods[h]) ? h : (mods.dnes ? 'dnes' : 'domu');
  if (v !== 'game') { AUDIO.on = false; }
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  const navv = v === 'game' || v === 'mistri' ? 'domu' : v;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === navv));
  if (v === 'domu') renderHome();
  if (v === 'game') { const i = Math.min(12, +h.split('-')[1]); if (G.gi !== i) openGame(i); else if (G.pending) { const pm = G.pending; G.pending = null; setMode(pm); } else showNode(); }
  if (v === 'hadanky') { if (!PZ.node) openPuzzle(Math.max(0, K.puzzles.findIndex(p => !(P.puzzles[p.id] || {}).solved))); else renderPuzzle(); }
  if (v === 'mistri') renderMasters();
  if (v === 'odznaky') renderBadges();
  if (mods[v]) mods[v].render(h);
}
window.APP.render = render;
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
document.addEventListener('DOMContentLoaded', () => { knownBadges = earned(); render(); });
}
{ const b = document.getElementById('sndBtn'); if (b) { const upd = () => { const on = window.APP.P.sound !== false; b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); }; upd(); b.onclick = () => { const P = window.APP.P; P.sound = P.sound === false; window.APP.save(); upd(); if (P.sound !== false) window.SND.play('move'); }; } }
