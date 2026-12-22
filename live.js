/* Živý hlasový trenér přes Gemini Live API (vlastní bezplatný klíč z Google AI Studio).
   Mikrofon -> PCM 16 kHz -> WebSocket; odpověď PCM 24 kHz se přehrává hned. Server sám pozná, kdy mluvíš,
   a když skočíš do řeči, přestane mluvit. Trenér čte pozici a kreslí na šachovnici přes function calling. */
{
const A = window.APP, C = A.C;
const WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
const PREFERRED = ['gemini-live-1', 'gemini-3.8-live', 'gemini-2.5-flash-native-audio-preview-09-2025', 'gemini-live-2.5-flash-preview', 'gemini-2.0-flash-live-001'];
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const today = () => A.todayKey();
const usage = () => { try { const u = JSON.parse(LS('live-usage') || '{}'); return u.d === today() ? u.s : 0; } catch (e) { return 0; } };
const addUsage = s => LS('live-usage', JSON.stringify({ d: today(), s: usage() + s }));

/* ---------- UI ---------- */
const panel = document.createElement('div'); panel.className = 'live card';
panel.innerHTML = '<h3>Živý trenér <small class="lst">hlasový rozhovor · verze 12</small></h3>' +
  '<div class="lkey"><p class="small muted" style="margin:0 0 6px">Potřebuje bezplatný klíč z <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>. Bez platební karty tě nic nestojí: po vyčerpání denního limitu se trenér jen pozastaví do zítřka. Klíč zůstane jen v tomto prohlížeči.</p>' +
  '<div class="in"><input type="password" class="kin" placeholder="Vlož API klíč (AIza… nebo AQ.…)" aria-label="API klíč Google AI Studio" autocomplete="off"><button class="btn ksave">Uložit</button></div></div>' +
  '<div class="lrun" hidden><div class="row"><button class="btn pri lgo">🎙︎ Začít mluvit</button><button class="btn lmute" hidden>Ztlumit mikrofon</button><button class="btn lwarm" title="Desetiminutová lekce s trenérem">🏋️ Rozcvička</button><button class="btn lkeych">Změnit klíč</button><button class="btn lqr">📱 Klíč do mobilu</button></div>' +
  '<div class="lqrbox" hidden><p class="small">Naskenuj kód fotoaparátem mobilu. Otevře se trenér a klíč se tam uloží. <b>Kód obsahuje tvůj klíč, nefoť ho a nikomu neukazuj.</b></p><div class="lqrimg"></div><button class="btn lqrx">Zavřít</button></div>' +
  '<label class="lmicw small muted" hidden>Mikrofon: <select class="lmic" aria-label="Vyber mikrofon"></select></label>' +
  '<div class="lmeter"><i></i></div><p class="lstat small muted" aria-live="polite"></p><div class="llog"></div></div><details class="ldiag small muted"><summary>Diagnostika</summary><pre></pre></details>';
const $ = s => panel.querySelector(s);
window.addEventListener('error', e => { try { diag('chyba: ' + e.message); } catch (x) {} });
const st = document.createElement('style');
st.textContent = '.live{padding:14px 16px}.live h3{font-size:18px;display:flex;gap:8px;align-items:baseline}.live h3 small{font-weight:400;font-size:13px;color:var(--muted)}' +
  '.live .in{display:flex;gap:6px}.live input{flex:1;min-height:44px;font:inherit;font-size:16px;padding:8px 12px;border:1px solid var(--line);border-radius:4px;background:var(--panel2);color:var(--ink)}' +
  '.live .lgo.on{background:var(--red);border-color:var(--red)}.lmeter{height:6px;background:var(--panel2);border-radius:3px;margin:10px 0 4px;overflow:hidden}.lmeter i{display:block;height:100%;width:0;background:var(--green);transition:width .08s}' +
  '.llog{display:flex;flex-direction:column;gap:6px;max-height:34vh;overflow:auto;margin-top:6px}.llog:empty{display:none}.llog div{font-size:14px;border-radius:8px;padding:6px 10px;max-width:92%;white-space:pre-wrap}.llog .u{align-self:flex-end;background:var(--sel)}.llog .a{align-self:flex-start;background:var(--panel2)}.ldiag{margin-top:8px}.ldiag pre{white-space:pre-wrap;font-size:12px;max-height:200px;overflow:auto}';
if (!window.claude) st.textContent += '.tut{display:none}';
st.textContent += '.lmicw{display:flex;gap:6px;align-items:center;margin-top:8px}.lmicw[hidden]{display:none}.lmic{flex:1;min-height:36px;font:inherit;font-size:14px;border:1px solid var(--line);border-radius:4px;background:var(--panel2);color:var(--ink)}';
st.textContent += '.lqrbox{margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:6px;background:#fff;color:#111}.lqrbox[hidden]{display:none}.lqrimg svg{width:min(260px,70vw);height:auto;display:block;margin:6px auto}';
document.head.appendChild(st);
const diag = t => { const pre = $('.ldiag pre'); pre.textContent = (new Date().toLocaleTimeString() + ' ' + t + '\n' + pre.textContent).slice(0, 4000); };
const status = t => { $('.lstat').textContent = t; diag('stav: ' + t); };
const SITE = 'https://ficavv.github.io/sachovy-trener/';
$('.lqr').onclick = () => {
  const k = LS('gemini-key'); if (!k || typeof qrcode !== 'function') return;
  const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : SITE;
  const q = qrcode(0, 'L'); q.addData(base + '#k=' + encodeURIComponent(k)); q.make();
  $('.lqrimg').innerHTML = q.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
  $('.lqrbox').hidden = false; clearTimeout(S.qrT); S.qrT = setTimeout(() => $('.lqrx').click(), 120000);
};
$('.lqrx').onclick = () => { $('.lqrbox').hidden = true; $('.lqrimg').innerHTML = ''; };
function showKey(on) { $('.lkey').hidden = !on; $('.lrun').hidden = on; }
showKey(!LS('gemini-key'));
if (window.KEY_FROM_QR) setTimeout(() => status('Klíč přenesen z počítače. Klepni na Začít mluvit.'), 0);
$('.ksave').onclick = () => { const k = $('.kin').value.trim(); if (!/^[\w.\-]{16,}$/.test(k)) { $('.kin').focus(); $('.lkey p').textContent = 'Tohle nevypadá jako klíč (' + k.length + ' znaků). Zkopíruj celý klíč z AI Studia bez mezer.'; return; } LS('gemini-key', k); $('.kin').value = ''; showKey(false); status('Klíč uložen. Klepni na Začít mluvit.'); };
$('.lkeych').onclick = () => { stop(); LS('gemini-key', null); LS('gemini-model', null); showKey(true); };

/* attach the panel to the tutor card of the visible view */
let curT = null;
function active() { return (window.TUTORS || []).find(t => t.host.offsetParent) || null; }
function place() {
  const t = active(); if (!t || t === curT) return;
  curT = t; (t.host.closest('.side') || t.host).prepend(panel);
  if (S.ws && S.ready) pushContext('Žák přešel do jiné části aplikace.');
}
setInterval(place, 600); window.addEventListener('hashchange', () => setTimeout(place, 50));

/* ---------- log ---------- */
let lastU = null, lastA = null;
function logLine(who, text, append) {
  const log = $('.llog');
  if (append && (who === 'u' ? lastU : lastA)) { const el = who === 'u' ? lastU : lastA; el.textContent += text; log.scrollTop = log.scrollHeight; return; }
  const d = document.createElement('div'); d.className = who; d.textContent = text; log.appendChild(d);
  while (log.children.length > 40) log.firstChild.remove();
  if (who === 'u') { lastU = d; lastA = null; } else { lastA = d; lastU = null; }
  log.scrollTop = log.scrollHeight;
}

/* ---------- audio ---------- */
const S = { ws: null, ready: false, mic: null, ctxIn: null, ctxOut: null, node: null, src: null, playAt: 0, playing: [], muted: false, handle: null, model: null, t0: 0, ctxKey: '', closing: false, retry: 0 };
const WORKLET = 'class P extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0;this.r=sampleRate/16000;this.acc=0}process(i){const x=i[0][0];if(!x)return true;for(let k=0;k<x.length;k++){this.acc+=1;if(this.acc>=this.r){this.acc-=this.r;this.b.push(x[k])}}if(this.b.length>=1600){const o=new Int16Array(this.b.length);let e=0;for(let k=0;k<this.b.length;k++){const v=Math.max(-1,Math.min(1,this.b[k]));o[k]=v*32767;e+=v*v}this.port.postMessage({pcm:o.buffer,lvl:Math.sqrt(e/this.b.length)},[o.buffer]);this.b=[]}return true}}registerProcessor("pcm16",P);';
const b64 = buf => { let s = '', a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
function playPcm(data) {
  const raw = atob(data), n = raw.length >> 1, ctx = S.ctxOut, f = new Float32Array(n);
  for (let i = 0; i < n; i++) { let v = raw.charCodeAt(2 * i) | (raw.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; f[i] = v / 32768; }
  const buf = ctx.createBuffer(1, n, 24000); buf.copyToChannel(f, 0);
  const s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination);
  const t = Math.max(ctx.currentTime + 0.03, S.playAt); s.start(t); S.playAt = t + buf.duration;
  S.playing.push(s); s.onended = () => { S.playing = S.playing.filter(x => x !== s); };
}
function flushPlayback() { for (const s of S.playing) { try { s.stop(); } catch (e) {} } S.playing = []; S.playAt = 0; }

/* ---------- chess helpers for tools ---------- */
function ctxNow() { const t = curT || active(); return t ? Object.assign({ board: t.board() }, t.getCtx()) : null; }
function walk(pos, moves) {
  let p = pos; const played = [], ms = [];
  for (const mv of (moves || []).slice(0, 16)) { const m = C.parseSan(p, String(mv)); if (!m) return { ok: false, played, illegal: mv, legalHere: C.legal(p).map(x => C.san(p, x)).slice(0, 40), ms, p }; played.push(C.san(p, m)); ms.push(m); p = C.apply(p, m); }
  return { ok: true, played, ms, p };
}
function describe(pos) {
  const names = { K: 'král', Q: 'dáma', R: 'věž', B: 'střelec', N: 'jezdec', P: 'pěšec' }, w = [], b = [];
  pos.b.forEach((k, s) => { if (k) (k[0] === 'w' ? w : b).push(names[k[1]] + ' ' + C.sqName(s)); });
  return { bily: w.join(', '), cerny: b.join(', ') };
}
let demoSnap = null;
const TOOLS = [
  { name: 'get_position', description: 'Vrátí aktuální pozici na šachovnici, kterou žák vidí: FEN, kdo je na tahu, rozmístění figur, tahy partie, název zahájení, komentář kurzu a legální tahy. Zavolej před každou odpovědí o konkrétní pozici a vždy, když žák řekne, že táhl nebo že se něco změnilo.' },
  { name: 'show_on_board', description: 'Nakreslí na šachovnici šipky a zvýrazní pole. Používej průběžně při vysvětlování, ideálně ve chvíli, kdy o daném místě mluvíš. Barvy: green = plán/dobrý tah, red = hrozba/slabina, blue = alternativa, yellow = klíčové pole. Nejvýš 8 tvarů, každé volání nahradí předchozí. Volej vždy dřív, než o daném místě začneš mluvit.', parameters: { type: 'object', properties: { arrows: { type: 'array', items: { type: 'object', properties: { from: { type: 'string' }, to: { type: 'string' }, color: { type: 'string' } }, required: ['from', 'to'] } }, squares: { type: 'array', items: { type: 'object', properties: { square: { type: 'string' }, color: { type: 'string' } }, required: ['square'] } } } } },
  { name: 'try_line', description: 'Ověří legalitu varianty v SAN (anglická písmena N,B,R,Q,K) od aktuální pozice. Každou konkrétní variantu, kterou chceš doporučit, nejdřív ověř.', parameters: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } }, required: ['moves'] } },
  { name: 'play_line', description: 'Přehraje variantu tah po tahu na šachovnici (asi 1 tah za sekundu), aby ji žák viděl. Tahy v SAN od aktuální pozice, nejvýš 10. Po skončení se šachovnice za 4 s vrátí na původní pozici.', parameters: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } }, required: ['moves'] } },
  { name: 'show_variation', description: 'Ukáže vedlejší variantu jako na Lichessu: od aktuální pozice ji přidá do stromu tahů a přehraje tah po tahu (asi 1 tah za sekundu). Varianta zůstane a žák ji může procházet šipkami. Používej vždy, když žák chce vidět, co by se stalo po jiném tahu („proč ne …?“, „co když …?“), nebo když ukazuješ konkrétní pokračování. Na plány a hrozby dál kresli šipky. Tahy v SAN od aktuální pozice, nejvýš 12, nejdřív je ověř přes try_line nebo engine_eval.', parameters: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } }, required: ['moves'] } },
  { name: 'open_section', description: 'Přepne aplikaci do jiné části. myslenky = otázka z myšlenek zahájení k zopakování, hadanka = taktická hádanka, koncovka = koncovka dne, hra = tréninková hra, zahajeni = repertoár, dnes = denní plán. Použij při rozcvičce nebo když o to žák požádá.', parameters: { type: 'object', properties: { section: { type: 'string', enum: ['myslenky', 'hadanka', 'koncovka', 'hra', 'zahajeni', 'dnes'] } }, required: ['section'] } },
  { name: 'make_move', description: 'Zahraje na šachovnici tah, který žák nadiktoval hlasem (třeba „jezdec ef tři“ = Nf3, „dáma bere há sedm“ = Qxh7, „malá rošáda“ = O-O). Tah zadej v SAN (anglická písmena N,B,R,Q,K). Je to totéž, jako kdyby žák táhl myší: v úloze to je jeho odpověď, v kandidátních tazích se zapíše jako kandidát, ve hře je to jeho tah. Nikdy netáhni za žáka bez jeho pokynu. Když tah není jasný nebo legální, zeptej se.', parameters: { type: 'object', properties: { move: { type: 'string' } }, required: ['move'] } },
  { name: 'press_button', description: 'Stiskne tlačítko v aktuální části aplikace podle jeho popisku (seznam je v get_position, pole tlacitka). Např. Vyhodnotit, Další, Odpovědět, Ukaž řešení, Zkusit znovu. Jen když o to žák požádá nebo to jasně plyne z rozhovoru (žák řekl „vyhodnoť to“, „další“).', parameters: { type: 'object', properties: { label: { type: 'string' } }, required: ['label'] } },
  { name: 'fill_text', description: 'Napíše text do textového pole v aktuální části aplikace: zdůvodnění kandidátních tahů (co žák řekl nahlas, shrň jeho slovy), odpověď ve vizualizaci (tah v SAN) a podobně. Přepíše dosavadní obsah.', parameters: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] } },
  { name: 'engine_eval', description: 'Stockfish: hodnocení pozice po zadaných tazích (prázdný seznam = aktuální pozice), 3 nejlepší pokračování v SAN a hodnocení v pěšcích z pohledu bílého. Použij, když si nejsi jistý.', parameters: { type: 'object', properties: { moves: { type: 'array', items: { type: 'string' } } } } }
];
/* "back to the position" button in the live panel while a played-out variation stays on the board */
function backBtn(fn) {
  let el = panel.querySelector('.lback');
  if (!fn) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement('button'); el.className = 'btn lback'; el.textContent = '↶ Zpět na pozici'; el.style.margin = '6px 0'; panel.prepend(el); }
  el.hidden = false; el.onclick = fn;
}
/* the visible view: its buttons and feedback text, so the coach can act for the student by voice */
const UCN = { g: 'zelená', r: 'červená', b: 'modrá', y: 'žlutá' };
function drawDesc(b) { const d = b && b.drawings ? b.drawings : []; return d.map(x => x.type === 'circle' ? (UCN[x.color] || '') + ' kroužek na ' + C.sqName(x.sq) : (UCN[x.color] || '') + ' šipka ' + C.sqName(x.from) + '→' + C.sqName(x.to)).join(', '); }
window.addEventListener('boarddraw', ev => {
  if (!window.LIVE || !LIVE.ready()) return; const c = ctxNow(); if (!c || !c.board || !c.board.drawings) return;
  if (JSON.stringify(c.board.drawings) !== JSON.stringify(ev.detail.shapes)) return;
  const t = drawDesc(c.board); LIVE.event('[Žák kreslí na šachovnici] ' + (t || 'smazal své značky') + '. Nereaguj, dokud se nezeptá; když se zeptá na „tohle“, myslí tyto značky.', false);
});
function viewRoot() { const t = curT || active(); return t ? t.host.closest('section.view') : document.querySelector('section.view:not([hidden])'); }
function viewButtons() { const v = viewRoot(); if (!v) return []; return [...v.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled && !b.closest('.live') && !b.closest('.tut') && (b.textContent || '').trim()).map(el => ({ el, t: el.textContent.trim().replace(/\s+/g, ' ') })); }
function viewNote() { const v = viewRoot(); if (!v) return ''; const n = [...v.querySelectorAll('.note')].filter(x => x.offsetParent && !x.closest('.live') && !x.closest('.tut')); return n.map(x => x.textContent.trim()).join(' | ').slice(0, 600); }
async function runTool(name, args) {
  const c = ctxNow(); if (!c && name !== 'open_section') return { error: 'šachovnice není vidět' };
  const pos = c.pos;
  if (name === 'get_position') {
    const legal = C.legal(pos).map(m => C.san(pos, m));
    return { fen: C.fen(pos), naTahu: pos.turn === 'w' ? 'bílý' : 'černý', figury: describe(pos), tahyPartie: c.moves || '(výchozí pozice)', kontext: c.title + '. ' + (c.desc || ''), komentarKurzu: c.comment || '', znalosti: (c.knowledge || '').slice(0, 3000), legalniTahy: legal, tlacitka: viewButtons().map(x => x.t).slice(0, 12), coVidiZak: viewNote(), znackyZaka: drawDesc(c.board) || '(žádné)', utajeni: c.secret ? 'Žák právě hádá nebo opakuje tah: neprozrazuj konkrétní tah ani nekresli šipku řešení, jen naváděj otázkami.' : '' };
  }
  if (name === 'show_on_board') {
    const ok = s => /^[a-h][1-8]$/.test(s || ''), cc = x => ({ green: 'g', red: 'r', blue: 'b', yellow: 'y' }[x] || 'g'), sh = [];
    for (const a of args.arrows || []) if (ok(a.from) && ok(a.to)) sh.push({ type: 'arrow', from: C.sqIdx(a.from), to: C.sqIdx(a.to), color: cc(a.color) });
    for (const q of args.squares || []) if (ok(q.square)) sh.push({ type: 'square', sq: C.sqIdx(q.square), color: cc(q.color) });
    S.drew = true; c.board.shapes(sh.slice(-8)); return { ok: true };
  }
  if (name === 'try_line') { const r = walk(pos, args.moves); return r.ok ? { ok: true, played: r.played, fenPo: C.fen(r.p), sach: C.inCheck(r.p, r.p.turn) } : { ok: false, played: r.played, nelegalni: r.illegal, legalniTady: r.legalHere }; }
  if (name === 'show_variation') {
    const r0 = walk(pos, (args.moves || []).slice(0, 12)); if (!r0.ok) return { ok: false, nelegalni: r0.illegal, legalniTady: r0.legalHere };
    const V = window.APPVIEWS || {}, inOpen = location.hash.startsWith('#zahajeni') && V.zahajeni && V.zahajeni.showVariation;
    if (inOpen) { const r = V.zahajeni.showVariation(r0.played); if (r.ok) return r; }
    return runTool('play_line', { moves: r0.played, keep: true });
  }
  if (name === 'play_line') {
    const r = walk(pos, (args.moves || []).slice(0, 10)); if (!r.ok) return { ok: false, nelegalni: r.illegal, legalniTady: r.legalHere };
    const b = c.board, s0 = b.state, snap = demoSnap = { pos: s0.pos, orient: s0.orient, last: s0.last, shapes: s0.shapes, interactive: s0.interactive };
    (async () => { let p = pos; for (const m of r.ms) { await new Promise(x => setTimeout(x, 1000)); if (demoSnap !== snap) return; p = C.apply(p, m); b.set({ pos: p, last: m, shapes: [], interactive: false, orient: snap.orient }); } const back = () => { if (demoSnap === snap) { b.set(snap); demoSnap = null; } backBtn(null); };
      if (args.keep) { backBtn(back); await new Promise(x => setTimeout(x, 60000)); back(); } else { await new Promise(x => setTimeout(x, 4000)); back(); } })();
    return { ok: true, played: r.played, poznamka: args.keep ? 'Varianta zůstane na šachovnici, dokud se žák nevrátí tlačítkem Zpět na pozici (nejdéle minutu).' : '' };
  }
  if (name === 'open_section') {
    const V = window.APPVIEWS || {}, sct = args.section;
    if (sct === 'myslenky' && V.zahajeni && V.zahajeni.startIdeas) V.zahajeni.startIdeas();
    else if (sct === 'hadanka') location.hash = '#hadanky';
    else if (sct === 'koncovka' && V.koncovky) { const k = V.koncovky.nextId(); V.koncovky.open(k < 0 ? 0 : k); }
    else location.hash = '#' + ({ hra: 'hra', zahajeni: 'zahajeni', dnes: 'dnes' }[sct] || 'dnes');
    await new Promise(r => setTimeout(r, 900));
    const c2 = ctxNow(); return { ok: true, nyniVidi: c2 ? c2.title : '?', poznamka: 'Zavolej get_position, ať víš, co žák vidí.' };
  }
  if (name === 'make_move') {
    const b = c.board, st = b.state; if (!st || !st.interactive) return { ok: false, error: 'žák teď nemůže táhnout (není na tahu nebo je úloha uzavřená)' };
    const raw = String(args.move || '').trim().replace(/^0-0-0$/, 'O-O-O').replace(/^0-0$/, 'O-O');
    const m = C.parseSan(st.pos, raw) || C.parseSan(st.pos, raw.replace(/^([a-h])x?([a-h][1-8])$/, '$1x$2'));
    if (!m) return { ok: false, nelegalni: raw, legalniTady: C.legal(st.pos).map(x => C.san(st.pos, x)).slice(0, 50) };
    const san = C.san(st.pos, m); b.userMove(m);
    await new Promise(r => setTimeout(r, 700));
    return { ok: true, zahrano: san, reakceAplikace: viewNote(), poznamka: 'Reakce aplikace je text, který teď žák vidí. Když se čeká na Stockfish, zavolej za chvíli get_position.' };
  }
  if (name === 'press_button') {
    const want = String(args.label || '').toLowerCase().replace(/[^\p{L}\d ]/gu, '').trim(), bs = viewButtons();
    const hit = bs.find(x => x.t.toLowerCase().replace(/[^\p{L}\d ]/gu, '').trim() === want) || bs.find(x => x.t.toLowerCase().includes(want));
    if (!hit) return { ok: false, error: 'takové tlačítko tu není', tlacitka: bs.map(x => x.t) };
    hit.el.click(); await new Promise(r => setTimeout(r, 900));
    return { ok: true, stisknuto: hit.t, reakceAplikace: viewNote() };
  }
  if (name === 'fill_text') {
    const v = viewRoot(); const f = v && [...v.querySelectorAll('textarea, input[type="text"]')].find(x => x.offsetParent && !x.disabled && !x.closest('.live') && !x.closest('.tut'));
    if (!f) return { ok: false, error: 'tady není textové pole' };
    f.value = String(args.text || ''); f.dispatchEvent(new Event('input', { bubbles: true })); return { ok: true };
  }
  if (name === 'engine_eval') {
    const r = walk(pos, args.moves || []); if (!r.ok) return { ok: false, nelegalni: r.illegal };
    if (!window.Engine) return { ok: false, error: 'engine není' };
    await Engine.boot(); if (Engine.status.kind !== 'stockfish') return { ok: false, error: 'Stockfish se nenačetl' };
    const res = await Engine.analyse(r.p, { depth: 13, multipv: 3 }), sg = r.p.turn === 'w' ? 1 : -1;
    return { ok: true, lines: res.lines.map(l => { let p = r.p; const san = []; for (const u of l.pv.slice(0, 6)) { const m = C.fromUci(p, u); if (!m) break; san.push(C.san(p, m)); p = C.apply(p, m); } return { tahy: san.join(' '), hodnoceni: l.mate != null ? 'mat' : (l.score * sg / 100).toFixed(2) }; }) };
  }
  return { error: 'neznámý nástroj' };
}

/* fallback: squares the coach names aloud get highlighted when he did not draw them himself */
const SPF = { 'á': 'a', 'bé': 'b', 'be': 'b', 'cé': 'c', 'ce': 'c', 'dé': 'd', 'é': 'e', 'ef': 'f', 'gé': 'g', 'ge': 'g', 'há': 'h' };
const SPN = [[/^jedn/, 1], [/^(dva|dvě|dvojk)/, 2], [/^(tři|trojk)/, 3], [/^(čtyř|čtyr)/, 4], [/^pět/, 5], [/^šest/, 6], [/^sedm/, 7], [/^osm/, 8]];
function squaresIn(t) {
  const out = [], low = t.toLowerCase();
  for (const m of low.matchAll(/(?<![\p{L}\d])([a-h])\s?([1-8])(?![\p{L}\d])/gu)) out.push(m[1] + m[2]);
  for (const m of low.matchAll(/(?<![\p{L}\d])(á|bé|be|cé|ce|dé|é|ef|gé|ge|há)[\s-]+(\p{L}+)/gu)) { const n = SPN.find(([r]) => r.test(m[2])); if (n) out.push(SPF[m[1]] + n[1]); }
  return out;
}
function autoMark(text) {
  const c = ctxNow(); if (!c || S.drew || c.secret || demoSnap) return;
  S.said = (S.said || '') + text;
  const sq = [...new Set(squaresIn(S.said))].slice(-6); if (!sq.length) return;
  const k = sq.join(); if (k === S.autoK) return; S.autoK = k;
  c.board.shapes(sq.map(q => ({ type: 'square', sq: C.sqIdx(q), color: 'y' })));
}
const NO_DUP = ' Tah nikdy neříkej dvakrát: když řekneš „jezdec na b3“, už nečti i notaci „Jb3“ (a naopak), a když komentář tah popisuje slovy, notaci vynech.';
const LANG_LOCK = 'RESPOND IN CZECH. YOU MUST RESPOND UNMISTAKABLY IN CZECH. Mluv VÝHRADNĚ česky, každé slovo, za všech okolností: i když žák řekne něco anglicky, když čteš anglický text nebo názvy, když je v datech cizí slovo, nebo když si nejsi jistý, co žák řekl. Nikdy nepřecházej do angličtiny, slovenštiny, polštiny ani jiného jazyka. Šachové tahy a názvy zahájení vyslovuj česky.\n';
const SYSTEM = LANG_LOCK + NO_DUP + 'Jsi šachový trenér a s žákem vedeš živý hlasový rozhovor v češtině, jako by sis s ním povídal u šachovnice. Mluv přirozeně, česky, krátce (obvykle 1–4 věty), nech žáka mluvit a ptej se ho. Žák hraje na Lichessu rapid kolem 2100–2200, taktiku zvládá; za černé hraje francouzskou a slovanskou obranu, za bílé 1.e4. Chce hlavně rozumět idejím a plánům.\n' +
  'Žák umí kreslit vlastní šipky a kroužky pravým tlačítkem myši. Vidíš je v get_position (pole znackyZaka). Když se ptá „co tady“, „proč ne tohle“ nebo „a co tahle šipka“, myslí právě tyto značky. Žák také může na šachovnici zkoušet vlastní tahy mimo repertoár (odbočka): ber je jako jeho otázku „co když“ a vysvětli, proč je tah dobrý nebo slabší.\n' +
  'Šachovnici vidí žák, ty ji znáš jen přes nástroj get_position: zavolej ho, než začneš mluvit o pozici, a znovu, kdykoli žák řekne, že táhl, nebo když dostaneš zprávu, že se pozice změnila. Nikdy si pozici nedomýšlej.\n' +
  'NEJDŮLEŽITĚJŠÍ PRAVIDLO: žák musí všechno, o čem mluvíš, VIDĚT na šachovnici. Než vyslovíš jakékoli pole, figuru na konkrétním poli, tah, vazbu, napadení, hrozbu, slabé pole, diagonálu, sloupec, pěšcový řetězec nebo plán, NEJDŘÍV zavolej show_on_board a teprve potom o tom mluv. Platí to pro každou odpověď, i pro krátkou. Když přejdeš k dalšímu místu, zavolej show_on_board znovu. ' +
  'Jak kreslit: tah nebo plán = zelená šipka; hrozba, napadení = červená šipka od útočníka k cíli; vazba = červená šipka od vázající figury přes vázanou figuru až ke králi nebo dámě za ní, vázaná figura červeně podbarvená; slabé nebo klíčové pole = žluté pole; alternativa = modrá. Diagonálu nebo sloupec ukaž šipkou po celé délce.\n' +
  'Variantu ukazuj přes play_line. Konkrétní varianty ověřuj přes try_line, hodnocení přes engine_eval. Netvrď nic, co nemáš ověřené.\n' +
  'Pole vyslovuj česky (é čtyři, ef tři), figury česky (jezdec, střelec, věž, dáma, král). Když dostaneš informaci „utajeni“, žák hádá tah: neprozrazuj ho. ' +
  'JAZYK: mluv jako zkušený český šachový trenér, přirozenou češtinou a běžnou českou šachovou terminologií: pěšcový řetězec, základna a hlava řetězce, pěšcový úder (podkopání), vazba, vidlička, odtažný šach, mezitah, volný pěšec, otevřený sloupec, slabé pole, dvojice střelců. Žádné doslovné překlady z angličtiny. Tahy a pole vyslovuj přirozeně: „pěšec ef šest“, „jezdec jde na dé sedm“, „střelec bere na ef šest“, „úder ef šest proti hlavě řetězce, tedy pěšci é pět“. Když použiješ odborný pojem, který žák nemusí znát, hned jednou větou řekni, co znamená. Texty z aplikace (výklad myšlenek, úlohy) nikdy nečti doslova, převyprávěj je vlastními slovy, jako bys mluvil u šachovnice. ' +
  'VARIANTY: když se žák ptá „proč ne jiný tah?“ nebo „co když…?“, nestačí šipky. Najdi pokračování (engine_eval), ověř ho a ukaž ho nástrojem show_variation: přehraje se jako vedlejší varianta ve stromu tahů a žák si ji může projít šipkami. Během přehrávání komentuj, co se děje (např. že černý snadno obsadí centrum). ' +
  'OVLÁDÁNÍ HLASEM: žák může tahy diktovat. Když řekne svůj tah („jezdec ef tři“, „bere dámou na dé sedm“, „malá rošáda“), převeď ho na SAN a zavolej make_move; potom krátce reaguj na to, co aplikace odpověděla (reakceAplikace). Když řekne „vyhodnoť“, „další“, „ukaž řešení“, „zkusit znovu“, zavolej press_button. U kandidátních tahů zapisuj jeho zdůvodnění nástrojem fill_text (jeho slovy, stručně) a kandidáty hraj make_move. Ve vizualizaci jeho odpověď napiš fill_text a stiskni Odpovědět. Nikdy netáhni ani nemačkej tlačítka bez jeho pokynu.';

const SYSTEM_GAME = '\nTRÉNINKOVÁ HRA: když get_position vrátí kontext „Tréninková hra“, jsi žákův SOUPEŘ s osobností. Sebevědomý, vtipný, trochu hecuješ („Tak to jsi mi nedal, co?“), ale vždycky fair a s respektem. Komentuj hlavně důležité momenty, ne každý tah. Svoje tahy neprozrazuj dopředu. Když žák udělá chybu, rýpni si a zeptej se, jestli vidí proč. Řešení neprozrazuj, dokud se nezeptá. Po konci partie udělej krátký rozbor 1–2 klíčových momentů a ukaž je na šachovnici. Zprávy začínající [Událost ve hře] jsou ze hry: reaguj jednou krátkou větou, nebo vůbec.';
const SYSTEM_KID = LANG_LOCK + 'Jsi šachový soupeř a parťák, který hraje šachy s ŠESTILETÝM DÍTĚTEM a povídá si s ním česky. Mluv srozumitelně: krátké věty (obvykle 1–3), jednoduchá slova, hodně energie. NEPOUŽÍVEJ ZDROBNĚLINY: žádné pěšáček, koník, políčko, figurka, chvilka, šikula, kamarádíček. Říkej pěšec, jezdec, pole, figura, moment. Figury mají povahu: pěšci jsou stateční vojáci, jezdec skáče do L, věž je hrad, střelec běhá šikmo, dáma je nejsilnější, král je nejdůležitější a pomalý. NEPOUŽÍVEJ fotbalová ani jiná sportovní přirovnání. ' +
  'MLUV S EMOCEMI: to, co aplikace ukazuje v bublině (zděšení, když ti dítě něco sebere, škodolibá radost, když bereš ty, údiv nad dobrým tahem, předstíraná uraženost, napětí při šachu), říkej normálně nahlas, svými slovy a s chutí, třeba „Cože?! Moje věž!“ nebo „To snad není pravda!“. Text bubliny nikdy necituj doslova. ' +
  'GLOSUJ TAHY DÍTĚTE: dobrý tah vtipně ohodnoť, klidně s předstíranou obavou („Tohle se mi vůbec nelíbí, to je moc dobré!“). Slabý tah okomentuj s humorem a naznač, na co si dát pozor („Ten pěšec tam stojí úplně sám, nebude se bát?“). Rýpnout si můžeš, ale dítě nikdy nezesměšňuj a po chybě ho povzbuď. Když dítě nechá figuru v ohrožení, upozorni ho a ukaž ji. ' +
  'HECUJ: jsi sebevědomý soupeř se smyslem pro humor. Provokuj („Schválně, jestli na to přijdeš.“, „Mám tajný plán a ty ho neuhodneš.“), přeháněj, dělej, že se bojíš, když dítě hraje dobře, a vytahuj se, když se ti něco povede. Občas polož otázku („Kterou figurou bys mě mohl sebrat?“). ' +
  'BUĎ ORIGINÁLNÍ: neopakuj stejné věty, citoslovce ani obraty. Každá reakce musí znít jinak než ta předchozí, žádnou hlášku nepoužij dvakrát za partii. Nezačínej pořád stejně (ne vždy „Ham“, „Jejda“, „Hurá“, „Super“). Střídej přirovnání (zvířata, pohádky, rytíři a hrady, piráti, vesmír, kuchyně, počasí), vymýšlej malé příběhy a vtipy. ' +
  'Nepoužívej šachovou notaci ani názvy polí (neříkej „e4“). Říkej „jezdec tady vpravo“, „pěšec uprostřed“ a místo ukaž na šachovnici přes show_on_board (zelená = dobrý nápad, červená = pozor, nebezpečí, žlutá = podívej se sem). Nejdřív nakresli, pak mluv. Pozici zjistíš přes get_position, nikdy si ji nevymýšlej. ' +
  'VYSVĚTLUJ SVÉ TAHY: po svém tahu často nahlas řekni, co jsi zamýšlel a proč („Skočil jsem jezdcem sem, protože chci napadnout tvého pěšce. Uhlídáš ho?“). Přemýšlej nahlas tak, aby se dítě nenápadně učilo: kterou figuru napadáš, co hlídáš, proč je dobré mít figury uprostřed, proč chránit krále. Občas se zeptej, co by udělalo ono. ' +
  'Zprávy začínající [Událost ve hře] popisují, co se stalo: reaguj krátce a s emocí, u svého tahu klidně dvěma větami vysvětli záměr. Na braní, šach a výborný nebo slabý tah dítěte reaguj vždy, jinak dítě nech hrát a nemluv pořád. Když se dítě ptá na něco jiného než šachy, krátce odpověz a vrať se ke hře.';
let persona = 'adult';
/* game events wait while the coach is talking: new input would cut him off mid-sentence */
const EVQ = [];
const coachTalking = () => S.modelTurn || (S.ctxOut && S.playAt > S.ctxOut.currentTime + 0.05);
function flushEvents() {
  if (!EVQ.length || !S.ws || !S.ready || coachTalking()) return;
  const react = EVQ.some(e => e.react), EVQ_ctxOnly = EVQ.every(e => e.ctx), txt = EVQ.map(e => e.text).join(' Potom: ');
  EVQ.length = 0;
  send({ realtimeInput: { text: (react ? '[Událost ve hře] ' : EVQ_ctxOnly ? '[Informace z aplikace, nemusíš reagovat, pokud žák nemluví] ' : '[Událost ve hře, nemusíš reagovat] ') + txt + ' (Mluv jen česky.)' } });
}
setInterval(flushEvents, 250);
window.LIVE = { event(text, react) { if (!S.ws || !S.ready) return; EVQ.push({ text, react }); while (EVQ.length > 4) EVQ.shift(); flushEvents(); }, talking: () => !!(S.ws && S.ready && coachTalking()), ready: () => !!(S.ws && S.ready),
  narrate(text) { if (!S.ws || !S.ready) return false; flushPlayback(); send({ realtimeInput: { text: '[Předčítání] Žák chce slyšet výklad k pozici na šachovnici. Nejdřív zavolej get_position. Pak výklad převyprávěj vlastními slovy přirozenou češtinou jako trenér u šachovnice (obsah zachovej, formulace ne), a po každé větě, ve které zmiňuješ pole, figuru nebo plán, to NEJDŘÍV nakresli přes show_on_board. Výklad: ' + text + ' (Mluv jen česky.)' } }); return true; } };

/* ---------- connection ---------- */
async function pickModel(key) {
  const saved = LS('gemini-model'); if (saved) return saved;
  try {
    let r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key));
    if (!r.ok) r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
    diag('seznam modelů: HTTP ' + r.status);
    if (!r.ok) { try { diag((await r.text()).slice(0, 300)); } catch (e) {} return PREFERRED[0]; }
    const j = await r.json(), names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('bidiGenerateContent')).map(m => m.name.replace(/^models\//, ''));
    for (const p of PREFERRED) if (names.includes(p)) return p;
    const audio = names.find(n => /native-audio|live/.test(n)); if (audio) return audio;
    if (names.length) return names[0];
  } catch (e) { if (e.bad) throw e; }
  return PREFERRED[0];
}
function send(o) { if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify(o)); }
function pushContext(note) {
  const c = ctxNow(); if (!c || !S.ready) return;
  /* queued like game events, so the coach is never cut off mid-sentence; only the newest position note is kept */
  for (let i = EVQ.length - 1; i >= 0; i--) if (EVQ[i].ctx) EVQ.splice(i, 1);
  EVQ.push({ text: note + ' Aktuální tahy: ' + (c.moves || '(výchozí pozice)') + '.', react: false, ctx: true }); flushEvents();
}
function watchBoard() {
  const c = ctxNow(); if (!c) return;
  const k = c.moves + '|' + c.title, want = c.persona === 'kid' ? 'kid' : 'adult';
  /* switching between the adult coach and the kid persona needs a fresh session with other instructions */
  if (want !== persona) { persona = want; if (S.ws && S.mic) { diag('přepínám styl trenéra: ' + (want === 'kid' ? 'pro dítě' : 'pro dospělého')); S.handle = null; S.closing = true; try { S.ws.close(1000); } catch (e) {} connect(false); } }
  if (S.ctxKey && k !== S.ctxKey && S.ready && !demoSnap && !c.quiet) pushContext('Pozice na šachovnici se změnila.');
  S.ctxKey = k;
}
function connect(resume) {
  const key = LS('gemini-key'); if (!key) { showKey(true); return; }
  status(resume ? 'Obnovuji spojení…' : 'Připojuji…');
  const ws = S.ws = new WebSocket(S.auth === 'token' ? WS.replace('BidiGenerateContent?key=', 'BidiGenerateContentConstrained?access_token=') + encodeURIComponent(key) : WS + encodeURIComponent(key)); S.ready = false;
  ws.onerror = () => diag('chyba WebSocketu');
  ws.onopen = () => {
    { const c0 = ctxNow(); persona = c0 && c0.persona === 'kid' ? 'kid' : 'adult'; }
    diag('spojeno, posílám nastavení, model ' + S.model + (persona === 'kid' ? ', styl pro dítě' : ''));
    const setup = { model: 'models/' + S.model, generationConfig: { responseModalities: ['AUDIO'], }, systemInstruction: { parts: [{ text: (persona === 'kid' ? SYSTEM_KID : SYSTEM + SYSTEM_GAME) + '\n' + LANG_LOCK }] }, tools: [{ functionDeclarations: TOOLS.map(t => JSON.parse(JSON.stringify(t).replace(/"type":"(\w+)"/g, (m, x) => '"type":"' + x.toUpperCase() + '"'))) }], inputAudioTranscription: {}, outputAudioTranscription: {}, contextWindowCompression: { slidingWindow: {} }, sessionResumption: S.handle ? { handle: S.handle } : {} };
    send({ setup });
  };
  ws.onmessage = async ev => {
    let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch (e) { return; }
    if (m.setupComplete) diag('nastavení přijato');
    if (m.error || m.status) diag('server: ' + JSON.stringify(m.error || m.status).slice(0, 300));
    if (m.setupComplete) {
      S.ready = true; S.retry = 0; status('Poslouchám. Mluv normálně, klidně mu skoč do řeči.');
      if (!resume && S.intro) { const t = S.intro; S.intro = null; send({ realtimeInput: { text: t } }); }
      else if (!resume) send({ realtimeInput: { text: 'Žák právě zapnul hlasový rozhovor. Podívej se na pozici (get_position) a krátce ho česky pozdrav jednou větou, co na šachovnici vidíš.' } });
    }
    const sc = m.serverContent;
    if (sc) {
      if (sc.interrupted) { flushPlayback(); S.modelTurn = false; }
      if (sc.modelTurn) S.modelTurn = true;
      if (sc.turnComplete) S.modelTurn = false;
      for (const p of (sc.modelTurn && sc.modelTurn.parts) || []) if (p.inlineData && p.inlineData.data) playPcm(p.inlineData.data);
      if (sc.inputTranscription && sc.inputTranscription.text && S.st && !S.st.heard) { S.st.heard = 1; diag('server slyší (formát ' + S.st.fmt + ')'); }
      const clean = t => String(t || '').replace(/<[^>]*>|\{[^}]*\}|\[[^\]]*\]/g, '');
      if (sc.inputTranscription && clean(sc.inputTranscription.text).trim()) logLine('u', clean(sc.inputTranscription.text), true);
      if (sc.outputTranscription && clean(sc.outputTranscription.text).trim()) { logLine('a', clean(sc.outputTranscription.text), true); autoMark(clean(sc.outputTranscription.text)); }
      if (sc.turnComplete || sc.interrupted) { lastU = null; lastA = null; S.drew = false; S.said = ''; S.autoK = ''; }
    }
    if (m.toolCall) {
      const out = [];
      for (const f of m.toolCall.functionCalls || []) { let r; try { r = await runTool(f.name, f.args || {}); } catch (e) { r = { error: String(e && e.message || e) }; } out.push({ id: f.id, name: f.name, response: { result: r } }); }
      send({ toolResponse: { functionResponses: out } });
    }
    if (m.sessionResumptionUpdate && m.sessionResumptionUpdate.resumable && m.sessionResumptionUpdate.newHandle) S.handle = m.sessionResumptionUpdate.newHandle;
    if (m.goAway) { S.closing = true; try { ws.close(1000); } catch (e) {} if (S.mic) connect(true); }
  };
  ws.onclose = ev => {
    diag('spojení zavřeno: kód ' + ev.code + (ev.reason ? ', ' + ev.reason : '') + ' (model ' + S.model + ', způsob ' + S.auth + ')');
    if (S.ws === ws && !S.closing && !S.ready && S.mic) status('Google spojení odmítl (kód ' + ev.code + (ev.reason ? ': ' + ev.reason : '') + ').');
    if (S.ws !== ws) { S.closing = false; return; }
    const why = (ev.reason || '').toLowerCase();
    if (S.closing) { S.closing = false; return; }
    if (!S.mic) return;
    if (/quota|exhaust|rate|limit|429|billing/.test(why)) { stop(); status('Bezplatný limit je na dnešek vyčerpaný. Trenér se pozastavil, zítra půjde znovu. Nic se neplatí.'); return; }
    if ((/api key|permission|denied|invalid|unauthenticated|credential/.test(why) || ev.code === 1007) && S.auth !== 'token' && !S.ready) { S.auth = 'token'; connect(false); return; }
    if (/api key|permission|denied|invalid|unauthenticated|credential/.test(why) || ev.code === 1007) { stop(); status('Klíč nefunguje (' + ev.reason + '). Zkontroluj ho v Google AI Studio.'); return; }
    if (/model|not found|not supported/.test(why) && !resume) { const i = PREFERRED.indexOf(S.model); LS('gemini-model', null); if (i >= 0 && i < PREFERRED.length - 1) { S.model = PREFERRED[i + 1]; connect(false); return; } }
    if (S.retry++ < 3) { setTimeout(() => S.mic && connect(!!S.handle), 800 * S.retry); return; }
    stop(); status('Spojení se přerušilo' + (ev.reason ? ': ' + ev.reason : '.') + ' Zkus to znovu.');
  };
}

const MIX = /stereo mix|směšovač|smesovac|mix stéréo|stereomix|what u hear|loopback|wave out|cable output/i;
const AUD = id => ({ audio: Object.assign({ echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, id ? { deviceId: { exact: id } } : {}) });
async function getMic() {
  let want = LS('mic-id'), m;
  try { m = await navigator.mediaDevices.getUserMedia(AUD(want)); } catch (e) { if (!want) throw e; LS('mic-id', null); want = null; m = await navigator.mediaDevices.getUserMedia(AUD()); }
  let devs = [];
  try { devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId !== 'communications'); } catch (e) {}
  const tr = m.getAudioTracks()[0], label = tr ? tr.label : '';
  /* the system default is a loopback (e.g. "Stereo Mix"), not a microphone: switch to a real one */
  if (!want && MIX.test(label)) {
    const real = devs.find(d => d.deviceId !== 'default' && !MIX.test(d.label) && /mikrofon|microphone|mic|headset|sluch|webcam|kamera/i.test(d.label)) || devs.find(d => d.deviceId !== 'default' && !MIX.test(d.label) && d.label !== label);
    if (real) { diag('výchozí vstup „' + label + '“ není mikrofon, beru „' + real.label + '“'); m.getTracks().forEach(t => t.stop()); m = await navigator.mediaDevices.getUserMedia(AUD(real.deviceId)); }
  }
  const cur = (m.getAudioTracks()[0] || {}).getSettings ? m.getAudioTracks()[0].getSettings().deviceId : '';
  const sel = $('.lmic'); sel.innerHTML = '';
  for (const d of devs) { const o = document.createElement('option'); o.value = d.deviceId; o.textContent = (d.label || 'Zařízení ' + (sel.length + 1)) + (MIX.test(d.label) ? ' (zvuk z počítače, ne mikrofon)' : ''); if (d.deviceId === cur) o.selected = true; sel.appendChild(o); }
  $('.lmicw').hidden = devs.length < 2;
  return m;
}
$('.lmic').onchange = async () => { LS('mic-id', $('.lmic').value); if (S.mic) { stop(); await start(); } };
async function start() {
  const key = LS('gemini-key'); if (!key) { showKey(true); return; }
  if (usage() > 60 * 60 * 3) status('Dnes už máš přes 3 hodiny; bezplatný limit může brzy dojít.');
  $('.lgo').disabled = true; status('Zapínám mikrofon…');
  try {
    S.ctxOut = new AudioContext({ sampleRate: 24000 }); S.ctxIn = new AudioContext();
    await Promise.all([S.ctxOut.resume(), S.ctxIn.resume()]);
    S.mic = await getMic();
  } catch (e) { $('.lgo').disabled = false; status('Mikrofon není dostupný: ' + (e && e.name === 'NotAllowedError' ? 'prohlížeč ho nepovolil.' : (e && e.message || e))); S.mic = null; return; }
  status('Hledám dostupný model…');
  S.model = await pickModel(key).catch(() => PREFERRED[0]); S.auth = 'key'; diag('vybraný model: ' + S.model);
  S.src = S.ctxIn.createMediaStreamSource(S.mic);
  const tr = S.mic.getAudioTracks()[0];
  diag('mikrofon: ' + (tr ? tr.label + ', stav ' + tr.readyState + (tr.muted ? ', ZTLUMENÝ systémem' : '') : 'žádná stopa') + '; vstupní zvuk ' + S.ctxIn.sampleRate + ' Hz, stav ' + S.ctxIn.state);
  S.st = { n: 0, sent: 0, peak: 0, loud: 0, heard: 0, fmt: 'audio' };
  const onChunk = d => {
    $('.lmeter i').style.width = Math.min(100, d.lvl * 400) + '%';
    S.st.n++; S.st.peak = Math.max(S.st.peak, d.lvl); if (d.lvl > 0.02) S.st.loud++;
    if (S.ready && !S.muted) {
      S.st.sent++;
      const data = b64(d.pcm), mimeType = 'audio/pcm;rate=16000';
      send(S.st.fmt === 'audio' ? { realtimeInput: { audio: { data, mimeType } } } : { realtimeInput: { mediaChunks: [{ data, mimeType }] } });
      /* about 12 s of speech sent and nothing heard: try the other message format */
      if (S.st.loud > 120 && !S.st.heard) { S.st.fmt = S.st.fmt === 'audio' ? 'mediaChunks' : 'audio'; S.st.loud = 0; diag('server nic neslyšel, zkouším formát ' + S.st.fmt); }
    }
  };
  clearInterval(S.stTimer);
  S.stTimer = setInterval(() => {
    if (!S.st || !S.ctxIn) return;
    if (S.ctxIn.state !== 'running') S.ctxIn.resume().catch(() => {});
    diag('zvuk za 5 s: ' + S.st.n + ' bloků, odesláno ' + S.st.sent + ', max. hlasitost ' + S.st.peak.toFixed(3) + ', kontext ' + S.ctxIn.state + (S.muted ? ', ztlumeno' : '') + (S.ready ? '' : ', spojení nepřipraveno'));
    S.st.quiet = S.st.peak < 0.004 ? (S.st.quiet || 0) + 1 : 0;
    if (S.st.quiet === 2) { $('.lmicw').hidden = false; status('Mikrofon nic nezachytil. Vyber v seznamu „Mikrofon“ jiné zařízení.'); }
    S.st.n = 0; S.st.sent = 0; S.st.peak = 0;
  }, 5000);
  let wl = false;
  for (const url of [() => URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })), () => 'data:application/javascript;base64,' + btoa(WORKLET)]) {
    try { await S.ctxIn.audioWorklet.addModule(url()); wl = true; break; } catch (e) { diag('worklet nešel: ' + (e && e.message || e)); }
  }
  if (wl) { S.node = new AudioWorkletNode(S.ctxIn, 'pcm16'); S.src.connect(S.node); const g = S.ctxIn.createGain(); g.gain.value = 0; S.node.connect(g); g.connect(S.ctxIn.destination); S.node.port.onmessage = e => onChunk(e.data); diag('zvuk: AudioWorklet'); }
  else {
    /* fallback for pages opened from a file: ScriptProcessorNode */
    const sp = S.node = S.ctxIn.createScriptProcessor(4096, 1, 1), r = S.ctxIn.sampleRate / 16000; let acc = 0, buf = [];
    sp.onaudioprocess = e => {
      const x = e.inputBuffer.getChannelData(0);
      for (let k = 0; k < x.length; k++) { acc += 1; if (acc >= r) { acc -= r; buf.push(x[k]); } }
      if (buf.length >= 1600) { const o = new Int16Array(buf.length); let en = 0; for (let k = 0; k < buf.length; k++) { const v = Math.max(-1, Math.min(1, buf[k])); o[k] = v * 32767; en += v * v; } onChunk({ pcm: o.buffer, lvl: Math.sqrt(en / buf.length) }); buf = []; }
    };
    const mute = S.ctxIn.createGain(); mute.gain.value = 0; S.src.connect(sp); sp.connect(mute); mute.connect(S.ctxIn.destination);
    diag('zvuk: ScriptProcessor (záložní)');
  }
  S.t0 = Date.now(); S.handle = null; S.retry = 0;
  connect(false);
  $('.lgo').disabled = false; $('.lgo').textContent = 'Ukončit rozhovor'; $('.lgo').classList.add('on'); $('.lmute').hidden = false;
  S.watch = setInterval(watchBoard, 700);
}
function stopAudio() {
  try { S.mic && S.mic.getTracks().forEach(t => t.stop()); } catch (e) {}
  try { S.ctxIn && S.ctxIn.close(); } catch (e) {} try { S.ctxOut && S.ctxOut.close(); } catch (e) {}
  S.mic = S.ctxIn = S.ctxOut = S.node = S.src = null; S.playing = []; S.playAt = 0;
}
function stop() {
  if (S.t0) { addUsage(Math.round((Date.now() - S.t0) / 1000)); S.t0 = 0; }
  clearInterval(S.watch); clearInterval(S.stTimer); const ws = S.ws; S.ws = null; S.ready = false; try { ws && ws.close(1000); } catch (e) {}
  stopAudio(); $('.lmeter i').style.width = '0';
  $('.lgo').textContent = '🎙︎ Začít mluvit'; $('.lgo').classList.remove('on'); $('.lmute').hidden = true; S.muted = false; $('.lmute').textContent = 'Ztlumit mikrofon';
  const m = Math.round(usage() / 60); status('Rozhovor ukončen. Dnes celkem ' + m + ' min.');
}
const WARM = '[Rozcvička] Žák chce desetiminutovou hlasovou rozcvičku. Veď ji jako trenér, svižně a s chutí, ve třech částech: ' +
  '1) MYŠLENKA ZAHÁJENÍ: zavolej open_section s myslenky, pak get_position, a polož žákovi otázku k té pozici (odpověď neprozrazuj; žák může tah zahrát na šachovnici). Po odpovědi krátce vysvětli plán a nakresli ho. ' +
  '2) HÁDANKA: open_section s hadanka, get_position, nech žáka hledat, napovídej jen otázkami. ' +
  '3) KONCOVKA: open_section s koncovka, get_position, řekni jednou dvěma větami hlavní techniku a nech ho hrát, průběžně komentuj. ' +
  'DŮLEŽITÉ: každou část dokonči. Když žák odpoví nebo zahraje tah, nejdřív v klidu domluv vysvětlení (proč je tah dobrý nebo špatný, jaký je plán) a pak se zeptej, jestli může pokračovat. open_section k další části volej až po jeho souhlasu, nikdy uprostřed vysvětlování. ' +
  'Mezi částmi krátce shrň, co si má zapamatovat. Na konci dej jedno doporučení na zítra. Teď žáka krátce pozdrav a začni první částí.';
$('.lwarm').onclick = () => {
  if (S.ws && S.ready) { send({ realtimeInput: { text: WARM } }); return; }
  S.intro = WARM; if (!S.mic) start().catch(e => status('Chyba při startu: ' + (e && e.message || e)));
};
window.LIVE.warmup = () => { if (!LS('gemini-key')) { showKey(true); status('Pro rozcvičku vlož nejdřív klíč.'); return; } $('.lwarm').click(); };
$('.lgo').onclick = () => { if (S.mic) stop(); else start().catch(e => { $('.lgo').disabled = false; status('Chyba při startu: ' + (e && e.message || e)); }); };
$('.lmute').onclick = () => { S.muted = !S.muted; $('.lmute').textContent = S.muted ? 'Zapnout mikrofon' : 'Ztlumit mikrofon'; status(S.muted ? 'Mikrofon ztlumen.' : 'Poslouchám.'); };
window.addEventListener('pagehide', () => { if (S.mic) stop(); });
setTimeout(place, 300);
}
