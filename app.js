/* FOOTBALL SKILLS — Reels, TikTok e Telegram. Roda só no celular (PWA). */
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k, d){try{return JSON.parse(localStorage.getItem(k)) ?? d}catch{return d}}, set(k, v){try{localStorage.setItem(k, JSON.stringify(v))}catch{}}};
const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const slug = s => norm(s).replace(/[^a-z0-9]/g, '');

/* ---------------- catálogo ---------------- */
const PLAYERS = [
  ['Endrick', [], '#FFFFFF', '#00529F'], ['Lamine Yamal', ['Yamal'], '#A50044', '#004D98'],
  ['Raphinha', [], '#004D98', '#EDBB00'], ['Vini Jr', ['Vinícius Júnior', 'Vinicius Jr'], '#FEBE10', '#00529F'],
  ['Neymar', ['Neymar Jr'], '#FFDF00', '#009C3B'], ['Mbappé', ['Mbappe'], '#002654', '#ED2939'],
  ['Cristiano Ronaldo', ['CR7'], '#DA291C', '#046A38'], ['Messi', ['Leo Messi'], '#F7B5CD', '#75AADB'],
  ['Rodrygo', [], '#FFFFFF', '#FEBE10'], ['Estêvão', ['Messinho'], '#006437', '#FFFFFF'],
  ['Ronaldinho', ['Ronaldinho Gaúcho'], '#FFDF00', '#004D98'], ['Bellingham', [], '#FFFFFF', '#CF081F'],
  ['Haaland', [], '#6CABDD', '#1C2C5B'],
];
const CATS = {
  skills: ['Skills e dribles', 'skills', 'dribles', 'skills'],
  canetas: ['Canetas e fintas', 'caneta', 'caneta', 'nutmeg'],
  dancinhas: ['Dancinhas', 'dance', 'dancinha', 'dance'],
  comemoracoes: ['Comemorações', 'celebration', 'comemoração', 'celebration'],
  gols: ['Gols', 'goals', 'golaço', 'goals'],
  treinos: ['Treinos', 'training', 'treino', 'training'],
  desafios: ['Desafios', 'challenge', 'desafio', 'challenge'],
  engracados: ['Engraçados', 'funny', 'engraçado', 'funny'],
  edits: ['Edits', 'edit', 'edit', 'edit'],
};
const PACOTAO = [['Endrick', 10], ['Lamine Yamal', 10], ['Raphinha', 10], ['Vini Jr', 10], ['Neymar', 5], ['Mbappé', 5]];
const PLAT = {instagram: 'Instagram', tiktok: 'TikTok', telegram: 'Telegram'};
const HOWTO = {
  instagram: 'No Reel, toque no <b>avião de papel</b> → <b>Baixar</b>. O vídeo vai para a galeria com o @ do criador.',
  tiktok: 'Toque em <b>Compartilhar</b> (seta) → <b>Salvar vídeo</b>. Vem com o @ do criador.',
  telegram: 'Segure o vídeo → <b>Salvar na galeria</b> (ou ⋮ → Salvar). Só aparece se o canal permitir.',
};

/* ---------------- estado ---------------- */
const S = {
  custom: store.get('fs2_custom', []),
  sel: new Set(store.get('fs2_players', ['Endrick'])),
  cats: new Set(store.get('fs2_cats', ['skills'])),
  chans: store.get('fs2_chans', []),
  queue: store.get('fs2_queue', []),
  mission: store.get('fs2_mission', false),
  picked: new Set(), view: 'search', run: null,
};
const allPlayers = () => [...PLAYERS, ...S.custom.map(c => [c.name, c.aliases, '#2BFF88', '#0B0B0B'])];
const saveQ = () => { store.set('fs2_queue', S.queue); renderBadges(); };

/* ---------------- links ---------------- */
function parseLink(raw) {
  let u; try { u = new URL(raw.trim()); } catch { return null; }
  const h = u.hostname.replace(/^(www|m)\./, ''), p = u.pathname;
  let m;
  if (/(^|\.)instagram\.com$/.test(h) && (m = p.match(/^\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/)))
    return {platform: 'instagram', key: 'ig:' + m[2], url: `https://www.instagram.com/reel/${m[2]}/`, author: null};
  if (/(^|\.)tiktok\.com$/.test(h)) {
    if ((m = p.match(/^\/@([\w.]+)\/(?:video|photo)\/(\d+)/))) return {platform: 'tiktok', key: 'tt:' + m[2], url: `https://www.tiktok.com/@${m[1]}/video/${m[2]}`, author: '@' + m[1]};
    if (/^(vm|vt)\./.test(u.hostname) || p.startsWith('/t/')) return {platform: 'tiktok', key: 'tt:' + u.hostname + p, url: u.origin + p, author: null};
  }
  if (/^(t\.me|telegram\.me)$/.test(h) && (m = p.match(/^\/(?:s\/)?([\w]{4,})\/(\d+)/)))
    return {platform: 'telegram', key: `tg:${m[1].toLowerCase()}/${m[2]}`, url: `https://t.me/${m[1]}/${m[2]}`, author: '@' + m[1]};
  return null;
}
function addLinks(text, player) {
  const found = (text.match(/https?:\/\/[^\s<>"']+/g) || []).map(parseLink).filter(Boolean);
  let added = 0, dup = 0;
  for (const l of found) {
    if (S.queue.some(q => q.key === l.key)) { dup++; continue; }
    S.queue.unshift({...l, player: player || [...S.sel][0] || 'Outros', status: 'pending', added: Date.now()});
    added++;
  }
  saveQ();
  return {added, dup, invalid: (text.match(/https?:\/\/\S+/g) || []).length - found.length};
}

/* ---------------- atalhos de busca ---------------- */
function shortcutsFor(player) {
  const s = slug(player), cats = [...S.cats].length ? [...S.cats] : ['skills'];
  const tags = [...new Set([s, ...cats.map(c => s + CATS[c][1]), s + 'skills', s + 'edit'])].slice(0, 5);
  const tt = [...new Set(cats.flatMap(c => [`${player} ${CATS[c][2]}`, `${player} ${CATS[c][3]}`]))].slice(0, 4);
  return {
    instagram: tags.map(t => ({label: '#' + t, url: `https://www.instagram.com/explore/tags/${encodeURIComponent(t)}/`})),
    tiktok: tt.map(q => ({label: q, url: `https://www.tiktok.com/search/video?q=${encodeURIComponent(q)}`})),
    telegram: S.chans.map(c => ({label: '@' + c, url: `https://t.me/s/${c}?q=${encodeURIComponent(player)}`})),
  };
}
function renderShortcuts() {
  const players = [...S.sel];
  if (!players.length) { $('#shortcuts').innerHTML = `<div class="empty"><b>Escolha um jogador</b>Toque nos cards acima.</div>`; return; }
  $('#shortcuts').innerHTML = players.map(p => {
    const sc = shortcutsFor(p), n = S.queue.filter(q => q.player === p).length;
    return `<div class="sc-block"><h2>${esc(p)} <small>${n} na fila</small></h2>
      <div class="sc-row"><span class="plat ig">Instagram</span><div class="sc-links">${sc.instagram.map(l => `<a class="mini" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</div></div>
      <div class="sc-row"><span class="plat tt">TikTok</span><div class="sc-links">${sc.tiktok.map(l => `<a class="mini" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</div></div>
      <div class="sc-row"><span class="plat tg">Telegram</span><div class="sc-links">${sc.telegram.length ? sc.telegram.map(l => `<a class="mini" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('') : `<button class="mini" data-go="settings">+ cadastrar canais</button>`}</div></div>
    </div>`;
  }).join('');
}

/* ---------------- render geral ---------------- */
const initials = n => n.split(/\s+/).filter(w => w.length > 2 || n.split(' ').length === 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms); }
function renderPlayers(filter = '') {
  const f = filter.trim().toLowerCase();
  const list = allPlayers().filter(([n, al]) => !f || [n, ...al].some(a => a.toLowerCase().includes(f)));
  $('#players').innerHTML = list.map(([n, , c1, c2]) => `<button class="player ${S.sel.has(n) ? 'on' : ''}" data-name="${esc(n)}">
    <div class="avatar" style="background:linear-gradient(135deg,${c1} 0 50%,${c2} 50% 100%)">${esc(initials(n))}</div><span>${esc(n)}</span></button>`).join('');
  $('#selCount').textContent = S.sel.size ? `${S.sel.size} selecionado(s)` : '';
  const h = $('#addHint');
  h.hidden = !(f && !allPlayers().some(p => p[0].toLowerCase() === f));
  if (!h.hidden) h.innerHTML = `<button id="quickAdd">+ Adicionar “${esc(filter.trim())}” como jogador</button>`;
  $('#linkPlayer').innerHTML = [...allPlayers().map(p => p[0]), 'Outros'].map(n => `<option ${n === [...S.sel][0] ? 'selected' : ''}>${esc(n)}</option>`).join('');
}
function renderCats() { $('#cats').innerHTML = Object.entries(CATS).map(([k, [l]]) => `<button class="chip ${S.cats.has(k) ? 'on' : ''}" data-k="${k}">${esc(l)}</button>`).join(''); }
function renderMission() {
  if (!S.mission) { $('#mission').innerHTML = ''; return; }
  const done = p => S.queue.filter(q => q.player === p && q.status === 'done').length;
  const inq = p => S.queue.filter(q => q.player === p).length;
  const total = PACOTAO.reduce((s, [p, n]) => s + Math.min(n, done(p)), 0);
  $('#mission').innerHTML = `<div class="state mission"><b>Pacotão: ${total} de 50 baixados</b>
    <div class="scorebars">${PACOTAO.map(([p, n]) => `<div><span>${esc(p)}</span><div class="bar"><i style="width:${Math.min(100, done(p) / n * 100)}%"></i></div></div><small class="note mrow">${done(p)}/${n} baixados · ${inq(p)} na fila</small>`).join('')}</div>
    <button class="ghost sm" id="endMission">Encerrar pacotão</button></div>`;
}
function renderQueue() {
  const q = S.queue, pend = q.filter(x => x.status === 'pending').length, done = q.filter(x => x.status === 'done').length;
  $('#queueStats').innerHTML = q.length ? `<div class="state"><b>${q.length} vídeo(s)</b> · ${pend} pendente(s) · ${done} baixado(s) · ${q.filter(x => x.status === 'blocked').length} sem botão de baixar</div>` : '';
  $('#qActions').hidden = !q.length;
  $('#queue').innerHTML = q.length ? q.map((x, i) => `
    <div class="qitem ${S.picked.has(x.key) ? 'sel' : ''} st-${x.status}" data-key="${esc(x.key)}">
      <button class="qcheck" data-act="pick" aria-label="Selecionar"><i></i></button>
      <div class="qbody" data-act="pick"><span class="plat ${x.platform.slice(0, 2) === 'in' ? 'ig' : x.platform === 'tiktok' ? 'tt' : 'tg'}">${PLAT[x.platform]}</span>
        <select class="qplayer" data-act="player" aria-label="Jogador">${[...allPlayers().map(p => p[0]), 'Outros'].map(n => `<option ${n === x.player ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>${x.author ? ` <small>${esc(x.author)}</small>` : ''}
        <small class="qst">${{pending: 'Pendente', done: '✓ Baixado', blocked: 'Sem botão Baixar', skipped: 'Pulado'}[x.status]}</small></div>
      <a class="mini" href="${esc(x.url)}" target="_blank" rel="noopener" data-act="open">Abrir</a>
      <button class="mini x2" data-act="del" aria-label="Remover">×</button>
    </div>`).join('') : `<div class="empty"><b>Fila vazia</b>No Instagram, TikTok ou Telegram, toque em Compartilhar → Football Skills. Ou cole os links acima.</div>`;
  renderRunBar();
}
function renderRunBar() {
  const n = S.picked.size;
  $('#actionbar').hidden = !(S.view === 'queue' && n);
  $('#btnRun').textContent = `BAIXAR SELECIONADOS (${n})`;
}
function renderBadges() {
  const pend = S.queue.filter(x => x.status === 'pending').length;
  $('#qBadge').hidden = !pend; $('#qBadge').textContent = pend;
  $('#topCount').textContent = `${S.queue.filter(x => x.status === 'done').length} baixados`;
}
function renderChans() {
  $('#chanList').innerHTML = S.chans.length ? S.chans.map(c => `<span class="chip on">@${esc(c)} <button class="chip-x" data-chan="${esc(c)}" aria-label="Remover">×</button></span>`).join('') : '<p class="note">Nenhum canal ainda.</p>';
}

/* ---------------- modo fila (baixar vários) ---------------- */
const modal = $('#modal');
const openModal = h => { $('#modalBody').innerHTML = h; if (!modal.open) modal.showModal(); };
$('#modalClose').onclick = () => modal.close();
modal.addEventListener('close', () => { S.run = null; $('#modalBody').innerHTML = ''; renderQueue(); renderMission(); });

function startRun() {
  const keys = S.queue.filter(x => S.picked.has(x.key) && x.status !== 'done').map(x => x.key);
  if (!keys.length) return toast('Todos os selecionados já foram baixados');
  S.run = {keys, i: 0, opened: false, results: {done: 0, blocked: 0, skipped: 0}};
  showStep();
}
function showStep() {
  const r = S.run; if (!r) return;
  if (r.i >= r.keys.length) {
    openModal(`<h3>Pronto!</h3><p>${r.results.done} baixado(s) · ${r.results.blocked} sem botão de baixar · ${r.results.skipped} pulado(s).</p>
      <p class="note">Os vídeos baixados estão na <b>galeria</b> do celular, com o @ do criador. Para postar: Instagram → Story → escolha da galeria.</p>
      <button class="cta sm" id="runClose">FECHAR</button>`);
    $('#runClose').onclick = () => modal.close();
    S.picked.clear(); return;
  }
  const x = S.queue.find(q => q.key === r.keys[r.i]);
  if (!x) { r.i++; return showStep(); }
  openModal(`<p class="note">Vídeo ${r.i + 1} de ${r.keys.length}</p><div class="bar"><i style="width:${r.i / r.keys.length * 100}%"></i></div>
    <h3>${PLAT[x.platform]} · ${esc(x.player)}${x.author ? ` <small class="note">${esc(x.author)}</small>` : ''}</h3>
    <a class="cta share-cta" id="runOpen" href="${esc(x.url)}" target="_blank" rel="noopener">ABRIR NO ${PLAT[x.platform].toUpperCase()}</a>
    <ol class="howto"><li>${HOWTO[x.platform]}</li><li>Volte para este app e conte como foi:</li></ol>
    <div class="run-btns ${r.opened ? 'hl' : ''}">
      <button class="cta sm" data-res="done">✓ BAIXEI</button>
      <button class="ghost" data-res="blocked">Não tinha botão de baixar</button>
      <button class="ghost" data-res="skipped">Pular</button>
    </div>`);
  $('#runOpen').onclick = () => { r.opened = true; };
  $$('[data-res]').forEach(b => b.onclick = () => {
    const res = b.dataset.res; x.status = res; r.results[res]++; saveQ();
    r.i++; r.opened = false; showStep();
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && S.run?.opened) { const b = $('.run-btns'); if (b) { b.classList.add('hl'); b.scrollIntoView({block: 'center'}); } }
});

/* ---------------- eventos ---------------- */
function go(v) {
  S.view = v;
  $$('.view').forEach(el => el.classList.toggle('active', el.id === 'v-' + v));
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'queue') renderQueue(); else renderRunBar();
  if (v === 'search') { renderShortcuts(); renderMission(); }
  scrollTo({top: 0});
}
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); };
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });
$('#players').onclick = e => { const b = e.target.closest('.player'); if (!b) return; const n = b.dataset.name; S.sel.has(n) ? S.sel.delete(n) : S.sel.add(n); store.set('fs2_players', [...S.sel]); renderPlayers($('#q').value); renderShortcuts(); };
$('#q').oninput = e => renderPlayers(e.target.value);
$('#q').onkeydown = e => {
  if (e.key !== 'Enter') return;
  const f = e.target.value.trim().toLowerCase(), p = allPlayers().find(([n, al]) => [n, ...al].some(a => a.toLowerCase().includes(f)));
  if (p) { S.sel = new Set([p[0]]); store.set('fs2_players', [p[0]]); e.target.value = ''; renderPlayers(); renderShortcuts(); }
};
$('#addHint').onclick = e => { if (e.target.closest('#quickAdd')) { addPlayer($('#q').value.trim(), []); $('#q').value = ''; } };
function addPlayer(name, aliases) {
  if (!name || allPlayers().some(p => p[0].toLowerCase() === name.toLowerCase())) return toast('Jogador já existe');
  S.custom.push({name, aliases}); store.set('fs2_custom', S.custom); S.sel.add(name); store.set('fs2_players', [...S.sel]);
  renderPlayers(); renderShortcuts(); toast(name + ' adicionado');
}
$('#cats').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k; S.cats.has(k) ? S.cats.delete(k) : S.cats.add(k); store.set('fs2_cats', [...S.cats]); renderCats(); renderShortcuts(); };
$('#btnPacotao').onclick = () => {
  S.mission = true; store.set('fs2_mission', true);
  S.sel = new Set(PACOTAO.map(p => p[0])); store.set('fs2_players', [...S.sel]);
  renderPlayers(); renderShortcuts(); renderMission();
  toast('Pacotão ativado: use os atalhos abaixo e mande os vídeos para a Fila');
  $('#mission').scrollIntoView({behavior: 'smooth'});
};
$('#mission').addEventListener('click', e => { if (e.target.id === 'endMission') { S.mission = false; store.set('fs2_mission', false); renderMission(); } });

$('#btnPaste').onclick = async () => {
  try { const t = await navigator.clipboard.readText(); $('#links').value = ($('#links').value + '\n' + t).trim(); }
  catch { toast('Toque e segure no campo e escolha Colar'); }
};
$('#btnAdd').onclick = () => {
  const r = addLinks($('#links').value, $('#linkPlayer').value);
  if (r.added) { $('#links').value = ''; toast(`${r.added} vídeo(s) na fila${r.dup ? ` · ${r.dup} repetido(s)` : ''}`); }
  else toast(r.dup ? 'Esses vídeos já estão na fila' : 'Nenhum link de Reels, TikTok ou Telegram encontrado');
  renderQueue();
};
$('#queue').addEventListener('click', e => {
  const it = e.target.closest('.qitem'); if (!it) return;
  const act = e.target.closest('[data-act]')?.dataset.act, key = it.dataset.key;
  if (act === 'player') return;
  if (act === 'pick') { S.picked.has(key) ? S.picked.delete(key) : S.picked.add(key); it.classList.toggle('sel'); renderRunBar(); }
  if (act === 'del') { S.queue = S.queue.filter(q => q.key !== key); S.picked.delete(key); saveQ(); renderQueue(); }
});
$('#queue').addEventListener('change', e => {
  const it = e.target.closest('.qitem'); if (!it || !e.target.matches('.qplayer')) return;
  const x = S.queue.find(q => q.key === it.dataset.key); if (x) { x.player = e.target.value; saveQ(); }
});
$('#btnSelAll').onclick = () => { S.picked = S.picked.size === S.queue.length ? new Set() : new Set(S.queue.map(q => q.key)); renderQueue(); };
$('#btnSelPending').onclick = () => { S.picked = new Set(S.queue.filter(q => q.status === 'pending').map(q => q.key)); renderQueue(); };
$('#btnClearDone').onclick = () => { S.queue = S.queue.filter(q => q.status !== 'done'); saveQ(); renderQueue(); };
$('#btnRun').onclick = startRun;

$('#chanForm').onsubmit = e => {
  e.preventDefault();
  const m = $('#chanInput').value.trim().match(/(?:t\.me\/(?:s\/)?|@)?([A-Za-z][\w]{3,})/);
  if (!m) return toast('Nome de canal inválido');
  const c = m[1];
  if (!S.chans.includes(c)) { S.chans.push(c); store.set('fs2_chans', S.chans); }
  $('#chanInput').value = ''; renderChans(); renderShortcuts(); toast('@' + c + ' adicionado');
};
$('#chanList').onclick = e => { const c = e.target.dataset.chan; if (c) { S.chans = S.chans.filter(x => x !== c); store.set('fs2_chans', S.chans); renderChans(); renderShortcuts(); } };
$('#playerForm').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); addPlayer(String(fd.get('name')).trim(), String(fd.get('aliases') || '').split(',').map(s => s.trim()).filter(Boolean)); e.target.reset(); };
$('#btnReset').onclick = e => { if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Toque de novo: apaga fila, canais e ajustes'; return; } try { localStorage.clear(); } catch {} location.replace(location.pathname); };

/* ---------------- recebe vídeos pelo "Compartilhar" do Android ---------------- */
function receiveShare() {
  const p = new URLSearchParams(location.search);
  const text = [p.get('url'), p.get('text'), p.get('title')].filter(Boolean).join(' ');
  if (!text) return;
  history.replaceState(null, '', location.pathname);
  const r = addLinks(text, [...S.sel][0]);
  go('queue');
  toast(r.added ? '✓ Vídeo adicionado à fila' : r.dup ? 'Esse vídeo já estava na fila' : 'Não reconheci esse link', 3500);
}

renderPlayers(); renderCats(); renderChans(); renderShortcuts(); renderMission(); renderBadges();
receiveShare();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
