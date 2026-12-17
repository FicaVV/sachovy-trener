/* Tréninková hra s trenérem: od začátku nebo z pozice, režim pro dospělého i pro dítě (6 let).
   Síla soupeře: výběr z několika nejlepších tahů Stockfishe s „teplotou“ a občasnou náhodnou chybou.
   Živý trenér (live.js) dostává události ze hry a hraje roli soupeře, který hecuje a vtipkuje. */
{
const A = window.APP, C = A.C, esc = A.esc;
const V = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
const NAME = { P: 'pěšec', N: 'jezdec', B: 'střelec', R: 'věž', Q: 'dáma', K: 'král' };
const KIDNAME = { P: 'pěšec', N: 'jezdec', B: 'střelec', R: 'věž', Q: 'dáma', K: 'král' };
const ACC = { P: 'pěšce', N: 'jezdce', B: 'střelce', R: 'věž', Q: 'dámu', K: 'krále' };

const LEVELS = {
  adult: [
    { id: 'a1000', name: 'Začátečník (~1000)', depth: 4, mpv: 5, temp: 120, rnd: 0.14 },
    { id: 'a1300', name: 'Klubový hráč (~1300)', depth: 6, mpv: 5, temp: 70, rnd: 0.07 },
    { id: 'a1600', name: 'Pokročilý (~1600)', depth: 8, mpv: 4, temp: 40, rnd: 0.035 },
    { id: 'a1900', name: 'Silný amatér (~1900)', depth: 10, mpv: 3, temp: 22, rnd: 0.012 },
    { id: 'a2200', name: 'Kandidát mistra (~2200)', depth: 12, mpv: 3, temp: 9, rnd: 0 },
    { id: 'amax', name: 'Plná síla', depth: 16, mpv: 1, temp: 1, rnd: 0 }
  ],
  kid: [
    { id: 'k1', name: '🐭 Myš', desc: 'skoro jen tak hádá', depth: 2, mpv: 6, temp: 400, rnd: 0.7 },
    { id: 'k2', name: '🐰 Zajíc', desc: 'občas něco zahlédne', depth: 3, mpv: 6, temp: 220, rnd: 0.4 },
    { id: 'k3', name: '🦊 Liška', desc: 'je chytrá, ale někdy se splete', depth: 5, mpv: 5, temp: 110, rnd: 0.16 },
    { id: 'k4', name: '🦉 Sova', desc: 'přemýšlí jako opravdový hráč', depth: 8, mpv: 4, temp: 50, rnd: 0.05 }
  ]
};
const line = s => { let p = C.start(); for (const t of s.split(' ')) { const m = C.parseSan(p, t); if (!m) break; p = C.apply(p, m); } return p; };
const STARTS = {
  kid: [
    { group: 'Hry', id: 'full', name: '♟️ Celá hra', text: 'Normální šachy od začátku.' },
    { id: 'pawns', name: '⚔️ Pěšcová válka', fen: '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1', goal: 'promote', sticker: 'pawnwar', text: 'Jen pěšci a králové. Kdo první dovede pěšce na druhý konec, vyhrál!' },
    { id: 'knights', name: '🐴 Jezdci a pěšci', fen: '1n2k1n1/pppppppp/8/8/8/8/PPPPPPPP/1N2K1N1 w - - 0 1', goal: 'promote', text: 'Pěšci a dva jezdci. Kdo první promění pěšce, vyhrál!' },
    { group: '🎓 Učíme se figury: posbírej všechny poklady 💎', id: 'l-rook', lesson: true, name: '🏰 Věž', fen: '7k/8/8/8/8/8/8/R6K w - - 0 1', side: 'w', balls: ['a6', 'f6', 'f2'], par: 3, sticker: 'l-rook', text: 'Věž jezdí rovně jako vlak po kolejích: dopředu, dozadu i do stran, a klidně přes celou šachovnici. Posbírej všechny poklady!' },
    { id: 'l-bishop', lesson: true, name: '🎯 Střelec', fen: '7k/8/8/8/8/8/8/2B4K w - - 0 1', side: 'w', balls: ['e3', 'g5', 'd8'], par: 3, sticker: 'l-bishop', text: 'Střelec běhá jen šikmo, jako by šel po schodech. Pořád zůstává na polích stejné barvy.' },
    { id: 'l-knight', lesson: true, name: '🐴 Jezdec', fen: '7k/8/8/8/8/8/8/1N5K w - - 0 1', side: 'w', balls: ['c3', 'e4', 'g5'], par: 3, sticker: 'l-knight', text: 'Jezdec skáče do písmene L: dvě pole rovně a jedno do strany. Jako jediný umí přeskočit jiné figury, prostě přes ně přeletí!' },
    { id: 'l-queen', lesson: true, name: '👑 Dáma', fen: '7k/8/8/8/8/8/8/3Q3K w - - 0 1', side: 'w', balls: ['d6', 'a3', 'f8'], par: 3, sticker: 'l-queen', text: 'Dáma je nejsilnější figura: umí jezdit rovně jako věž i šikmo jako střelec.' },
    { id: 'l-king', lesson: true, name: '🤴 Král', fen: 'k7/8/8/8/8/8/8/4K3 w - - 0 1', side: 'w', balls: ['e2', 'd3', 'd4'], par: 3, sticker: 'l-king', text: 'Král je ze všech nejdůležitější, ale chodí pomalu, jen o jedno pole kterýmkoli směrem.' },
    { id: 'l-pawn', lesson: true, name: '🪖 Pěšec', fen: '7k/8/8/8/8/8/4P3/7K w - - 0 1', side: 'w', balls: ['e8'], par: 5, sticker: 'l-pawn', text: 'Pěšec jde jen dopředu, na začátku může o dvě pole. Když dojde až na konec, promění se v dámu. Z obyčejného vojáka je rázem královna!' },
    { group: 'Lov na krále', id: 'qmate', name: '👑 Dáma na lovu', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', side: 'w', text: 'Máš dámu a krále. Chyť černého krále do pasti (mat)! Pozor, aby se mohl pořád hýbat.' },
    { id: 'rmate', name: '🏰 Věž na lovu', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', side: 'w', text: 'Máš věž a krále. Zatlač krále na kraj a dej mu mat!' }
  ],
  adult: [
    { id: 'full', name: 'Od začátku', text: 'Normální partie.' },
    { id: 'scotch', name: 'Skotský gambit (za černé)', pos: () => line('e4 e5 Nf3 Nc6 d4 exd4 Bc4'), side: 'b', text: 'Gambit, se kterým jsi prohrál. Hraj tentokrát 4…Nf6 nebo 4…Bc5.' },
    { id: 'french', name: 'Francouzská, zavřená varianta (za černé)', pos: () => line('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6'), side: 'b', text: 'Tvoje zahájení: tlak na d4.' },
    { id: 'slav', name: 'Slovanská, hlavní varianta (za černé)', pos: () => line('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5'), side: 'b', text: 'Tvoje zahájení: střelec venku před e6.' },
    { id: 'italian', name: 'Italská hra (za bílé)', pos: () => line('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4'), side: 'w', text: 'Tvoje zahájení: centrum s c3 a d4.' },
    { group: 'Koncovky z partií mistrů', id: 'g-lc', name: 'Lasker – Capablanca 1914 (za bílé)', pos: () => A.GAMES[6].main[28].pos, side: 'w', text: 'Slavná partie: Lasker vyměnil dámy a vyhrál díky tahu f5 a slabému poli e6. Najdi plán, dokážeš ho zopakovat?' },
    { id: 'g-ct', name: 'Capablanca – Tartakower 1924 (za bílé)', pos: () => A.GAMES[7].main[51].pos, side: 'w', text: 'Věžová koncovka, ve které Capablanca obětoval pěšce za aktivitu krále a věže. Aktivita je víc než materiál.' },
    { id: 'g-bc', name: 'Botvinnik – Capablanca 1938 (za bílé)', pos: () => A.GAMES[10].main[65].pos, side: 'w', text: 'Dámská koncovka s nebezpečným volným pěšcem e6. Kombinuj útok na krále s postupem pěšce.' },
    { id: 'g-lb', name: 'Lasker – Bauer 1889 (za bílé)', pos: () => A.GAMES[2].main[60].pos, side: 'w', text: 'Po slavné oběti dvou střelců má bílý dámu za věž. Dotáhni výhodu do konce.' },
    { group: 'Typické koncovky z praxe', id: 'p-out', name: 'Vzdálený volný pěšec', fen: '8/5pk1/6p1/7p/P6P/6P1/5PK1/8 w - - 0 1', side: 'w', text: 'Pěšec a odláká krále, tvůj král pak sní pěšce na druhém křídle.' },
    { id: 'p-king', name: 'Aktivní král', fen: '8/p4pk1/1p4p1/3K3p/P6P/1P4P1/5P2/8 w - - 0 1', side: 'w', text: 'Materiál je stejný, ale tvůj král je ve středu. Vnikni s ním do tábora soupeře.' },
    { id: 'p-nb', name: 'Dobrý jezdec proti špatnému střelci', fen: '8/2b1k3/1p1p4/pP1Pp3/P3P3/3NK3/7P/8 w - - 0 1', side: 'w', text: 'Černý střelec naráží na vlastní pěšce. Král jde přes f3 a g4 na f5, jezdec hledá slabé pěšce.' },
    { id: 'p-nn', name: 'Jezdcovka s pěšcem navíc', fen: '8/5pk1/4n1p1/7p/2N4P/6P1/1P3PK1/8 w - - 0 1', side: 'w', text: 'Pěšec b navíc. Vytvoř volného pěšce a přiveď krále.' },
    { id: 'p-bb', name: 'Stejnobarevní střelci', fen: '8/1p3pk1/p1b3p1/P6p/1PB4P/6P1/5PK1/8 w - - 0 1', side: 'w', text: 'Černí pěšci na bílých polích jsou terče pro tvého střelce. Přiveď krále.' },
    { id: 'p-rr', name: 'Věžovka s pěšcem navíc', fen: '8/5pk1/6p1/R6p/r6P/6P1/1P3PK1/8 w - - 0 1', side: 'w', text: 'Nejčastější koncovka v praxi. Věž patří za volného pěšce.' },
    { id: 'p-qq', name: 'Dámská koncovka s pěšcem navíc', fen: '8/5pk1/6p1/3Q3p/7P/6P1/1q3PK1/1P6 w - - 0 1', side: 'w', text: 'Pozor na věčný šach. Kryj krále a posouvej pěšce pomalu.' },
    { id: 'p-def', name: 'Ubraň věžovku bez pěšce (za bílé)', fen: '6k1/1R3pp1/7p/p7/r7/6P1/5PKP/8 w - - 0 1', side: 'w', text: 'Černý má pěšce navíc. Aktivní věž na 7. řadě a hlídání pěšce a zezadu tě zachrání. Cíl: remíza.' },
    { group: 'Ostatní', id: 'iqp', name: 'Izolovaný pěšec d4 (za bílé)', fen: 'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 10', side: 'w', text: 'Typická struktura s izolovaným pěšcem. Hraj na útok na královském křídle.' },
    { id: 'lucena', name: 'Lucenova pozice (za bílé)', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', side: 'w', text: 'Postav most a proměň pěšce.' },
    { id: 'philidor', name: 'Philidorova obrana (za černé)', fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', side: 'b', text: 'Udrž remízu.' },
    { id: 'last', name: 'Pozice z jiné záložky', last: true, text: 'Dohraj pozici, kterou jsi měl naposledy na šachovnici jinde v aplikaci.' },
    { id: 'fen', name: 'Vlastní pozice (FEN)', fenInput: true, text: 'Vlož pozici ve formátu FEN.' }
  ]
};

/* "Dohraj svou prohru": turning points of my lost Lichess games (from the profile import) */
function startsFor(W) {
  const base = STARTS[W]; if (W !== 'adult') return base;
  const t = (A.P.profile && A.P.profile.turns) || [];
  const mine = t.map((x, i) => ({ group: i ? undefined : 'Dohraj svou prohru (z Lichessu)', id: 'turn-' + x.fen, name: (x.date || '') + ' · ' + (x.opening || '').split(':')[0] + ' (za ' + (x.me === 'w' ? 'bílé' : 'černé') + ')', fen: x.fen + ' 0 1', side: x.me,
    text: 'Tady se partie zlomila. Zahrál jsi ' + x.played + ' a hodnocení kleslo z ' + (x.before / 100).toFixed(1) + ' na ' + (x.after / 100).toFixed(1) + '. Najdi lepší pokračování a dohraj partii proti enginu.' + (x.url ? ' Originál: ' + x.url : '') }));
  if (!mine.length) mine.push({ group: 'Dohraj svou prohru (z Lichessu)', id: 'turn-none', name: 'Nejdřív stáhni partie v Profilu', text: 'V Profilu zadej jméno z Lichessu a stáhni partie. Pak tu najdeš momenty, kdy se tvé prohrané partie zlomily.', none: true });
  const cv = ((A.P.profile && A.P.profile.conv) || []).map((x, i) => ({ group: i ? undefined : 'Dotáhni svou vyhranou pozici (z Lichessu)', id: 'conv-' + x.fen, name: (x.date || '') + ' · ' + (x.opening || '').split(':')[0] + (x.result === 1 ? ' (vyhráno)' : x.result === 0.5 ? ' (remíza!)' : ' (prohráno!)'), fen: x.fen + ' 0 1', side: x.me,
    text: 'V téhle pozici jsi měl výhodu ' + (x.e / 100).toFixed(1) + '. ' + (x.result === 1 ? 'Partii jsi vyhrál, zkus to teď proti enginu.' : 'Partii jsi přesto nevyhrál.') + ' Hraj jednoduše: vyměňuj figury, ne pěšce, hlídej soupeřovy šachy a braní a nespěchej.' }));
  return base.slice(0, 1).concat(mine, cv, base.slice(1));
}
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-hra';
sec.innerHTML = '<div class="gv"><div><div class="pl"><span id="hTop"></span><span class="res" id="hInfo"></span></div><div class="hbub" id="hBub" hidden></div><div id="hBoard"></div>' +
  '<div class="ctl" style="grid-template-columns:repeat(4,1fr)"><button id="hUndo">↶ Zpět</button><button id="hHint" title="Nápověda">💡 Rada</button><button id="hFlip">⇅</button><button id="hNew" title="Nová hra">⟲ Nová</button></div></div>' +
  '<div class="side"><div class="card" id="hTutor"></div><div class="card pane" id="hSetup"></div><div class="card pane" id="hPane" hidden></div></div></div>';
document.querySelector('main').appendChild(sec);
const $ = s => sec.querySelector(s);

const P = () => (A.P.play = A.P.play || { who: 'adult', level: { adult: 'a1600', kid: 'k1' }, color: 'w', stats: {} });
const S = { pos: C.start(), hist: [], side: 'w', orient: 'w', over: false, thinking: false, started: false, msg: '', cls: '', start: null, evals: [], stars: 0, reps: {}, events: [], danger: true, lastPos: null };
const kid = () => P().who === 'kid';
const level = () => LEVELS[P().who].find(l => l.id === P().level[P().who]) || LEVELS[P().who][0];

const board = A.Board($('#hBoard'), { id: A.newBoardId(), onMove: m => userMove(m), side: () => S.side });
const tutor = A.Tutor($('#hTutor'), () => ctx(), () => board);

/* remember the last position seen elsewhere in the app, for "Pozice z jiné záložky" */
setInterval(() => {
  if (sec.classList.contains('on')) return;
  const t = (window.TUTORS || []).find(x => x.host.offsetParent && x.host !== $('#hTutor'));
  if (!t) return; try { const c = t.getCtx(); if (c && c.pos) S.lastPos = { pos: c.pos, title: c.title }; } catch (e) {}
}, 1500);

function ctx() {
  const L = level(), st = S.start;
  const desc = !S.started ? 'Žák si právě vybírá nastavení tréninkové hry.' :
    (kid() ? 'Hraješ šachy proti ŠESTILETÉMU DÍTĚTI. Ty jsi soupeř (' + L.name + '), dítě hraje za ' + (S.side === 'w' ? 'bílé' : 'černé') + '. ' :
      'Tréninková partie: ty jsi soupeř síly ' + L.name + ', žák hraje za ' + (S.side === 'w' ? 'bílé' : 'černé') + '. ') +
    (st ? 'Start: ' + st.name + '. ' + (st.text || '') + ' ' : '') +
    (S.over ? 'Partie skončila: ' + S.msg + ' ' : '') +
    (S.events.length ? 'Poslední události: ' + S.events.slice(-4).join(' | ') : '');
  return { pos: S.pos, ply: S.hist.length, openingEnd: 0, title: 'Tréninková hra', desc, moves: S.hist.map(h => h.san).join(' '), comment: '', shapes: [], persona: kid() ? 'kid' : 'adult', quiet: true,
    knowledge: kid() ? '' : 'Hodnocení posledních tahů žáka: ' + S.hist.filter(h => h.by === S.side && h.loss != null).slice(-6).map(h => h.san + ' (ztráta ' + h.loss + ' setin)').join(', ') };
}
/* tell the live coach what happened; react=true asks for a short spoken reaction */
function event(text, react) {
  S.events.push(text); if (S.events.length > 12) S.events.shift();
  if (window.LIVE && window.LIVE.event) window.LIVE.event(text, react);
}

/* ---------- setup ---------- */
function renderSetup() {
  const p = P(), W = p.who, starts = startsFor(W);
  const sel = p.start && starts.find(s => s.id === p.start[W]) ? p.start[W] : 'full';
  $('#hSetup').hidden = S.started; $('#hPane').hidden = !S.started;
  $('#hSetup').innerHTML = '<h3>Tréninková hra</h3>' +
    '<div class="hseg" role="radiogroup" aria-label="Kdo hraje"><button data-who="adult" class="' + (W === 'adult' ? 'on' : '') + '">🧑 Já</button><button data-who="kid" class="' + (W === 'kid' ? 'on' : '') + '">🧒 Dítě</button></div>' +
    '<div class="hlab">' + (W === 'kid' ? 'S kým budeš hrát?' : 'Síla soupeře') + '</div><div class="hlev">' +
    LEVELS[W].map(l => '<button data-lv="' + l.id + '" class="' + (l.id === level().id ? 'on' : '') + '">' + esc(l.name) + (l.desc ? '<small>' + esc(l.desc) + '</small>' : '') + '</button>').join('') + '</div>' +
    '<div class="hlab">' + (W === 'kid' ? 'Jakou hru?' : 'Odkud hrát') + '</div><div class="hlev hst">' +
    starts.map(s => (s.group ? '<div class="hgrp">' + esc(s.group) + '</div>' : '') + '<button data-st="' + s.id + '" class="' + (s.id === sel ? 'on' : '') + '">' + esc(s.name) + '</button>').join('') + '</div>' +
    '<p class="small muted" id="hStText"></p><div class="in" id="hFenW" hidden><input id="hFen" placeholder="např. 8/8/8/4k3/8/8/8/R3K3 w - - 0 1" aria-label="Pozice FEN"></div>' +
    '<div class="hlab" id="hColL">' + (W === 'kid' ? 'Za jakou barvu?' : 'Barva') + '</div><div class="hseg" id="hCol"><button data-c="w">⚪ Bílé</button><button data-c="b">⚫ Černé</button><button data-c="r">🎲 Náhodně</button></div>' +
    (W === 'kid' ? kidHtml() : '') +
    (W === 'adult' ? '<label class="small hchk"><input type="checkbox" id="hDanger"' + (p.dangerA ? ' checked' : '') + '> Zvýrazňovat moje ohrožené figury</label>' : '') +
    '<button class="btn pri hgo" id="hGo">' + (W === 'kid' ? '▶️ Hrajeme!' : 'Začít partii') + '</button>' +
    '<p class="small muted" style="margin-top:10px">' + (W === 'kid' ? 'Tip: zapni nahoře Živého trenéra. Bude si s dítětem povídat, hecovat ho a ukazovat na šachovnici.' : 'Se zapnutým Živým trenérem si můžeš během partie povídat. Trenér je tvůj soupeř, hecuje tě a po partii udělá rozbor.') + '</p>';
  const st = starts.find(s => s.id === sel);
  if (!S.started) { let pv = C.start(); try { pv = st.fen ? C.fromFen(st.fen) : st.pos ? st.pos() : st.last && S.lastPos ? S.lastPos.pos : pv; } catch (e) {} board.set({ pos: pv, orient: st.side || (p.color === 'b' ? 'b' : 'w'), last: null, shapes: (st.balls || []).map(q => ({ type: 'square', sq: C.sqIdx(q), color: 'g' })), interactive: false }); if (st.balls) sec.querySelectorAll('#hBoard .sq.hl-g').forEach(e => e.insertAdjacentHTML('beforeend', '<span class="ball">💎</span>')); }
  $('#hStText').textContent = st.text || '';
  $('#hFenW').hidden = !st.fenInput; if (st.fenInput) $('#hFen').value = p.fen || '';
  const fixed = st.side; $('#hCol').hidden = $('#hColL').hidden = !!fixed;
  $('#hCol').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === (p.color || 'w')));
  if (st.last) $('#hStText').textContent = S.lastPos ? 'Naposledy: ' + S.lastPos.title + '.' : 'Zatím žádná pozice. Otevři nejdřív partii, zahájení nebo hádanku a pak se vrať.';
  sec.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { p.who = b.dataset.who; A.save(); applyKid(); renderSetup(); });
  sec.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { p.level[W] = b.dataset.lv; A.save(); renderSetup(); });
  sec.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { p.start = p.start || {}; p.start[W] = b.dataset.st; A.save(); renderSetup(); });
  $('#hCol').querySelectorAll('button').forEach(b => b.onclick = () => { p.color = b.dataset.c; A.save(); renderSetup(); });
  if ($('#hDanger')) $('#hDanger').onchange = e => { p.dangerA = e.target.checked; A.save(); };
  $('#hGo').onclick = () => {
    if (st.fenInput) { p.fen = $('#hFen').value.trim(); A.save(); }
    begin(st);
  };
}
function applyKid() { sec.classList.toggle('kid', kid()); }

function begin(st) {
  const p = P(); let pos = C.start();
  try {
    if (st.fen) pos = C.fromFen(st.fen);
    else if (st.pos) pos = st.pos();
    else if (st.last) { if (!S.lastPos) { A.toast('Zatím nemám žádnou pozici z jiné záložky.'); return; } pos = S.lastPos.pos; }
    else if (st.none) { location.hash = '#profil'; return; }
    else if (st.fenInput) { pos = C.fromFen(p.fen); if (!pos.b.includes('wK') || !pos.b.includes('bK')) throw 0; }
  } catch (e) { A.toast('Tahle pozice nejde načíst. Zkontroluj FEN.'); return; }
  if (!C.legal(pos).length) { A.toast('V téhle pozici už se nedá táhnout.'); return; }
  const side = st.side || (p.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : p.color || 'w');
  Object.assign(S, { pos, hist: [], side, orient: side, over: false, thinking: false, started: true, start: st, evals: [], stars: 0, reps: {}, events: [], msg: '', cls: '', hint: null, danger: kid() || !!p.dangerA, lastEval: null });
  S.reps[key(pos)] = 1; S.balls = st.lesson ? st.balls.slice() : null; S.lmoves = 0;
  if (st.lesson) { S.msg = st.text + ' Pokladů: ' + S.balls.length + '. Zvládneš to na ' + st.par + ' tahy?'; S.danger = false; event('Začala lekce „' + st.name + '“ pro dítě: ' + st.text + ' Dítě má figurou posbírat poklady na polích ' + st.balls.join(', ') + '. Povzbuzuj ho a vysvětli, jak figura chodí. Ukazuj poklady na šachovnici.', true); renderSetup(); render(); return; }
  S.msg = kid() ? (side === pos.turn ? 'Začínáš ty! Klepni na figuru a pak tam, kam má jít.' : 'Začínám já, moment…') : 'Hraješ za ' + (side === 'w' ? 'bílé' : 'černé') + '. Hodně štěstí.';
  event('Začala nová hra: ' + st.name + ', žák hraje za ' + (side === 'w' ? 'bílé' : 'černé') + ', soupeř ' + level().name + '.', true);
  renderSetup(); render(); maybeEngine();
}
const key = p => C.fen(p);

/* ---------- rules ---------- */
function result() {
  const p = S.pos, ms = C.legal(p), last = S.hist[S.hist.length - 1];
  if (!ms.length) return C.inCheck(p, p.turn) ? { win: p.turn === S.side ? 'engine' : 'user', why: 'mat' } : { win: 'draw', why: 'pat' };
  if (S.start && S.start.goal === 'promote' && last && last.san.includes('=')) return { win: last.by === S.side ? 'user' : 'engine', why: 'proměna' };
  const pcs = p.b.filter(Boolean);
  if (pcs.every(x => x[1] === 'K' || ((x[1] === 'N' || x[1] === 'B') && pcs.length === 3))) return { win: 'draw', why: 'nedostatek materiálu' };
  if (S.reps[key(p)] >= 3) return { win: 'draw', why: 'trojí opakování' };
  return null;
}
function finish(r) {
  S.over = true; const k = kid(), st = P().stats, id = level().id;
  st[id] = st[id] || { w: 0, d: 0, l: 0 }; st[id][r.win === 'user' ? 'w' : r.win === 'draw' ? 'd' : 'l']++; A.save();
  if (k) {
    const K = kidP(); K.stars = (K.stars || 0) + S.stars;
    if (r.win === 'user') { K.wins[id] = (K.wins[id] || 0) + 1; award('w-' + id); if (r.why === 'mat') award('mate'); if (S.start && S.start.sticker) award(S.start.sticker); const tw = Object.values(K.wins).reduce((a, b) => a + b, 0); if (tw >= 3) award('wins3'); if (tw >= 10) award('wins10'); }
    if (K.stars >= 20) award('stars20'); A.save();
  }
  if (r.win === 'user') { S.cls = 'fb-ok'; S.msg = k ? '🎉 VYHRÁL JSI! ' + (r.why === 'mat' ? 'Dal jsi mat!' : 'Tvůj pěšec došel až na konec!') + ' Jsi šachový šampion! 🏆' : 'Vyhrál jsi (' + r.why + '). Gratuluji!'; confetti(); }
  else if (r.win === 'draw') { S.cls = ''; S.msg = k ? 'Remíza! Nikdo nevyhrál, oba jsme byli skvělí. 🤝' : 'Remíza (' + r.why + ').'; }
  else { S.cls = 'fb-no'; S.msg = k ? 'Tentokrát jsem vyhrál já, ale hrál jsi moc dobře! 💪 Dáme odvetu?' : 'Prohrál jsi (' + r.why + ').'; }
  if (!k) { const bad = S.hist.filter(h => h.by === S.side && h.loss >= 150); if (bad.length) S.msg += ' Největší chyby: ' + bad.slice(0, 3).map(h => h.no + h.san).join(', ') + '.'; }
  if (S.start && S.start.onDone) { try { S.start.onDone(r); } catch (e) {} }
  event('KONEC HRY: ' + S.msg + (k ? ' Pochval dítě a zeptej se, jestli si dá odvetu.' : ' Udělej krátký rozbor: 1–2 klíčové momenty, ukaž je na šachovnici.'), true);
  render();
}

/* ---------- engine move with strength ---------- */
async function chooseMove(pos) {
  const L = level(), ms = C.legal(pos);
  if (Math.random() < L.rnd) {
    /* "kid" randomness still likes to grab a free piece now and then */
    const caps = ms.filter(m => pos.b[m.to]);
    if (caps.length && Math.random() < 0.5) return { m: caps[Math.floor(Math.random() * caps.length)] };
    return { m: ms[Math.floor(Math.random() * ms.length)] };
  }
  const r = await window.Engine.analyse(pos, { depth: L.depth, multipv: Math.min(L.mpv, ms.length), fallbackDepth: Math.min(3, Math.max(1, L.depth >> 2)) });
  const lines = r.lines.filter(l => l && l.pv && l.pv[0]);
  if (!lines.length) return { m: ms[0] };
  const best = lines[0].score, w = lines.map(l => Math.exp(-Math.max(0, best - l.score) / L.temp));
  let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  while (i < w.length - 1 && (x -= w[i]) > 0) i++;
  return { m: C.fromUci(pos, lines[i].pv[0]) || C.fromUci(pos, lines[0].pv[0]), score: lines[0].score };
}
async function maybeEngine() {
  if (S.over || S.pos.turn === S.side) return;
  S.thinking = true; render();
  const pos = S.pos, t0 = Date.now();
  const r = await chooseMove(pos);
  const wait = (kid() ? 900 : 250) - (Date.now() - t0); if (wait > 0) await new Promise(x => setTimeout(x, wait));
  S.thinking = false;
  if (S.pos !== pos || S.over) return;
  const cap = pos.b[r.m.to];
  play(r.m);
  /* rate the user's previous move only after the reply, so the engine answers without waiting for it */
  if (S.pendRate) { const ph = S.pendRate; S.pendRate = null; setTimeout(() => rate(ph), 0); }
  const san = S.hist[S.hist.length - 1].san, chk = C.inCheck(S.pos, S.pos.turn);
  if (kid()) {
    const said = cap ? say(SAY.iTake(cap[1])) : chk ? say(SAY.iCheck) : Math.random() < 0.3 ? say(SAY.tease) : null;
    if (said) bubble(said);
    event('Soupeř (ty) zahrál ' + san + ' (' + NAME[S.pos.b[r.m.to][1]] + ' na ' + C.sqName(r.m.to) + ')' + (cap ? ' a sebral ' + ACC[cap[1]] : '') + (chk ? ', šach' : '') + '. ' + intent(r.m) +
      (cap ? ' Nahlas se škodolibě zaraduj, vytahuj se, ale ať to dítě nezamrzí.' : chk ? ' Řekni nahlas s napětím, že je to šach.' : ' Klidně si u toho rýpni nebo hecuj.') +
      (said ? ' Na obrazovce se ukázala bublina „' + said + '“, neopakuj ji doslova.' : '') + ' Vysvětli dítěti jednoduše, co jsi tím tahem zamýšlel, a ukaž to na šachovnici.', !!(cap || chk) || Math.random() < 0.6);
  } else {
    event('Soupeř (ty) zahrál ' + san + (cap ? ' (bere ' + ACC[cap[1]] + ')' : '') + (chk ? ', šach' : '') + '.', false);
  }
  const res = result(); if (res) return finish(res);
  render();
}
const pick = a => a[Math.floor(Math.random() * a.length)];
/* kid phrases: never the same line twice in a row of ~40 */
const usedSay = [];
function say(a) { const f = a.filter(x => !usedSay.includes(x)), b = f.length ? f : a, r = pick(b); usedSay.push(r); if (usedSay.length > 40) usedSay.shift(); return r; }
const SAY = {
  iTake: t => {
    const x = ACC[t], q = t === 'Q';
    return (q ? ['Tvoje dáma je moje! Tohle si zarámuju. 🖼️', 'Dáma! Ta mi bude slušet. 👑😎', 'A je po dámě. Teď to bude těžké, co? 😈', 'Dámu beru! Tohle je můj nejlepší den. 🥳'] : [
      'Ham! ' + x[0].toUpperCase() + x.slice(1) + ' beru. 😋', 'Děkuju za dárek! Tohle si nechám. 🎁', 'Nikdo to nehlídal, tak jsem si to vzal. Logické, ne? 😏',
      'Cvak! A je pryč. Kdo hlídá ty další? 😈', 'Beru si ' + x + '. Schválně, co mi nabídneš příště. 😎', 'To bylo snadné. Příště mi to tak lehce nedávej! 😜',
      'Sbírám tvoje figury jako známky do alba. 📒', 'Mám ' + x + '! Moje sbírka roste. 🧺', 'Takhle se to dělá! 😎 Vidíš, kdo to byl?',
      'Hop a je to moje! Pirát si bere kořist. 🏴‍☠️', 'Kdo nehlídá, ten přichází o figury. Stará šachová moudrost. 🧙', 'Tohle byla past a ty jsi do ní vlezl. 🪤']);
  },
  iCheck: ['Šach! Král musí pryč, a rychle! 😮', 'Šach! Kam teď s králem? 🤔', 'Ťuk ťuk, šach! Je král doma? 🚪', 'Šach! Zachráníš ho, nebo už můžu slavit? 🎉',
    'Šach! Tvůj král se začíná potit. 😅', 'Šach! Rychle, schovej ho! 🏃', 'Šach! Tohle jsi nečekal, co? 😏', 'Šach! Král má návštěvu a moc ji nechce. 👀'],
  tease: ['Mám plán. Tajný. Velmi tajný. 🤫', 'Tak co, už se bojíš? 😎', 'Vsadím se, že tohle nečekáš. 😼', 'Hlídej si krále, jdu si pro něj. 👀',
    'Tenhle tah mi poradila sova. A ta je moudrá! 🦉', 'Schválně, jestli uhodneš, co chystám. 🤔', 'Teď jsi na řadě ty. Žádný stres… 😈',
    'Mám pocit, že dneska vyhraju. Silný pocit. 😏', 'Hmm, kam s tím vším… Tak sem! 😄', 'Tenhle tah je chytřejší, než vypadá. 🧠',
    'Jsem jako drak, pomalu se blížím. 🐉', 'Tvůj tah, šampione. Ukaž, co umíš! 💪', 'Psst, nedívej se tam, kde nic není. Nebo jo? 😜'],
  youTake: t => {
    const x = ACC[t];
    return (t === 'Q' ? ['MOJE DÁMA! To je katastrofa! 😭', 'Ne! Dámu ne! Já to nevydržím! 😱', 'Dámu?! To je ta nejhorší zpráva dne! 🙈', 'Moje královna! Kdo mi teď bude vařit? 🍲😭'] : [
      'Cože?! Ty jsi mi vzal ' + x + '! 😱', 'To snad není pravda! 😱', 'Au! To bolelo. Tohle si zapamatuju. 😤', 'No počkej! To ti jen tak neprojde! 😠',
      'Kdo tě tohle naučil? Přiznej se! 😳', 'To je loupež za bílého dne! 🚨', 'Hm, to jsem tam nechal schválně. Opravdu! 😅', 'Vrať mi to! Hned! …Ne? 😩',
      'Já se snad rozpláču. 😭', 'Ty jsi zloděj figur! A to šikovný. 🦹', 'Proč jsem to jen nehlídal… 🤦', 'Jak jsi to viděl? Máš snad oči vzadu? 👀']);
  },
  good: ['Hm, dobrý tah. To se mi vůbec nelíbí. 😒⭐', 'Výborně, tohle bych zahrál taky. ⭐', 'Ty jsi snad trénoval potají! ⭐', 'Silný tah! Začínám se trochu bát. 😬⭐',
    'No tohle! Kde bereš tolik nápadů? ⭐', 'Přesně tak by to zahrál velmistr. 🎩⭐', 'Tenhle tah mi kazí plány. Fuj. 😤⭐', 'Chytré. Až moc chytré. 🧐⭐',
    'Tak to jsi mě dostal. Dobrý tah! ⭐', 'Wow. Mám zavolat posily? 📞⭐'],
  bad: ['Hmm, ten tah jsi myslel vážně? 🤨', 'Za ten poslední tah ti děkuju. Moc. 😏', 'Tvůj tah se mi líbil. Tobě se asi bude líbit méně. 😁',
    'Ouha. Tohle ti oplatím, uvidíš. 😈', 'Nezapomněl jsi na něco hlídat? 🤔', 'Přesně na tohle jsem čekal! 😏', 'Tak tohle byl tah do neznáma. 🌫️',
    'Hups. Tohle ti asi ujelo, co? 😅'],
  think: ['Hmm, přemýšlím… 🤔', 'Počítám, počítám… 🧮', 'Ticho, vymýšlím past… 🤫', 'Moment, tohle je těžké… 😬', 'Kam jen skočit… 🤔', 'Vařím plán… 🍲', 'Ještě moment, hledám slabinu… 🔍'],
  ball: n => n ? ['Mám! 💎 Ještě ' + n + '!', 'Trefa! Zbývá ' + n + '. 💎', 'Další poklad je tvůj! 💎', 'Bez chyby! 💎 Ještě ' + n + '.'] : ['Všechny poklady posbírány! 🏆', 'Truhla je plná! 🏆'],
  undo: ['Vráceno. Tak znovu a líp! 🙂', 'Dobře, beru zpátky. Ale jen jednou! 😜', 'Stroj času zapnut. ⏪ Zkus něco lepšího.', 'Vráceno. Ten předchozí tah stejně nebyl nic moc. 😏'],
  noDraw: ['Remízu? Kdepak, teď se teprve rozjíždím! 😄', 'Ne ne, chci vyhrát! 😤', 'Remíza? Bojíš se, co? 😏', 'Kdepak, tuhle partii dohrajeme! 💪'],
  hint: ['Co třeba tahle šipka? 💡', 'Psst, tady je nápad. 💡', 'Nápověda dorazila. Ale já ji neviděl! 🙈💡', 'Zkus tohle. A nikomu to neříkej. 🤫💡']
};
/* what the engine's move is aiming at, in words the coach can retell */
function intent(m) {
  const p = S.pos, me = S.side, q = p.b[m.to], out = [];
  for (let t = 0; t < 64; t++) { const x = p.b[t]; if (x && x[0] === me && x[1] !== 'K' && C.attackers(p, t, q[0]).includes(m.to)) out.push(ACC[x[1]] + ' na ' + C.sqName(t)); }
  const cen = [27, 28, 35, 36].includes(m.to);
  return (out.length ? 'Tvůj tah napadá žákovu figuru: ' + out.join(', ') + '.' : '') + (cen ? ' Figura obsadila střed.' : '') + (q[1] === 'K' && Math.abs(m.to - m.from) === 2 ? ' Byla to rošáda.' : '');
}

function play(m) {
  const by = S.pos.turn, san = C.san(S.pos, m), no = Math.floor(S.hist.length / 2) + 1;
  S.hist.push({ pos: S.pos, san, by, move: m, no: (by === 'w' ? (S.hist.length >> 1) + 1 + '.' : (S.hist.length >> 1) + 1 + '…') });
  S.pos = C.apply(S.pos, m); S.reps[key(S.pos)] = (S.reps[key(S.pos)] || 0) + 1; S.hint = null;
  void no;
}
/* rate the user's move in the background (adult: blunder marks; kid: praise / gentle warning) */
async function rate(h) {
  if (!window.Engine || window.Engine.status.kind !== 'stockfish') return;
  const before = await window.Engine.analyse(h.pos, { depth: 10 }), after = await window.Engine.analyse(C.apply(h.pos, h.move), { depth: 10 });
  if (!before.lines.length) return;
  const b = before.lines[0].score, a = after.lines.length ? -after.lines[0].score : (after.terminal === 'mate' ? 100000 : 0);
  h.loss = Math.max(0, Math.min(2000, b - a)); h.best = C.fromUci(h.pos, before.lines[0].pv[0]);
  if (!kid() && h.loss >= 150) { event('Žák zahrál ' + h.no + h.san + ', to byla chyba (ztráta ' + (h.loss / 100).toFixed(1) + ' pěšce). Lepší bylo ' + (h.best ? C.san(h.pos, h.best) : '?') + '. Rýpni si a zeptej se ho, jestli vidí proč. Nejlepší tah zatím neprozrazuj.', true); }
  if (kid() && h === S.hist[S.hist.length - 2]) {
    /* comment on the child's move: praise, a gentle jab, or now and then just a remark; don't overwrite a fresh bubble */
    const fresh = Date.now() - bubAt < 2500;
    if (h.loss <= 20 && Math.random() < 0.45) { if (!fresh) bubble(say(SAY.good)); S.stars++; event('Žák zahrál výborný tah ' + h.san + '. Vtipně ho ohodnoť, klidně s předstíranou obavou, a pochval ho svými slovy.', true); render(); }
    else if (h.loss >= 200) { if (!fresh) bubble(say(SAY.bad)); event('Žák zahrál slabý tah ' + h.san + ' (ztráta asi ' + Math.round(h.loss / 100) + ' pěšců). Lepší bylo ' + (h.best ? C.san(h.pos, h.best) : '?') + '. Vtipně si rýpni a naznač, na co si měl dát pozor, ukaž to na šachovnici. Pak ho povzbuď.', true); }
    else if (Math.random() < 0.2) event('Krátce a vtipně glosuj žákův tah ' + h.san + ' (jednou větou, originálně).', true);
  }
  render();
}

function userMove(m) {
  if (S.balls && !S.over) return lessonMove(m);
  if (S.over || S.thinking || S.pos.turn !== S.side) return;
  const cap = S.pos.b[m.to];
  play(m); const h = S.hist[S.hist.length - 1];
  const said = kid() && cap ? say(SAY.youTake(cap[1])) : null;
  if (said) { S.stars++; bubble(said); }
  event('Žák zahrál ' + h.no + h.san + (cap ? ' a sebral ' + ACC[cap[1]] : '') + '.' + (said ? ' Nahlas se zděs nebo vtipně rozčil, svými slovy (bublina na obrazovce: „' + said + '“, neopakuj ji doslova).' : ''), kid() && !!cap);
  S.pendRate = h;
  const res = result(); if (res) { render(); return finish(res); }
  render(); maybeEngine();
}

/* ---------- kid lessons: collect the balls ---------- */
function lessonMove(m) {
  const st = S.start; play(m); S.lmoves++;
  S.pos = Object.assign({}, S.pos, { turn: 'w', ep: -1, castle: '' });
  const sq = C.sqName(m.to), i = S.balls.indexOf(sq);
  if (i >= 0) { S.balls.splice(i, 1); S.stars++; bubble(say(SAY.ball(S.balls.length))); event('Dítě sebralo poklad na ' + sq + (S.balls.length ? ', zbývá ' + S.balls.length + '.' : ', všechny poklady sebrány za ' + S.lmoves + ' tahů!'), true); }
  if (!S.balls.length) {
    S.over = true; const stars = S.lmoves <= st.par ? 3 : S.lmoves <= st.par + 2 ? 2 : 1;
    const K = kidP(); K.lessons[st.id] = Math.max(K.lessons[st.id] || 0, stars); A.save();
    award(st.sticker);
    S.cls = 'fb-ok'; S.msg = '🏆 Hotovo za ' + S.lmoves + ' ' + (S.lmoves < 5 ? 'tahy' : 'tahů') + '! ' + '⭐'.repeat(stars) + (stars < 3 ? ' Zkus to na ' + st.par + ' tahy pro tři hvězdy!' : ' Tři hvězdy, mistrovský výkon!');
    confetti();
  }
  render();
}
function kidP() { const p = P(); p.kid = p.kid || { stickers: {}, wins: {}, lessons: {}, stars: 0 }; return p.kid; }
const STICKERS = [
  ['l-rook', '🏰', 'Věž'], ['l-bishop', '🎯', 'Střelec'], ['l-knight', '🐴', 'Jezdec'], ['l-queen', '👑', 'Dáma'], ['l-king', '🤴', 'Král'], ['l-pawn', '🪖', 'Pěšec'],
  ['w-k1', '🐭', 'Porazil Myš'], ['w-k2', '🐰', 'Porazil Zajíce'], ['w-k3', '🦊', 'Porazil Lišku'], ['w-k4', '🦉', 'Porazil Sovu'],
  ['mate', '♚', 'První mat'], ['pawnwar', '⚔️', 'Vyhraná pěšcová válka'], ['wins3', '🔥', '3 výhry'], ['wins10', '🏆', '10 výher'], ['stars20', '🌟', '20 hvězd']
];
function award(id) {
  const K = kidP(); if (!id || K.stickers[id]) return;
  K.stickers[id] = A.todayKey(); A.save();
  const s = STICKERS.find(x => x[0] === id); if (s) setTimeout(() => { bubble('Nová samolepka do alba: ' + s[1] + ' ' + s[2] + '!'); A.toast('Nová samolepka: ' + s[1] + ' ' + s[2]); }, 1500);
}
function kidHtml() {
  const K = kidP(), wins = K.wins || {};
  const map = LEVELS.kid.map((l, i) => '<div class="kmap' + ((wins[l.id] || 0) ? ' done' : '') + '"><span>' + l.name.split(' ')[0] + '</span><small>' + (wins[l.id] ? '✓ ' + wins[l.id] + '×' : i && !(wins[LEVELS.kid[i - 1].id]) ? 'nejdřív ' + LEVELS.kid[i - 1].name.split(' ')[1] : 'zkus to!') + '</small></div>').join('<i>→</i>');
  const got = Object.keys(K.stickers || {}).length;
  return '<div class="hlab">🗺️ Cesta šampiona</div><div class="kpath">' + map + '</div>' +
    '<div class="hlab">📒 Album samolepek (' + got + ' / ' + STICKERS.length + ')</div><div class="kalb">' + STICKERS.map(x => '<div class="' + (K.stickers[x[0]] ? 'on' : '') + '" title="' + esc(x[2]) + '"><span>' + (K.stickers[x[0]] ? x[1] : '❔') + '</span><small>' + esc(x[2]) + '</small></div>').join('') + '</div>';
}

/* ---------- visuals ---------- */
function dangerShapes() {
  if (!S.danger || S.over || S.pos.turn !== S.side) return [];
  const p = S.pos, me = S.side, op = me === 'w' ? 'b' : 'w', out = [];
  for (let s = 0; s < 64; s++) {
    const q = p.b[s]; if (!q || q[0] !== me || q[1] === 'K') continue;
    const att = C.attackers(p, s, op); if (!att.length) continue;
    const def = C.attackers(p, s, me), cheap = att.some(a => V[p.b[a][1]] < V[q[1]]);
    if (!def.length || cheap) out.push({ type: 'square', sq: s, color: 'r' });
  }
  return out;
}
let bubT = 0, bubAt = 0;
function bubble(t) { bubAt = Date.now(); const b = $('#hBub'); b.textContent = t; b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); clearTimeout(bubT); bubT = setTimeout(() => { b.hidden = true; }, 4200); }
function confetti() {
  const box = document.createElement('div'); box.className = 'hconf'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 40; i++) { const s = document.createElement('i'); s.textContent = pick(['🎉', '⭐', '🏆', '✨', '🎈']); s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * 0.8 + 's'; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3500);
}
function render() {
  applyKid();
  if (!S.started) { renderSetup(); $('#hTop').textContent = 'Tréninková hra'; $('#hInfo').textContent = ''; return; }
  const last = S.hist[S.hist.length - 1], k = kid(), L = level();
  const sh = S.balls ? S.balls.map(q => ({ type: 'square', sq: C.sqIdx(q), color: 'g' })) : S.hint ? [{ type: 'arrow', from: S.hint.from, to: S.hint.to, color: 'g' }] : dangerShapes();
  board.set({ pos: S.pos, orient: S.orient, last: last ? last.move : null, shapes: sh, interactive: !S.over && !S.thinking && S.pos.turn === S.side });
  if (S.balls) sec.querySelectorAll('#hBoard .sq.hl-g').forEach(e => e.insertAdjacentHTML('beforeend', '<span class="ball">💎</span>'));
  $('#hTop').textContent = (k ? 'Hraješ proti: ' : 'Soupeř: ') + L.name;
  $('#hInfo').textContent = S.balls ? '💎 ' + S.balls.length + ' · tahů ' + S.lmoves : k ? '⭐ ' + S.stars : 'tah ' + (S.hist.length >> 1);
  if (S.balls) $('#hTop').textContent = 'Lekce: ' + S.start.name;
  const goal = !k && !S.over && S.start && S.start.id === 'plan' && S.start.text ? '🎯 ' + S.start.text + ' ' : '';
  const turnMsg = S.over ? S.msg : goal + (S.thinking ? (k ? pick(SAY.think) : 'Soupeř přemýšlí…') : S.msg || (k ? 'Jsi na tahu! 😊' : 'Jsi na tahu.'));
  S.msg = S.over ? S.msg : '';
  const engKind = window.Engine.status.kind;
  $('#hPane').innerHTML = '<p class="note ' + S.cls + (k ? ' big' : '') + '" style="font-weight:400">' + esc(turnMsg) + '</p>' +
    (k ? '' : '<div class="moves" style="max-height:140px">' + S.hist.map(h => (h.by === 'w' ? '<b>' + h.no + '</b> ' : '') + '<span' + (h.by === S.side && h.loss >= 150 ? ' class="hbad" title="chyba"' : h.by === S.side && h.loss >= 60 ? ' class="hdub" title="nepřesnost"' : '') + '>' + esc(A.fig ? A.fig(h.san) : h.san) + (h.by === S.side && h.loss >= 150 ? '??' : h.by === S.side && h.loss >= 60 ? '?!' : '') + '</span>').join(' ') + '</div>') +
    '<div class="row" style="margin-top:10px">' + (S.over ? '<button class="btn pri" id="hAgain">' + (k ? '🔁 Odveta!' : 'Odveta') + '</button><button class="btn" id="hSet">' + (k ? '⚙️ Jiná hra' : 'Změnit nastavení') + '</button>' :
      '<button class="btn" id="hDraw">' + (k ? '🤝 Remíza?' : 'Nabídnout remízu') + '</button><button class="btn" id="hResign">' + (k ? '🏳️ Vzdávám' : 'Vzdát') + '</button>' + (k ? '<label class="small hchk"><input type="checkbox" id="hDang"' + (S.danger ? ' checked' : '') + '> 🛡️ Ukazovat ohrožené figury</label>' : '')) + '</div>' +
    (engKind !== 'stockfish' ? '<p class="small muted">' + (engKind === 'loading' ? 'Načítám Stockfish…' : 'Stockfish se nenačetl, soupeř hraje jednodušším enginem.') + '</p>' : '');
  if (S.over) { $('#hAgain').onclick = () => begin(S.start); $('#hSet').onclick = () => { S.started = false; render(); }; }
  else {
    $('#hResign').onclick = () => finish({ win: 'engine', why: 'vzdáno' });
    $('#hDraw').onclick = async () => {
      const r = await window.Engine.analyse(S.pos, { depth: 8 }); const sc = r.lines.length ? (S.pos.turn === S.side ? -r.lines[0].score : r.lines[0].score) : 0;
      if (sc < (k ? 300 : 60) && (k || S.hist.length >= 30)) finish({ win: 'draw', why: 'dohoda' });
      else { bubble(k ? say(SAY.noDraw) : 'Soupeř remízu odmítl.'); event('Žák nabídl remízu, odmítl jsi ji. Rýpni si.', true); }
    };
    if ($('#hDang')) $('#hDang').onchange = e => { S.danger = e.target.checked; render(); };
  }
}
$('#hUndo').onclick = () => {
  if (S.balls) { begin(S.start); return; }
  if (S.thinking || !S.hist.length) return;
  do { const h = S.hist.pop(); S.reps[key(S.pos)]--; S.pos = h.pos; } while (S.hist.length && S.pos.turn !== S.side);
  S.over = false; S.cls = ''; S.msg = kid() ? say(SAY.undo) : 'Tah vrácen.'; event('Žák vzal tah zpět.', false); render(); maybeEngine();
};
$('#hHint').onclick = async () => {
  if (S.balls) { bubble('Podívej se, kam figura umí: klepni na ni a uvidíš tečky. 💡'); return; }
  if (!S.started || S.over || S.thinking || S.pos.turn !== S.side) return;
  const r = await window.Engine.analyse(S.pos, { depth: kid() ? 8 : 12 }); if (!r.lines.length) return;
  const m = C.fromUci(S.pos, r.lines[0].pv[0]); if (!m) return;
  S.hint = m; render(); if (kid()) bubble(say(SAY.hint));
  event('Žák si vzal nápovědu: zelená šipka ukazuje ' + C.san(S.pos, m) + '.', kid());
};
$('#hFlip').onclick = () => { S.orient = S.orient === 'w' ? 'b' : 'w'; render(); };
$('#hNew').onclick = () => { S.started = false; S.over = false; render(); };
window.addEventListener('engine-status', () => { if (sec.classList.contains('on')) render(); });

const st = document.createElement('style');
st.textContent = '.hseg{display:flex;gap:6px;margin:6px 0 10px}.hseg button,.hlev button{flex:1;min-height:44px;border:1px solid var(--line);border-radius:6px;background:var(--panel);font:inherit;font-weight:600;cursor:pointer;color:var(--ink)}' +
  '.hseg button.on,.hlev button.on{background:var(--ink);color:var(--panel);border-color:var(--ink)}.hlev{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin:6px 0 8px}.hlev button{padding:8px 10px;text-align:left;font-size:14px}.hlev button small{display:block;font-weight:400;opacity:.8;font-size:12px}' +
  '.hgrp{grid-column:1/-1;font-size:13px;color:var(--muted);margin-top:6px}.hlab{font-weight:700;margin-top:10px;font-size:14px}.hgo{width:100%;min-height:48px;margin-top:12px;font-size:17px}.hchk{display:flex;gap:6px;align-items:center;margin-top:8px}.hbad{color:var(--red);font-weight:700}.hdub{color:#b7791f}' +
  '.gv>div:first-child{position:relative}.hbub{position:absolute;left:6%;right:6%;top:0;z-index:30;box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;background:#fff8d6;color:#3b2f00;border:2px solid #f2c94c;border-radius:14px;padding:8px 14px;margin:0 0 8px;font-size:17px;font-weight:600}.hbub.pop{animation:hpop .35s ease-out}@keyframes hpop{0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}}' +
  '.kid .note.big{font-size:20px;font-weight:600!important;border-left-color:#f2c94c}.kid .pl{font-size:18px}.kid .ctl button{font-size:17px}.kid #hSetup h3::after{content:" 🎈"}' +
  '.ball{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:min(5vw,34px);pointer-events:none}.kpath{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:6px 0}.kpath i{font-style:normal;color:var(--muted)}.kmap{border:1px solid var(--line);border-radius:10px;padding:4px 8px;text-align:center;min-width:60px}.kmap span{font-size:24px;display:block}.kmap small{font-size:11px;color:var(--muted)}.kmap.done{border-color:var(--green);background:#eef6e4}.kalb{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;margin:6px 0 4px}.kalb div{border:1px dashed var(--line);border-radius:8px;text-align:center;padding:4px;opacity:.55}.kalb div.on{opacity:1;border-style:solid;border-color:#f2c94c;background:#fff8d6}.kalb span{font-size:26px;display:block}.kalb small{font-size:10px;line-height:1.1;display:block;color:#555}' +
  '.hconf{position:fixed;inset:0;pointer-events:none;z-index:99;overflow:hidden}.hconf i{position:absolute;top:-40px;font-style:normal;font-size:28px;animation:hfall 2.6s linear forwards}@keyframes hfall{to{transform:translateY(110vh) rotate(540deg)}}' +
  '@media (prefers-reduced-motion:reduce){.hconf{display:none}}';
document.head.appendChild(st);

window.APPVIEWS.hra = { render: () => { window.Engine.boot(); render(); },
  /* used by the training plan: start a position with a given strength and a callback when the game ends */
  startCustom: st => { const p = P(); p.who = 'adult'; if (st.level) p.level.adult = st.level; applyKid(); A.save();
    let fen = st.fen; if (!fen && st.moves) fen = C.fen(line(st.moves)); if (fen && fen.trim().split(/\s+/).length === 4) fen += ' 0 1';
    const base = st.start ? startsFor('adult').find(x => x.id === st.start) : null;
    const o = Object.assign({}, base || {}, { id: 'plan', name: st.name || (base && base.name) || 'Pozice z plánu', side: st.side || (base && base.side), text: st.text || (base && base.text) || '', onDone: st.onDone });
    if (fen) o.fen = fen;
    location.hash = '#hra'; setTimeout(() => begin(o), 80); },
  startInfo: id => startsFor('adult').find(x => x.id === id) || null,
  convList: () => startsFor('adult').filter(x => String(x.id).startsWith('conv-')) };
}
