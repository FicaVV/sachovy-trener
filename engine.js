/* Minimal chess engine: legal moves, SAN parsing/generation, PGN tree parser. No dependencies. */
(function (root) {
  const F = 'abcdefgh';
  const sqName = s => F[s % 8] + (Math.floor(s / 8) + 1);
  const sqIdx = n => F.indexOf(n[0]) + 8 * (parseInt(n[1], 10) - 1);
  const KN = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  const KG = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const RD = [[1,0],[-1,0],[0,1],[0,-1]], BD = [[1,1],[1,-1],[-1,1],[-1,-1]];

  function start() {
    const b = new Array(64).fill(null), back = 'RNBQKBNR';
    for (let i = 0; i < 8; i++) {
      b[i] = 'w' + back[i]; b[8 + i] = 'wP'; b[48 + i] = 'bP'; b[56 + i] = 'b' + back[i];
    }
    return { b, turn: 'w', castle: 'KQkq', ep: -1 };
  }
  const clone = p => ({ b: p.b.slice(), turn: p.turn, castle: p.castle, ep: p.ep });
  const opp = c => (c === 'w' ? 'b' : 'w');

  function attacked(p, s, by) {
    const f = s % 8, r = s >> 3, b = p.b;
    const at = (ff, rr) => (ff >= 0 && ff < 8 && rr >= 0 && rr < 8 ? b[rr * 8 + ff] : undefined);
    for (const [df, dr] of KN) if (at(f + df, r + dr) === by + 'N') return true;
    for (const [df, dr] of KG) if (at(f + df, r + dr) === by + 'K') return true;
    const pr = by === 'w' ? r - 1 : r + 1;
    if (at(f - 1, pr) === by + 'P' || at(f + 1, pr) === by + 'P') return true;
    for (const [dirs, kinds] of [[RD, 'RQ'], [BD, 'BQ']]) {
      for (const [df, dr] of dirs) {
        let ff = f + df, rr = r + dr;
        while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
          const q = b[rr * 8 + ff];
          if (q) { if (q[0] === by && kinds.includes(q[1])) return true; break; }
          ff += df; rr += dr;
        }
      }
    }
    return false;
  }
  const inCheck = (p, c) => attacked(p, p.b.indexOf(c + 'K'), opp(c));
  /* list of squares holding pieces of color `by` that attack square s */
  function attackers(p, s, by) {
    const out = [];
    for (let i = 0; i < 64; i++) {
      const q = p.b[i];
      if (!q || q[0] !== by || i === s) continue;
      const t = { b: new Array(64).fill(null) };
      // test this piece alone, but with the real board for sliding blockers
      const f = i % 8, r = i >> 3, sf = s % 8, sr = s >> 3, df = sf - f, dr = sr - r, k = q[1];
      let hit = false;
      if (k === 'N') hit = (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1);
      else if (k === 'K') hit = Math.max(Math.abs(df), Math.abs(dr)) === 1;
      else if (k === 'P') hit = Math.abs(df) === 1 && dr === (by === 'w' ? 1 : -1);
      else {
        const straight = df === 0 || dr === 0, diag = Math.abs(df) === Math.abs(dr);
        if ((straight && (k === 'R' || k === 'Q')) || (diag && (k === 'B' || k === 'Q'))) {
          const sx = Math.sign(df), sy = Math.sign(dr); let ff = f + sx, rr = r + sy; hit = true;
          while (ff !== sf || rr !== sr) { if (p.b[rr * 8 + ff]) { hit = false; break; } ff += sx; rr += sy; }
        }
      }
      if (hit) out.push(i);
      void t;
    }
    return out;
  }

  function pseudo(p) {
    const c = p.turn, o = opp(c), b = p.b, out = [];
    for (let s = 0; s < 64; s++) {
      const q = b[s];
      if (!q || q[0] !== c) continue;
      const f = s % 8, r = s >> 3, k = q[1];
      if (k === 'P') {
        const d = c === 'w' ? 1 : -1, st = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0;
        const add = t => { if ((t >> 3) === last) for (const pr of 'QRBN') out.push({ from: s, to: t, promo: pr }); else out.push({ from: s, to: t }); };
        const t = s + 8 * d;
        if (!b[t]) { add(t); if (r === st && !b[s + 16 * d]) out.push({ from: s, to: s + 16 * d }); }
        for (const df of [-1, 1]) {
          const ff = f + df; if (ff < 0 || ff > 7) continue;
          const t2 = (r + d) * 8 + ff;
          if ((b[t2] && b[t2][0] === o) || t2 === p.ep) add(t2);
        }
      } else if (k === 'N' || k === 'K') {
        for (const [df, dr] of k === 'N' ? KN : KG) {
          const ff = f + df, rr = r + dr;
          if (ff < 0 || ff > 7 || rr < 0 || rr > 7) continue;
          const t = rr * 8 + ff;
          if (!b[t] || b[t][0] === o) out.push({ from: s, to: t });
        }
      } else {
        const dirs = (k === 'R' ? RD : k === 'B' ? BD : RD.concat(BD));
        for (const [df, dr] of dirs) {
          let ff = f + df, rr = r + dr;
          while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
            const t = rr * 8 + ff;
            if (b[t]) { if (b[t][0] === o) out.push({ from: s, to: t }); break; }
            out.push({ from: s, to: t }); ff += df; rr += dr;
          }
        }
      }
    }
    // castling
    const r0 = c === 'w' ? 0 : 56;
    if (b[r0 + 4] === c + 'K' && !inCheck(p, c)) {
      const K = c === 'w' ? 'K' : 'k', Q = c === 'w' ? 'Q' : 'q';
      if (p.castle.includes(K) && !b[r0 + 5] && !b[r0 + 6] && b[r0 + 7] === c + 'R' &&
          !attacked(p, r0 + 5, o) && !attacked(p, r0 + 6, o)) out.push({ from: r0 + 4, to: r0 + 6, castle: 'K' });
      if (p.castle.includes(Q) && !b[r0 + 3] && !b[r0 + 2] && !b[r0 + 1] && b[r0] === c + 'R' &&
          !attacked(p, r0 + 3, o) && !attacked(p, r0 + 2, o)) out.push({ from: r0 + 4, to: r0 + 2, castle: 'Q' });
    }
    return out;
  }

  function apply(p, m) {
    const n = clone(p), q = n.b[m.from], c = q[0];
    if (q[1] === 'P' && m.to === p.ep) n.b[m.to + (c === 'w' ? -8 : 8)] = null;
    n.b[m.to] = m.promo ? c + m.promo : q; n.b[m.from] = null;
    if (m.castle) {
      const r0 = c === 'w' ? 0 : 56;
      if (m.castle === 'K') { n.b[r0 + 5] = n.b[r0 + 7]; n.b[r0 + 7] = null; }
      else { n.b[r0 + 3] = n.b[r0]; n.b[r0] = null; }
    }
    n.ep = q[1] === 'P' && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1;
    let cs = n.castle;
    if (q[1] === 'K') cs = cs.replace(c === 'w' ? /[KQ]/g : /[kq]/g, '');
    for (const [sq, ch] of [[0, 'Q'], [7, 'K'], [56, 'q'], [63, 'k']]) if (m.from === sq || m.to === sq) cs = cs.replace(ch, '');
    n.castle = cs; n.turn = opp(p.turn);
    return n;
  }

  const legal = p => pseudo(p).filter(m => !inCheck(apply(p, m), p.turn));

  function san(p, m) {
    const q = p.b[m.from], k = q[1];
    let s;
    if (m.castle) s = m.castle === 'K' ? 'O-O' : 'O-O-O';
    else {
      const cap = !!p.b[m.to] || (k === 'P' && m.to === p.ep);
      if (k === 'P') s = (cap ? F[m.from % 8] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo : '');
      else {
        const others = legal(p).filter(x => x.to === m.to && x.from !== m.from && p.b[x.from] === q);
        let dis = '';
        if (others.length) {
          const sameF = others.some(x => x.from % 8 === m.from % 8), sameR = others.some(x => (x.from >> 3) === (m.from >> 3));
          dis = !sameF ? F[m.from % 8] : !sameR ? String((m.from >> 3) + 1) : sqName(m.from);
        }
        s = k + dis + (cap ? 'x' : '') + sqName(m.to);
      }
    }
    const n = apply(p, m);
    if (inCheck(n, n.turn)) s += legal(n).length ? '+' : '#';
    return s;
  }

  function parseSan(p, text) {
    const clean = text.replace(/[+#!?]+$/g, '').replace(/[+#]/g, '');
    for (const m of legal(p)) if (san(p, m).replace(/[+#]/g, '') === clean) return m;
    return null;
  }

  const isMate = p => inCheck(p, p.turn) && legal(p).length === 0;

  /* PGN parser -> array of games: {tags, root} ; node = {san, move, pos, nags, comment, shapes, children[], parent, ply} */
  function parseShapes(c) {
    const shapes = [];
    c = c.replace(/\[%(cal|csl)\s+([^\]]*)\]/g, (_, kind, list) => {
      for (const it of list.split(',')) {
        const t = it.trim(); if (!t) continue;
        const col = { G: 'g', R: 'r', Y: 'y', B: 'b' }[t[0]] || 'g';
        if (kind === 'cal') shapes.push({ type: 'arrow', color: col, from: sqIdx(t.slice(1, 3)), to: sqIdx(t.slice(3, 5)) });
        else shapes.push({ type: 'square', color: col, sq: sqIdx(t.slice(1, 3)) });
      }
      return '';
    });
    return { text: c.replace(/\s+/g, ' ').trim(), shapes };
  }
  const GLYPH = { '!': 1, '?': 2, '!!': 3, '??': 4, '!?': 5, '?!': 6 };

  function parsePGN(text) {
    const games = [];
    const chunks = text.replace(/\r/g, '').split(/\n(?=\[Event )/);
    for (const ch of chunks) {
      if (!ch.trim()) continue;
      const tags = {};
      const body = ch.replace(/^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/gm, (_, k, v) => { tags[k] = v; return ''; });
      const root = { pos: start(), children: [], parent: null, ply: 0, comment: '', shapes: [] };
      let cur = root; const stack = [];
      const re = /\{([^}]*)\}|(\()|(\))|(\$\d+)|(\d+\.+)|(1-0|0-1|1\/2-1\/2|\*)|([^\s{}()]+)/g;
      let mt;
      while ((mt = re.exec(body))) {
        if (mt[1] !== undefined) {
          const { text: t, shapes } = parseShapes(mt[1]);
          cur.comment = (cur.comment ? cur.comment + ' ' : '') + t;
          cur.shapes = (cur.shapes || []).concat(shapes);
        } else if (mt[2]) { stack.push(cur); cur = cur.parent; }
        else if (mt[3]) { cur = stack.pop(); }
        else if (mt[4]) { const v = +mt[4].slice(1); if (v >= 1 && v <= 6) cur.nag = v; }
        else if (mt[5] || mt[6]) { /* skip */ }
        else if (mt[7]) {
          let tok = mt[7].replace(/^\d+\.+/, '');
          if (!tok) continue;
          const g = tok.match(/(!!|\?\?|!\?|\?!|!|\?)$/);
          if (g) tok = tok.slice(0, -g[0].length);
          const m = parseSan(cur.pos, tok);
          if (!m) throw new Error((tags.White || '') + ': illegal move ' + tok + ' at ply ' + (cur.ply + 1));
          const sn = san(cur.pos, m);
          if (sn !== tok) throw new Error((tags.White || '') + ': SAN mismatch ' + tok + ' vs ' + sn);
          const node = { san: sn, move: m, pos: apply(cur.pos, m), children: [], parent: cur, ply: cur.ply + 1, comment: '', shapes: [], nag: g ? GLYPH[g[0]] : 0 };
          cur.children.push(node); cur = node;
        }
      }
      games.push({ tags, root });
    }
    return games;
  }

  function fen(p) {
    let s = '';
    for (let r = 7; r >= 0; r--) {
      let e = 0;
      for (let f = 0; f < 8; f++) {
        const q = p.b[r * 8 + f];
        if (!q) { e++; continue; }
        if (e) { s += e; e = 0; }
        s += q[0] === 'w' ? q[1] : q[1].toLowerCase();
      }
      if (e) s += e;
      if (r) s += '/';
    }
    return s + ' ' + p.turn + ' ' + (p.castle || '-') + ' ' + (p.ep >= 0 ? sqName(p.ep) : '-');
  }

  function fromFen(s) {
    const [bd, turn, cs, ep] = s.trim().split(/\s+/);
    const b = new Array(64).fill(null); let r = 7, f = 0;
    for (const ch of bd) {
      if (ch === '/') { r--; f = 0; continue; }
      if (/\d/.test(ch)) { f += +ch; continue; }
      b[r * 8 + f] = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase(); f++;
    }
    return { b, turn: turn || 'w', castle: cs && cs !== '-' ? cs : '', ep: ep && ep !== '-' ? sqIdx(ep) : -1 };
  }
  /* fast SAN -> move without generating SAN strings (for bulk import) */
  function parseSanFast(p, tok) {
    tok = tok.replace(/[+#!?]+$/g, '');
    if (tok === 'O-O' || tok === '0-0' || tok === 'O-O-O' || tok === '0-0-0') {
      const side = tok.length > 3 ? 'Q' : 'K';
      return legal(p).find(m => m.castle === side) || null;
    }
    const mm = tok.match(/^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQ]))?$/);
    if (!mm) return null;
    const piece = mm[1] || 'P', to = sqIdx(mm[4]), promo = mm[5] || undefined;
    let found = null, n = 0;
    for (const m of pseudo(p)) {
      if (m.to !== to || m.castle || p.b[m.from][1] !== piece || (m.promo || undefined) !== promo) continue;
      if (mm[2] && F[m.from % 8] !== mm[2]) continue;
      if (mm[3] && String((m.from >> 3) + 1) !== mm[3]) continue;
      if (inCheck(apply(p, m), p.turn)) continue;
      found = m; n++;
    }
    return n === 1 ? found : null;
  }
  const toUci = m => sqName(m.from) + sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '');
  const fromUci = (p, u) => legal(p).find(m => toUci(m) === u) || null;

  const api = { start, apply, legal, san, parseSan, parseSanFast, inCheck, isMate, parsePGN, sqName, sqIdx, attackers, fen, fromFen, toUci, fromUci };
  if (typeof module !== 'undefined') module.exports = api; else root.Chess = api;
})(this);
