/* Profile: import Lichess PGN export, skill radar, opening leaks, puzzles from own mistakes. */
window.ANALYZE = (function () {
  const C = window.Chess;
  const wc = cp => 2 / (1 + Math.exp(-0.00368208 * cp)) - 1;
  const VAL = { N: 3, B: 3, R: 5, Q: 9 };
  function splitGames(text) { return text.replace(/\r/g, '').split(/\n\s*\n(?=\[Event )/).filter(s => s.includes('[Event')); }
  function parseOne(chunk) {
    const tags = {};
    const body = chunk.replace(/^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/gm, (_, k, v) => { tags[k] = v; return ''; });
    const toks = []; const re = /\{([^}]*)\}|(\d+\.+)|(1-0|0-1|1\/2-1\/2|\*)|(\$\d+)|([^\s{}()]+)|(\(|\))/g; let m, depth = 0;
    while ((m = re.exec(body))) {
      if (m[6]) { depth += m[6] === '(' ? 1 : -1; continue; }
      if (depth) continue;
      if (m[1] !== undefined) {
        if (!toks.length) continue;
        const ev = m[1].match(/\[%eval\s+(#?-?[\d.]+)/), ck = m[1].match(/\[%clk\s+([\d:]+)/);
        const t = toks[toks.length - 1];
        if (ev) t.eval = ev[1][0] === '#' ? (+ev[1].slice(1) > 0 ? 1000 : -1000) : Math.max(-1000, Math.min(1000, Math.round(parseFloat(ev[1]) * 100)));
        if (ck) { const p = ck[1].split(':').map(Number); t.clk = p.reduce((a, b) => a * 60 + b, 0); }
      } else if (m[5]) {
        const s = m[5].replace(/^\d+\.+/, ''); if (s) toks.push({ san: s });
      }
    }
    return { tags, moves: toks };
  }
  function analyse(text, user, onProgress) {
    const u = user.toLowerCase(), chunks = splitGames(text), out = { games: 0, skipped: 0, analysed: 0, rows: [] };
    return new Promise(resolve => {
      let i = 0;
      const step = () => {
        const t0 = performance.now();
        while (i < chunks.length && performance.now() - t0 < 30) { one(chunks[i++]); }
        onProgress && onProgress(i, chunks.length);
        if (i < chunks.length) setTimeout(step, 0); else resolve(summarise(out));
      };
      step();
    });
    function one(ch) {
      const g = parseOne(ch), t = g.tags;
      const tc = (t.TimeControl || '-').split('+'), base = +tc[0];
      const variant = (t.Variant || 'Standard');
      const meW = (t.White || '').toLowerCase() === u, meB = (t.Black || '').toLowerCase() === u;
      if ((!meW && !meB) || variant !== 'Standard' || !(base >= 300) || !/rated/i.test(t.Event || '') || !g.moves.length) { out.skipped++; return; }
      const me = meW ? 'w' : 'b', s = me === 'w' ? 1 : -1;
      const res = t.Result === '1-0' ? 1 : t.Result === '0-1' ? 0 : 0.5, score = me === 'w' ? res : 1 - res;
      const myElo = +(me === 'w' ? t.WhiteElo : t.BlackElo) || 0, opElo = +(me === 'w' ? t.BlackElo : t.WhiteElo) || 0;
      const expected = myElo && opElo ? 1 / (1 + Math.pow(10, (opElo - myElo) / 400)) : 0.5;
      const row = { me, score, expected, opening: (t.Opening || '?').split(':')[0].trim(), openingFull: t.Opening || '?', eco: t.ECO || '', date: (t.UTCDate || t.Date || '').replace(/\./g, '-'),
        url: /^https:\/\/lichess\.org\/\w+$/.test(t.Site || '') ? t.Site : '', timeLoss: /time forfeit/i.test(t.Termination || '') && score === 0, plies: g.moves.length, first: g.moves.slice(0, 8).map(x => x.san.replace(/[+#!?]/g, '')).join(' '), sans: g.moves.slice(0, 40).map(x => x.san.replace(/[+#!?]/g, '')) };
      out.games++;
      const evs = g.moves.filter(x => x.eval != null).length;
      if (evs >= g.moves.length * 0.7 && g.moves.length >= 10) {
        out.analysed++;
        row.ph = { o: [0, 0], m: [0, 0], e: [0, 0] }; row.bl = 0; row.myMoves = 0; row.cands = []; row.maxE = -1e9; row.minE = 1e9; row.lowTimeBl = 0;
        let pos = C.start(), prev = 20;
        for (let k = 0; k < g.moves.length; k++) {
          const mv = g.moves[k], mover = pos.turn;
          const npm = pos.b.reduce((a, q) => a + (q && VAL[q[1]] ? VAL[q[1]] : 0), 0);
          const m = C.parseSanFast(pos, mv.san);
          if (!m) break;
          const ev = mv.eval != null ? mv.eval : prev;
          if (mover === me) {
            const b = s * prev, a = s * ev, drop = wc(b) - wc(a), loss = Math.max(0, Math.min(1000, b - a));
            const phase = npm <= 26 ? 'e' : k < 24 ? 'o' : 'm';
            row.ph[phase][0] += loss; row.ph[phase][1]++; row.myMoves++;
            if (drop >= 0.3) {
              row.bl++;
              if (mv.clk != null && mv.clk < 30) row.lowTimeBl++;
              if (score === 0 && !row.turn && b >= -60 && drop >= 0.35) row.turn = { fen: C.fen(pos), played: mv.san.replace(/[!?]+$/, ''), before: b, after: a, ply: k + 1 };
              if (Math.abs(b) <= 300 && row.cands.length < 3) row.cands.push({ fen: C.fen(pos), played: mv.san.replace(/[!?]+$/, ''), before: b, after: a, ply: k + 1, phase });
            }
          }
          row.maxE = Math.max(row.maxE, s * ev); row.minE = Math.min(row.minE, s * ev);
          prev = ev; pos = C.apply(pos, m);
          if (!row.conv && mover !== me && k >= 15 && s * ev >= 250 && s * ev < 2000 && C.legal(pos).length) row.conv = { fen: C.fen(pos), e: s * ev, ply: k + 1 };
        }
      }
      out.rows.push(row);
    }
  }
  function summarise(o) {
    const rows = o.rows, A = rows.filter(r => r.ph);
    const sum = (arr, f) => arr.reduce((a, r) => a + f(r), 0);
    const acpl = ph => { const t = sum(A, r => r.ph[ph][0]), n = sum(A, r => r.ph[ph][1]); return n >= 30 ? t / n : null; };
    const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
    const fromAcpl = v => v == null ? null : clamp(100 - (v - 10) * 1.25);
    const moves = sum(A, r => r.myMoves), bl = sum(A, r => r.bl);
    const conv = A.filter(r => r.maxE >= 300), def = A.filter(r => r.minE <= -300);
    const tl = rows.filter(r => r.timeLoss).length;
    const perf = rows.length ? sum(rows, r => r.score - r.expected) / rows.length : 0;
    const ac = { o: acpl('o'), m: acpl('m'), e: acpl('e') };
    const scores = {
      opening: fromAcpl(ac.o), middle: fromAcpl(ac.m), endgame: fromAcpl(ac.e),
      tactics: moves >= 200 ? clamp(100 - bl / moves * 100 * 20) : null,
      convert: conv.length >= 8 ? clamp(conv.filter(r => r.score === 1).length / conv.length * 100) : null,
      defend: def.length >= 8 ? clamp(def.filter(r => r.score > 0).length / def.length * 200) : null,
      time: rows.length >= 20 ? clamp(100 - tl / rows.length * 100 * 5) : null,
      results: rows.length >= 20 ? clamp(50 + perf * 250) : null
    };
    const op = c => {
      const m = {};
      rows.filter(r => r.me === c).forEach(r => { const x = m[r.opening] = m[r.opening] || { name: r.opening, n: 0, s: 0, e: 0, first: {} }; x.n++; x.s += r.score; x.e += r.expected; x.first[r.first] = (x.first[r.first] || 0) + 1; });
      return Object.values(m).sort((a, b) => b.n - a.n).slice(0, 14).map(x => ({ name: x.name, n: x.n, score: Math.round(x.s / x.n * 100), diff: Math.round((x.s - x.e) / x.n * 100), line: Object.entries(x.first).sort((a, b) => b[1] - a[1])[0][0] }));
    };
    const cands = [];
    A.forEach(r => r.cands.forEach(c => cands.push(Object.assign({ url: r.url, date: r.date, opening: r.openingFull, me: r.me }, c))));
    cands.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return {
      games: o.games, analysed: o.analysed, skipped: o.skipped, scores, acpl: ac,
      details: { moves, blunders: bl, convN: conv.length, defN: def.length, timeLosses: tl, perf: Math.round(perf * 1000) / 10, lowTimeBl: sum(A, r => r.lowTimeBl) },
      white: { n: rows.filter(r => r.me === 'w').length, score: Math.round(sum(rows.filter(r => r.me === 'w'), r => r.score) / Math.max(1, rows.filter(r => r.me === 'w').length) * 100) },
      black: { n: rows.filter(r => r.me === 'b').length, score: Math.round(sum(rows.filter(r => r.me === 'b'), r => r.score) / Math.max(1, rows.filter(r => r.me === 'b').length) * 100) },
      openings: { w: op('w'), b: op('b') },
      puzzles: cands.slice(0, 60),
      conv: rows.filter(r => r.conv).sort((a, b) => (a.score === 1) - (b.score === 1)).slice(0, 15).map(r => Object.assign({ url: r.url, date: r.date, opening: r.openingFull, me: r.me, result: r.score }, r.conv)),
      turns: rows.filter(r => r.turn).slice(0, 15).map(r => Object.assign({ url: r.url, date: r.date, opening: r.openingFull, me: r.me }, r.turn)),
      rep: repReport(rows),
      range: rows.length ? [rows[rows.length - 1].date, rows[0].date] : []
    };
  }
  /* compare the games with the repertoire: where did I leave it, where did the opponent surprise me */
  function repReport(rows) {
    const R = window.REPERTOIRE; if (!R) return null;
    const norm = t => t.replace(/[+#!?]/g, '');
    const next = { w: {}, b: {} }, opOf = { w: {}, b: {} };
    for (const o of R.openings) for (const c of o.chapters) {
      const toks = (c.pgn || c.moves || '').replace(/\{[^}]*\}/g, ' ').split(/\s+/).filter(t => t && !/^\d+\.+$/.test(t)).map(t => norm(t.replace(/^\d+\.+/, '')));
      for (let k = 0; k < toks.length; k++) { const key = toks.slice(0, k).join(' '); (next[o.side][key] = next[o.side][key] || new Set()).add(toks[k]); if (k >= 1) opOf[o.side][toks.slice(0, k + 1).join(' ')] = o.name; }
    }
    const ops = {}, mine = {}, opp = {};
    for (const r of rows) {
      if (!r.sans) continue;
      const me = r.me, sans = r.sans; let k = 0, op = null;
      while (k < sans.length) {
        const key = sans.slice(0, k).join(' '), nx = next[me][key]; if (!nx) break;
        if (nx.has(sans[k])) { op = opOf[me][sans.slice(0, k + 1).join(' ')] || op; k++; continue; }
        const line = sans.slice(0, k).map((x, i) => (i % 2 ? '' : (i / 2 + 1) + '.') + x).join(' ');
        const mover = k % 2 ? 'b' : 'w', id = key + '|' + sans[k];
        if (mover === me) { const x = mine[id] = mine[id] || { line, played: sans[k], expected: [...nx], n: 0, s: 0, url: r.url, op, me }; x.n++; x.s += r.score; }
        else { const x = opp[id] = opp[id] || { line, played: sans[k], n: 0, s: 0, url: r.url, op, me }; x.n++; x.s += r.score; }
        break;
      }
      if (op) { const x = ops[op] = ops[op] || { name: op, me, n: 0, s: 0, depth: 0 }; x.n++; x.s += r.score; x.depth += k; }
    }
    const fin = o => Object.values(o).sort((a, b) => b.n - a.n).slice(0, 12).map(x => Object.assign(x, { score: Math.round(x.s / x.n * 100) }));
    return { ops: fin(ops).map(x => Object.assign(x, { depth: Math.round(x.depth / x.n / 2) })), mine: fin(mine), opp: fin(opp) };
  }
  return { analyse, parseOne, wc };
})();
{
const A = window.APP, C = A.C, esc = A.esc;
const AX = [['opening', 'Zahájení'], ['middle', 'Střední hra'], ['endgame', 'Koncovka'], ['tactics', 'Taktická pozornost'], ['convert', 'Proměna výhody'], ['defend', 'Obrana'], ['time', 'Práce s časem'], ['results', 'Výkon vs. očekávání']];
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-profil';
sec.innerHTML = '<div class="card pane"><h2>Můj profil</h2><p class="muted" id="prSum" style="margin:0"></p></div>' +
  '<div class="prg"><div class="card pane"><h3>Graf schopností</h3><svg id="radar" role="img" aria-label="Paprskový graf schopností"></svg><p class="muted small" id="radarNote"></p></div>' +
  '<div class="card pane"><h3>Nahrát partie z Lichessu</h3><p class="small">Export: přihlášený na Lichessu otevři <b>lichess.org/@/' + '<span id="uName"></span>/download</b>, zaškrtni hodnocené partie Blitz, Rapid a Klasické, názvy zahájení a počítačovou analýzu. Stažený soubor nahraj sem. Pro aktualizaci vždy nahraj celý nový export.</p>' +
  '<p><label class="small">Uživatelské jméno <input id="prUser" type="text" style="min-height:40px;font-size:16px;padding:4px 8px;border:1px solid var(--line);border-radius:4px;background:var(--panel2);color:var(--ink)"></label></p>' +
  '<p><button class="btn pri" id="prSync">Stáhnout partie z Lichessu</button> <span class="small muted" id="prSyncInfo"></span></p><p class="small muted" style="margin:0 0 8px">Stáhne posledních 300 hodnocených partií (rapid, klasické a blitz od 5 minut). Aplikace je pak sama obnovuje jednou denně. Nebo ručně:</p>' +
  '<label class="btn" style="cursor:pointer">Vybrat soubor .pgn<input type="file" id="prFile" accept=".pgn,.txt" hidden></label> <span class="small muted" id="prProg"></span>' +
  '<details style="margin-top:10px"><summary class="small">…nebo vlož PGN text</summary><textarea id="prPaste" rows="5" style="width:100%;font-size:14px;margin-top:6px;background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:4px"></textarea><button class="btn" id="prPasteGo">Rozebrat vložený text</button></details>' +
  '<div id="prInstall" style="margin-top:14px"></div></div></div>' +
  '<div class="card pane" style="margin-top:16px"><h3>Co říká lektor</h3><p class="small muted">Shrnutí tvého profilu a doporučení, na co se zaměřit (jeden dotaz na Clauda).</p><button class="btn" id="prAsk">Rozebrat můj profil</button><div id="prAns" class="note" style="white-space:pre-wrap;margin-top:10px" hidden></div></div>' +
  '<div class="card pane" style="margin-top:16px"><h3>Repertoár v praxi</h3><div id="repRep"></div></div>' +
  '<div class="prg" style="margin-top:16px"><div class="card pane"><h3>Za bílé</h3><div id="opW"></div></div><div class="card pane"><h3>Za černé</h3><div id="opB"></div></div></div>' +
  '<div class="card pane" style="margin-top:16px"><h3>Vývoj</h3><div id="prHist"></div></div>' +
  '<div class="gv" style="margin-top:16px"><div><div class="pl"><span id="mpTurn"></span><span class="res" id="mpMeta"></span></div><div id="mpBoard"></div></div><div class="side"><div class="card pane" id="mpPane"></div></div></div>';
document.querySelector('main').appendChild(sec);
const $ = s => sec.querySelector(s);
const st = document.createElement('style');
st.textContent = '.prg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;margin-top:16px}#radar{width:100%;height:auto;display:block}.opr{display:grid;grid-template-columns:minmax(0,1fr) 44px 92px;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:14px}.opr .b{height:8px;border-radius:4px;background:var(--panel2);position:relative;overflow:hidden}.opr .b i{position:absolute;top:0;bottom:0}.hrow{display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px;font-size:14px;padding:4px 0;border-top:1px solid var(--line)}';
document.head.appendChild(st);

function radar() {
  const svg = $('#radar'), cw = svg.clientWidth || 340, W = Math.max(cw, 460), H = Math.min(W, 380), cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - (cw < 600 ? 105 : 62);
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', Math.round(H * cw / W));
  const pr = A.P.profile, cur = pr ? pr.scores : null, hist = pr ? pr.history || [] : [], prev = hist.length > 1 ? hist[hist.length - 2].scores : null;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / AX.length; return [cx + Math.cos(a) * R * v / 100, cy + Math.sin(a) * R * v / 100]; };
  let h = '';
  for (const r of [25, 50, 75, 100]) h += '<polygon points="' + AX.map((_, i) => pt(i, r).join(',')).join(' ') + '" fill="none" stroke="var(--line)"/>';
  AX.forEach(([k, n], i) => {
    const [x, y] = pt(i, 100), [lx, ly] = pt(i, 122), v = cur ? cur[k] : null;
    h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="var(--line)"/>';
    h += '<text x="' + lx + '" y="' + ly + '" font-size="' + (cw < W ? 14 : 12) + '" text-anchor="' + (Math.abs(lx - cx) < 8 ? 'middle' : lx < cx ? 'end' : 'start') + '" dominant-baseline="middle" fill="var(--muted)">' + esc(n) + (v != null ? ' ' + v : ' –') + '</text>';
  });
  const poly = (sc, style) => sc ? '<polygon points="' + AX.map(([k], i) => pt(i, sc[k] == null ? 0 : sc[k]).join(',')).join(' ') + '" ' + style + '/>' : '';
  h += poly(prev, 'fill="none" stroke="var(--muted)" stroke-dasharray="4 4"');
  h += poly(cur, 'fill="rgba(98,153,36,.25)" stroke="#629924" stroke-width="2"');
  if (cur) AX.forEach(([k], i) => { if (cur[k] != null) { const [x, y] = pt(i, cur[k]); h += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#629924"/>'; } });
  if (!cur) h += '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" fill="var(--muted)" font-size="14">Nahraj partie a graf se vyplní</text>';
  svg.innerHTML = h;
}
const ro = new ResizeObserver(() => { if (sec.classList.contains('on')) radar(); }); ro.observe($('#radar'));

function opTable(list) {
  if (!list || !list.length) return '<p class="muted small">Zatím bez dat.</p>';
  return '<div class="opr muted small" style="border:0"><span>Zahájení (nejčastější tahy)</span><span>Partií</span><span>Skóre vs. čekání</span></div>' + list.map(o => {
    const d = Math.max(-25, Math.min(25, o.diff)), col = o.diff >= 0 ? '#629924' : '#cc3333';
    return '<div class="opr"><span><b>' + esc(o.name) + '</b><br><span class="muted">' + esc(o.line) + '</span></span><span>' + o.n + '</span><span><span class="b"><i style="left:' + (d >= 0 ? 50 : 50 + d * 2) + '%;width:' + Math.abs(d) * 2 + '%;background:' + col + '"></i></span><span style="color:' + col + '">' + (o.diff > 0 ? '+' : '') + o.diff + ' %</span> · ' + o.score + ' %</span></div>';
  }).join('');
}
function render() {
  const pr = A.P.profile;
  $('#prUser').value = A.P.user || ''; $('#uName').textContent = A.P.user || 'jmeno';
  if (!pr) {
    $('#prSum').textContent = 'Zatím žádná data. Nahraj export partií z Lichessu a profil se vyplní: graf schopností, úspěšnost zahájení a hádanky z tvých vlastních chyb.';
  } else {
    const d = pr.details;
    $('#prSum').textContent = 'Rozebráno ' + pr.games + ' partií (' + (pr.range || []).join(' až ') + '), z toho ' + pr.analysed + ' s počítačovou analýzou. Za bílé skóre ' + pr.white.score + ' % (' + pr.white.n + '), za černé ' + pr.black.score + ' % (' + pr.black.n + '). Hrubé chyby: ' + d.blunders + ' na ' + d.moves + ' tahů. Prohry na čas: ' + d.timeLosses + '. Naposledy nahráno ' + pr.imported + '.';
  }
  $('#radarNote').textContent = pr ? 'Stupnice 0–100. Zahájení, střední hra a koncovka vycházejí z průměrné ztráty v setinách pěšce (z partií s analýzou), taktická pozornost z počtu hrubých chyb, proměna výhody a obrana z partií, kde hodnocení dosáhlo ±3. Pomlčka znamená málo dat. Čárkovaně je předchozí import.' : '';
  radar();
  $('#opW').innerHTML = opTable(pr && pr.openings.w); $('#opB').innerHTML = opTable(pr && pr.openings.b);
  $('#repRep').innerHTML = repHtml(pr && pr.rep);
  $('#prSyncInfo').textContent = A.P.lichessSync ? 'Naposledy staženo ' + new Date(A.P.lichessSync).toLocaleString('cs-CZ') + '.' : '';
  const hs = pr ? pr.history || [] : [];
  $('#prHist').innerHTML = hs.length ? '<div class="hrow muted small"><span>Import</span><span>Zahájení · Střed · Koncovka · Taktika · Čas</span></div>' + hs.slice().reverse().map(x => '<div class="hrow"><span>' + esc(x.date) + '</span><span>' + ['opening', 'middle', 'endgame', 'tactics', 'time'].map(k => x.scores[k] == null ? '–' : x.scores[k]).join(' · ') + ' <span class="muted">(' + x.games + ' partií)</span></span></div>').join('') : '<p class="muted small">Každý import se tu zapíše, abys viděl, jak se zlepšuješ.</p>';
  renderMP();
}
function repHtml(rep) {
  if (!rep) return '<p class="muted small">Po stažení partií tu uvidíš, jak se ti daří v jednotlivých zahájeních repertoáru, kde jsi z něj odbočil a čím tě soupeři překvapují.</p>';
  const pct = x => '<b style="color:' + (x.score >= 55 ? '#629924' : x.score < 45 ? '#cc3333' : 'inherit') + '">' + x.score + ' %</b>';
  const ops = rep.ops.length ? '<div class="opr muted small" style="border:0;grid-template-columns:minmax(0,1fr) 54px 64px"><span>Zahájení z repertoáru</span><span>Partií</span><span>Skóre</span></div>' + rep.ops.map(x => '<div class="opr" style="grid-template-columns:minmax(0,1fr) 54px 64px"><span><b>' + esc(x.name) + '</b> <span class="muted">' + (x.me === 'w' ? 'za bílé' : 'za černé') + ', v knize průměrně ' + x.depth + ' tahů</span></span><span>' + x.n + '</span><span>' + pct(x) + '</span></div>').join('') : '';
  const mine = rep.mine.length ? '<h3 style="margin-top:14px">Kde jsi odbočil ty</h3>' + rep.mine.map(x => '<div class="lrow"><div><span class="muted small">' + esc(x.line || 'výchozí pozice') + '</span><br>Hrál jsi <b class="hbad">' + esc(x.played) + '</b>, v repertoáru je <b>' + esc(x.expected.join(' nebo ')) + '</b> <span class="muted small">(' + x.n + '×, skóre ' + x.score + ' %)</span></div>' + (x.url ? '<a class="btn sm" href="' + esc(x.url) + '" target="_blank" rel="noopener">Partie</a>' : '') + '</div>').join('') : '<p class="small">Z repertoáru jsi v těchto partiích neodbočil. 👍</p>';
  const opp = rep.opp.length ? '<h3 style="margin-top:14px">Čím tě překvapují soupeři</h3><p class="small muted" style="margin-top:0">Tahy soupeřů, na které repertoár zatím nemá odpověď. Zeptej se na ně Živého trenéra.</p>' + rep.opp.map(x => '<div class="lrow"><div><span class="muted small">' + esc(x.line) + '</span> <b>' + esc(x.played) + '</b> <span class="muted small">(' + x.n + '×, tvoje skóre ' + x.score + ' %)</span></div></div>').join('') : '';
  return ops + mine + opp;
}
async function lichessSync(auto) {
  const u = ($('#prUser').value || A.P.user || '').trim();
  if (!/^[\w-]{2,30}$/.test(u)) { if (!auto) { $('#prSyncInfo').textContent = 'Nejdřív vyplň uživatelské jméno z Lichessu.'; $('#prUser').focus(); } return; }
  A.P.user = u; A.save();
  $('#prSyncInfo').textContent = 'Stahuji partie z Lichessu…';
  try {
    const r = await fetch('https://lichess.org/api/games/user/' + encodeURIComponent(u) + '?max=300&rated=true&perfType=blitz,rapid,classical&opening=true&evals=true&clocks=true', { headers: { Accept: 'application/x-chess-pgn' } });
    if (r.status === 429) { $('#prSyncInfo').textContent = 'Lichess teď odmítá moc dotazů, zkus to za minutu.'; return; }
    if (!r.ok) { $('#prSyncInfo').textContent = 'Lichess odpověděl chybou ' + r.status + '. Je jméno správně?'; return; }
    const text = await r.text();
    A.P.lichessSync = Date.now(); A.save();
    $('#prSyncInfo').textContent = '';
    await run(text);
  } catch (e) { $('#prSyncInfo').textContent = 'Nepodařilo se spojit s Lichessem (' + (e && e.message || e) + ').'; }
}
async function run(text) {
  A.P.user = $('#prUser').value.trim() || A.P.user; A.save();
  $('#prProg').textContent = 'Čtu partie…';
  const r = await window.ANALYZE.analyse(text, A.P.user, (i, n) => { $('#prProg').textContent = 'Rozebírám ' + i + ' / ' + n + ' partií…'; });
  if (!r.games) { $('#prProg').textContent = 'V souboru jsem nenašel žádné hodnocené partie hráče ' + A.P.user + ' s tempem 5 minut a pomalejším.'; return; }
  const old = A.P.profile, hist = (old && old.history) || [];
  r.imported = A.todayKey(); r.history = hist.concat([{ date: r.imported, scores: r.scores, games: r.games }]).slice(-24); r.solved = (old && old.solved) || {};
  A.P.profile = r; A.save();
  $('#prProg').textContent = 'Hotovo: ' + r.games + ' partií, ' + r.analysed + ' s analýzou, ' + r.puzzles.length + ' hádanek z tvých chyb.';
  MP.k = 0; render(); A.toast('Profil aktualizován');
}
$('#prFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => run(String(fr.result)); fr.readAsText(f); };
$('#prSync').onclick = () => lichessSync(false);
$('#prPasteGo').onclick = () => { const t = $('#prPaste').value; if (t.trim()) run(t); };
$('#prUser').onchange = e => { A.P.user = e.target.value.trim(); A.save(); $('#uName').textContent = A.P.user; };
$('#prAsk').onclick = async () => {
  const pr = A.P.profile, out = $('#prAns'); out.hidden = false;
  if (!pr) { out.textContent = 'Nejdřív nahraj partie.'; return; }
  const sample = await window.claude?.use?.('sample');
  if (!sample) { out.textContent = 'Lektor není v tomto zobrazení dostupný.'; return; }
  out.textContent = 'Lektor čte tvůj profil…';
  const data = { partie: pr.games, sAnalyzou: pr.analysed, skore: pr.scores, prumernaZtrataSetinPesce: pr.acpl, detaily: pr.details, bile: pr.white, cerne: pr.black, zahajeniBile: pr.openings.w, zahajeniCerne: pr.openings.b, predchoziImport: (pr.history || []).slice(-2, -1)[0] || null };
  try {
    const r = await sample('Jsi šachový trenér, piš česky. Hráč má na Lichessu blitz kolem 2000 a zahájení skoro nezná. Tady jsou statistiky z jeho partií (skóre 0–100, diff = skóre proti očekávání podle Ela v procentních bodech):\n' + JSON.stringify(data) + '\n\nNapiš: 1) tři největší silné stránky, 2) tři největší slabiny s konkrétními čísly, 3) která zahájení mu nejvíc berou body a co s nimi, 4) plán tréninku na další 2 týdny v této aplikaci (škola zahájení, koncovky, hádanky z vlastních chyb, trénink myšlení). Pokud je k dispozici předchozí import, zhodnoť změnu. Nejvýš 250 slov, bez nadpisů, krátké odstavce. Netvrď nic, co data neukazují.', { modelTier: 'default', onText: ({ text }) => { out.textContent = text.replace(/\*\*/g, ''); } });
    out.textContent = (r.text || '').replace(/\*\*/g, '');
  } catch (e) { out.textContent = e && e.code === 'rate_limited' ? 'Lektor je přetížený, zkus to za chvíli.' : 'Lektor teď neodpověděl.'; }
};
(async () => {
  const d = await window.claude?.use?.('desktop'); if (!d || !d.install) return;
  try {
    const s = await d.install.state();
    if (s === 'available') { $('#prInstall').innerHTML = '<button class="btn" id="inst">Nainstalovat jako aplikaci</button>'; $('#inst').onclick = () => d.install.request().catch(() => {}); }
    else if (s === 'installed' && d.install.open) { $('#prInstall').innerHTML = '<button class="btn" id="inst">Otevřít jako aplikaci</button>'; $('#inst').onclick = () => d.install.open(); }
  } catch (e) {}
})();

/* puzzles from own mistakes */
const MP = { k: 0, pos: null, best: null, done: false, msg: '', cls: '', busy: false };
const mpBoard = A.Board($('#mpBoard'), { id: A.newBoardId(), onMove: m => mpMove(m) });
async function loadMP(k) {
  const pr = A.P.profile; if (!pr || !pr.puzzles.length) return;
  MP.k = (k + pr.puzzles.length) % pr.puzzles.length; const p = pr.puzzles[MP.k];
  MP.pos = C.fromFen(p.fen); MP.done = false; MP.best = null; MP.cls = '';
  MP.msg = 'Pozice z tvé partie (' + (p.date || '?') + ', ' + p.opening + '). V partii jsi zahrál ' + p.played + ' a hodnocení kleslo z ' + (p.before / 100).toFixed(1) + ' na ' + (p.after / 100).toFixed(1) + '. Najdi lepší tah.';
  renderMP();
  window.Engine.boot();
  const r = await window.Engine.analyse(MP.pos, { depth: 15 });
  if (window.Engine.status.kind === 'stockfish' && r.lines.length) { MP.best = { uci: r.lines[0].pv[0], score: r.lines[0].score, pv: r.lines[0].pv }; }
  renderMP();
}
async function mpMove(m) {
  if (MP.done || MP.busy) return;
  const pr = A.P.profile, p = pr.puzzles[MP.k], san = C.san(MP.pos, m);
  if (san.replace(/[+#]/g, '') === p.played.replace(/[+#]/g, '')) { mpBoard.shake(); MP.cls = 'fb-no'; MP.msg = 'Tohle je tah z partie, který byl chybou. Hledej jiný.'; return renderMP(); }
  if (!MP.best) { MP.cls = ''; MP.msg = 'Bez Stockfishe nemůžu tah ověřit. Zeptej se lektora nebo zkontroluj pozici na Lichessu.'; return renderMP(); }
  MP.busy = true; MP.msg = 'Ověřuji…'; renderMP();
  const r = await window.Engine.analyse(C.apply(MP.pos, m), { depth: 13 });
  MP.busy = false;
  const mine = r.terminal === 'mate' ? 100000 : r.terminal === 'stalemate' ? 0 : -(r.lines[0] ? r.lines[0].score : 0);
  const bestSan = C.san(MP.pos, C.fromUci(MP.pos, MP.best.uci));
  if (C.toUci(m) === MP.best.uci || MP.best.score - mine <= 50) {
    MP.done = true; MP.cls = 'fb-ok'; MP.msg = 'Správně! ' + (C.toUci(m) === MP.best.uci ? '' : 'Stockfish preferuje ' + bestSan + ', ale tvůj tah je téměř stejně dobrý.');
    pr.solved = pr.solved || {}; pr.solved[p.fen] = true; A.markDaily('pz'); A.save();
  } else {
    mpBoard.shake(); MP.cls = 'fb-no'; MP.msg = 'Tah ' + san + ' je slabší o ' + ((MP.best.score - mine) / 100).toFixed(1) + ' pěšce. Zkus to znovu nebo zobraz řešení.';
  }
  renderMP();
}
function renderMP() {
  const pr = A.P.profile;
  if (!pr || !pr.puzzles || !pr.puzzles.length) { $('#mpPane').innerHTML = '<h3>Hádanky z tvých chyb</h3><p class="muted">Po nahrání partií s počítačovou analýzou tu najdeš pozice, kde jsi udělal hrubou chybu, a budeš hledat lepší tah.</p>'; mpBoard.set({ pos: C.start(), orient: 'w', last: null, shapes: [], interactive: false }); $('#mpTurn').textContent = ''; $('#mpMeta').textContent = ''; return; }
  if (!MP.pos) return loadMP(0);
  const p = pr.puzzles[MP.k], solved = Object.keys(pr.solved || {}).length;
  mpBoard.set({ pos: MP.pos, orient: MP.pos.turn, last: null, shapes: MP.done && MP.best ? [{ type: 'arrow', from: C.sqIdx(MP.best.uci.slice(0, 2)), to: C.sqIdx(MP.best.uci.slice(2, 4)), color: 'g' }] : [], interactive: !MP.done });
  $('#mpTurn').textContent = (MP.pos.turn === 'w' ? '○ Bílý' : '● Černý') + ' na tahu (ty)';
  $('#mpMeta').textContent = (MP.k + 1) + ' / ' + pr.puzzles.length;
  $('#mpPane').innerHTML = '<h3>Hádanky z tvých chyb</h3><p class="note ' + MP.cls + '" style="font-weight:400">' + esc(MP.msg) + '</p>' +
    '<p class="small muted">' + (window.Engine.status.kind === 'stockfish' ? (MP.best ? 'Stockfish připraven.' : 'Stockfish počítá…') : 'Stockfish se nenačetl, tahy nejde ověřit.') + ' Vyřešeno ' + solved + '.</p>' +
    '<div class="row"><button class="btn" id="mpShow"' + (MP.best ? '' : ' disabled') + '>Ukaž řešení</button><button class="btn pri" id="mpNext">Další</button>' + (p.url ? '<a class="btn" href="' + esc(p.url + '#' + p.ply) + '">Partie na Lichessu</a>' : '') + '</div>';
  $('#mpShow').onclick = () => { if (!MP.best) return; MP.done = true; MP.cls = ''; const sans = []; let q = MP.pos; for (const u of MP.best.pv.slice(0, 5)) { const m = C.fromUci(q, u); if (!m) break; sans.push(C.san(q, m)); q = C.apply(q, m); } MP.msg = 'Stockfish: ' + sans.join(' '); renderMP(); };
  $('#mpNext').onclick = () => loadMP(MP.k + 1);
}
/* daily automatic refresh */
window.LICHESS_SYNC = lichessSync;
setTimeout(() => { if (A.P.user && (!A.P.lichessSync || Date.now() - A.P.lichessSync > 20 * 3600 * 1000)) lichessSync(true); }, 4000);
window.APPVIEWS.profil = { render, openPuzzles: () => { location.hash = '#profil'; setTimeout(() => sec.querySelector('#mpBoard').scrollIntoView({ behavior: 'smooth' }), 80); } };
}
