/* Engine service: Stockfish (asm.js build from jsdelivr, in a blob worker) with a small built-in alpha-beta fallback. */
(function () {
  const C = window.Chess;
  const SRC = ['https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js'];
  let worker = null, ok = null, listeners = [], chain = Promise.resolve();
  const status = { kind: 'loading' };

  function boot() {
    if (ok) return ok;
    ok = new Promise(res => {
      let done = false; const finish = v => { if (!done) { done = true; status.kind = v ? 'stockfish' : 'fallback'; res(v); window.dispatchEvent(new Event('engine-status')); } };
      try {
        const blob = new Blob(["importScripts('" + SRC[0] + "');"], { type: 'application/javascript' });
        worker = new Worker(URL.createObjectURL(blob));
        worker.onmessage = e => { const line = typeof e.data === 'string' ? e.data : ''; if (line === 'uciok') finish(true); listeners.slice().forEach(f => f(line)); };
        worker.onerror = () => finish(false);
        worker.postMessage('uci');
        setTimeout(() => finish(false), 12000);
      } catch (e) { finish(false); }
    });
    return ok;
  }
  const fen6 = p => C.fen(p) + ' 0 1';

  /* analyse(pos,{depth,multipv}) -> {lines:[{score (cp, side to move), mate, pv:[uci]}], engine} ; scores from side-to-move view */
  function analyse(pos, opt = {}) {
    const job = chain.then(async () => {
      const sf = await boot();
      if (C.legal(pos).length === 0) return { lines: [], engine: sf ? 'stockfish' : 'fallback', terminal: C.inCheck(pos, pos.turn) ? 'mate' : 'stalemate' };
      if (!sf) return fallbackAnalyse(pos, opt);
      const depth = opt.depth || 12, multipv = opt.multipv || 1;
      return new Promise(res => {
        const lines = [];
        const on = line => {
          if (line.startsWith('info') && line.includes(' pv ')) {
            const mpv = +(line.match(/ multipv (\d+)/) || [0, 1])[1], cp = line.match(/ score cp (-?\d+)/), mt = line.match(/ score mate (-?\d+)/);
            const pv = line.split(' pv ')[1].trim().split(/\s+/);
            lines[mpv - 1] = { score: cp ? +cp[1] : (mt ? (+mt[1] > 0 ? 100000 - +mt[1] : -100000 - +mt[1]) : 0), mate: mt ? +mt[1] : null, pv };
          } else if (line.startsWith('bestmove')) {
            listeners = listeners.filter(f => f !== on); res({ lines: lines.filter(Boolean), engine: 'stockfish' });
          }
        };
        listeners.push(on);
        worker.postMessage('setoption name MultiPV value ' + multipv);
        worker.postMessage('position fen ' + fen6(pos));
        worker.postMessage('go depth ' + depth);
      });
    });
    chain = job.catch(() => {});
    return job;
  }
  async function bestMove(pos, opt = {}) {
    const r = await analyse(pos, opt);
    if (!r.lines.length) return null;
    return C.fromUci(pos, r.lines[0].pv[0]);
  }
  /* evaluation of a position from WHITE's view, in centipawns (mate = +-100000) */
  async function evalWhite(pos, depth) {
    const r = await analyse(pos, { depth: depth || 12 });
    if (r.terminal === 'mate') return pos.turn === 'w' ? -100000 : 100000;
    if (r.terminal === 'stalemate') return 0;
    const s = r.lines[0].score; return pos.turn === 'w' ? s : -s;
  }

  /* ---------- fallback: small alpha-beta ---------- */
  const V = { P: 100, N: 310, B: 325, R: 500, Q: 900, K: 0 };
  function evaluate(p) {
    let s = 0, nonPawn = 0;
    p.b.forEach(q => { if (q && q[1] !== 'P' && q[1] !== 'K') nonPawn += V[q[1]]; });
    const endg = nonPawn <= 1300;
    p.b.forEach((q, i) => {
      if (!q) return; const w = q[0] === 'w' ? 1 : -1, f = i % 8, r = i >> 3;
      let v = V[q[1]];
      if (q[1] === 'P') v += (q[0] === 'w' ? r - 1 : 6 - r) * (endg ? 18 : 6);
      if (q[1] === 'N' || q[1] === 'B') v += 10 - 3 * (Math.abs(3.5 - f) + Math.abs(3.5 - r));
      if (q[1] === 'K' && endg) v += 20 - 6 * (Math.abs(3.5 - f) + Math.abs(3.5 - r));
      s += w * v;
    });
    // drive the lone king to the edge, own king closer
    const wk = p.b.indexOf('wK'), bk = p.b.indexOf('bK');
    const dist = Math.max(Math.abs(wk % 8 - bk % 8), Math.abs((wk >> 3) - (bk >> 3)));
    const edge = k => Math.abs(3.5 - k % 8) + Math.abs(3.5 - (k >> 3));
    if (Math.abs(s) > 400 && endg) { const lead = s > 0 ? 1 : -1, lone = lead > 0 ? bk : wk; s += lead * (12 * edge(lone) + 6 * (7 - dist)); }
    return p.turn === 'w' ? s : -s;
  }
  function search(p, d, a, b, ply) {
    const ms = C.legal(p);
    if (!ms.length) return C.inCheck(p, p.turn) ? -100000 + ply : 0;
    if (d <= 0) return evaluate(p);
    ms.sort((x, y) => (p.b[y.to] ? V[p.b[y.to][1]] : 0) - (p.b[x.to] ? V[p.b[x.to][1]] : 0));
    for (const m of ms) {
      const v = -search(C.apply(p, m), d - 1, -b, -a, ply + 1);
      if (v >= b) return v; if (v > a) a = v;
    }
    return a;
  }
  function fallbackAnalyse(pos, opt) {
    const d = Math.min(opt.fallbackDepth || 3, 4), ms = C.legal(pos);
    let best = null, bv = -Infinity;
    for (const m of ms) { const v = -search(C.apply(pos, m), d - 1, -Infinity, -bv, 1); if (v > bv) { bv = v; best = m; } }
    return { lines: best ? [{ score: bv, mate: null, pv: [C.toUci(best)] }] : [], engine: 'fallback' };
  }

  window.Engine = { boot, analyse, bestMove, evalWhite, status, evaluate };
})();
