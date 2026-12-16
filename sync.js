/* Přenos postupu mezi zařízeními: postup se zabalí do odkazu (QR kód nebo zkopírovaný odkaz).
   Profil z Lichessu se nepřenáší, druhé zařízení si ho stáhne samo podle jména. Klíč se nepřenáší nikdy. */
{
const A = window.APP, esc = A.esc;
const SITE = 'https://ficavv.github.io/sachovy-trener/';
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pack(obj) {
  const data = new TextEncoder().encode(JSON.stringify(obj));
  if (!window.CompressionStream) return 'j' + b64u(data);
  const cs = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return 'z' + b64u(await new Response(cs).arrayBuffer());
}
async function unpack(s) {
  const bytes = unb64u(s.slice(1));
  if (s[0] === 'j') return JSON.parse(new TextDecoder().decode(bytes));
  const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return JSON.parse(await new Response(ds).text());
}
function payload() { const o = JSON.parse(JSON.stringify(A.P)); delete o.profile; o._t = Date.now(); return o; }
const base = () => /^https?:$/.test(location.protocol) ? location.origin + location.pathname : SITE;

/* UI card in Profil */
const card = document.createElement('div'); card.className = 'card pane'; card.style.marginTop = '16px';
card.innerHTML = '<h3>Přenos postupu mezi zařízeními</h3><p class="small muted" style="margin-top:0">Postup (zopakované větve, vyřešené hádanky, poznámky, nastavení) si každý prohlížeč pamatuje zvlášť. Tady ho přeneseš do mobilu nebo zpět do počítače. Profil z Lichessu se na druhém zařízení stáhne sám.</p>' +
  '<div class="row"><button class="btn pri" id="syOut">Poslat postup do jiného zařízení</button><label class="btn" style="cursor:pointer">Načíst ze souboru<input type="file" id="syFile" accept=".json,.txt" hidden></label></div><div id="syBox" style="margin-top:10px"></div>';
const prof = document.getElementById('v-profil');
if (prof) prof.insertBefore(card, prof.children[2] || null);
const $ = s => card.querySelector(s);
$('#syOut').onclick = async () => {
  const code = await pack(payload()), url = base() + '#p=' + code;
  let qr = '';
  if (url.length <= 2900 && typeof qrcode === 'function') { try { const q = qrcode(0, 'L'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 3, margin: 3, scalable: true }); } catch (e) { qr = ''; } }
  $('#syBox').innerHTML = (qr ? '<p class="small">Naskenuj kód mobilem (fotoaparátem). Otevře se aplikace a nabídne převzetí postupu.</p><div class="syqr">' + qr + '</div>' : '<p class="small">Postup je na QR kód moc velký. Pošli si odkaz nebo soubor.</p>') +
    '<div class="row" style="margin-top:8px"><button class="btn" id="syCopy">Zkopírovat odkaz</button>' + (navigator.share ? '<button class="btn" id="syShare">Sdílet…</button>' : '') + '<button class="btn" id="syDl">Stáhnout soubor</button></div>';
  $('#syCopy').onclick = async () => { try { await navigator.clipboard.writeText(url); A.toast('Odkaz zkopírován. Pošli si ho a otevři na druhém zařízení.'); } catch (e) { prompt('Zkopíruj odkaz:', url); } };
  if ($('#syShare')) $('#syShare').onclick = () => navigator.share({ title: 'Můj šachový postup', url }).catch(() => {});
  $('#syDl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(payload())], { type: 'application/json' })); a.download = 'sachovy-postup-' + A.todayKey() + '.json'; a.click(); };
};
$('#syFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { offer(JSON.parse(String(fr.result))); } catch (x) { A.toast('Soubor nejde přečíst.'); } }; fr.readAsText(f); };
const st = document.createElement('style');
st.textContent = '.syqr svg{width:min(280px,80vw);height:auto;display:block;background:#fff;padding:6px;border-radius:6px}.sybar{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;background:var(--panel);border:2px solid var(--green);border-radius:8px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.2);max-width:560px;margin:0 auto}';
document.head.appendChild(st);

/* incoming progress (from #p=… stored by the head script, or from a file) */
function summary(o) {
  const n = x => Object.keys(x || {}).length;
  return n(o.rep) + ' větví v opakování, ' + n(o.puzzles) + ' hádanek, ' + n(o.end) + ' koncovek, ' + n(o.notes) + ' poznámek';
}
function offer(o) {
  const bar = document.createElement('div'); bar.className = 'sybar'; bar.setAttribute('role', 'dialog');
  bar.innerHTML = '<b>Převzít postup z jiného zařízení?</b><p class="small" style="margin:4px 0 8px">' + esc(summary(o)) + (o._t ? ', uloženo ' + new Date(o._t).toLocaleString('cs-CZ') : '') + '. Nahradí postup v tomto prohlížeči.</p><div class="row"><button class="btn pri" id="syYes">Převzít</button><button class="btn" id="syNo">Ne</button></div>';
  document.body.appendChild(bar);
  bar.querySelector('#syNo').onclick = () => bar.remove();
  bar.querySelector('#syYes').onclick = () => {
    const keep = { profile: A.P.profile };
    delete o._t; Object.assign(A.P, o, keep); A.save();
    bar.remove(); A.toast('Postup převzat.'); setTimeout(() => location.reload(), 700);
  };
}
(async () => {
  let code = null; try { code = sessionStorage.getItem('pending-progress'); sessionStorage.removeItem('pending-progress'); } catch (e) {}
  if (!code) return;
  try { offer(await unpack(code)); } catch (e) { A.toast('Odkaz s postupem je poškozený.'); }
})();
}
