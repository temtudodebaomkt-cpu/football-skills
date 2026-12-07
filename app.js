/* FOOTBALL SKILLS — app que roda só no celular (PWA, sem servidor). */
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k, d){try{return JSON.parse(localStorage.getItem(k)) ?? d}catch{return d}}, set(k, v){try{localStorage.setItem(k, JSON.stringify(v))}catch{}}};

/* ---------------- catálogo ---------------- */
const PLAYERS = [
  ['Endrick', ['Endrick Felipe'], '#FFFFFF', '#00529F'], ['Lamine Yamal', ['Yamal'], '#A50044', '#004D98'],
  ['Raphinha', [], '#004D98', '#EDBB00'], ['Vinícius Júnior', ['Vini Jr', 'Vinicius Junior', 'Vini Junior'], '#FEBE10', '#00529F'],
  ['Neymar', ['Neymar Jr'], '#FFDF00', '#009C3B'], ['Mbappé', ['Kylian Mbappe', 'Mbappe'], '#002654', '#ED2939'],
  ['Cristiano Ronaldo', ['CR7'], '#DA291C', '#046A38'], ['Messi', ['Lionel Messi', 'Leo Messi'], '#F7B5CD', '#75AADB'],
  ['Rodrygo', ['Rodrygo Goes'], '#FFFFFF', '#FEBE10'], ['Estêvão', ['Estevão Willian', 'Estevao', 'Messinho'], '#006437', '#FFFFFF'],
  ['Ronaldinho Gaúcho', ['Ronaldinho'], '#FFDF00', '#004D98'], ['Bellingham', ['Jude Bellingham'], '#FFFFFF', '#CF081F'],
  ['Haaland', ['Erling Haaland'], '#6CABDD', '#1C2C5B'],
];
const CATS = {
  skills: ['Skills e dribles', {pt: 'skills dribles', en: 'skills dribbling', es: 'regates jugadas'}],
  canetas: ['Canetas e fintas', {pt: 'caneta finta', en: 'nutmeg feint', es: 'caño finta'}],
  dancinhas: ['Dancinhas', {pt: 'dancinha', en: 'dance', es: 'baile'}],
  comemoracoes: ['Comemorações', {pt: 'comemoração gol', en: 'celebration', es: 'celebración'}],
  gols: ['Gols espetaculares', {pt: 'golaço', en: 'amazing goals', es: 'golazo'}],
  treinos: ['Treinos', {pt: 'treino', en: 'training', es: 'entrenamiento'}],
  desafios: ['Desafios de futebol', {pt: 'desafio futebol', en: 'football challenge', es: 'reto fútbol'}],
  engracados: ['Momentos engraçados', {pt: 'momentos engraçados', en: 'funny moments', es: 'momentos graciosos'}],
  edits: ['Football edits', {pt: 'edit', en: 'edit', es: 'edit'}],
  compilacoes: ['Compilações de jogadas', {pt: 'melhores jogadas', en: 'best plays compilation', es: 'mejores jugadas'}],
};
const MUSIC = {funk: 'funk', phonk: 'phonk', trap: 'trap'};
const PACOTAO = [['Endrick', 10], ['Lamine Yamal', 10], ['Raphinha', 10], ['Vinícius Júnior', 10], ['Neymar', 5], ['Mbappé', 5]];

/* ---------------- proteção infantil (texto) ---------------- */
const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const PROF = new Set(['porra','caralho','merda','puta','puto','foda','fodase','foder','fuder','buceta','cacete','viado','arrombado','desgraca','vagabunda','piranha','pqp','fdp','vsf','tnc','cu','piroca','xota','safada','safado','putaria','fuck','fucking','shit','bitch','ass','asshole','dick','pussy','cunt','nigga','motherfucker','slut','whore','bastard','mierda','joder','cono','cabron','pendejo','verga','chingar','culero','zorra']);
const BAD = {
  apostas: ['bet365','betano','betnacional','sportingbet','pixbet','blaze','stake','1xbet','esportes da sorte','estrela bet','superbet','novibet','tigrinho','fortune tiger','aposta','apostas','apuesta','apuestas','cassino','casino','bet','odds','palpite'],
  'conteúdo sexual': ['+18','18+','nsfw','onlyfans','sexy','hot girl','nude','nudes','pelada','gostosa','bikini'],
  'música explícita': ['explicit','explicito','uncensored','sem censura','proibidao'],
};
const VIOL = ['briga','porrada','pancadaria','fight','brawl','pelea','agressao','sangue','blood','broken leg','fratura exposta'];
const hasAny = (t, terms) => terms.filter(term => new RegExp(`(^|[^a-z0-9])${norm(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(t));
function checkText(it) {
  if (it.ageRestricted) return ['blocked', ['restrito por idade']];
  const t = norm([it.title, it.description, it.channel, (it.tags || []).join(' ')].join(' '));
  const reasons = [];
  const prof = (t.match(/[a-z0-9+]+/g) || []).filter(w => PROF.has(w));
  if (prof.length) reasons.push('palavrão');
  for (const [k, terms] of Object.entries(BAD)) if (hasAny(t, terms).length) reasons.push(k);
  if (reasons.length) return ['blocked', reasons];
  if (hasAny(t, VIOL).length) return ['review', ['possível violência — confira antes']];
  return ['ok', []];
}

/* ---------------- ranking e duplicados ---------------- */
const W = {popularidade: 22, engajamento: 14, relevancia: 18, recencia: 10, resolucao: 10, vertical: 10, duracao: 6, musica: 4, criancas: 6};
function score(it, aliases, F) {
  const title = (it.title + ' ' + (it.tags || []).join(' ')).toLowerCase();
  const d = {};
  d.popularidade = it.views != null ? Math.min(1, Math.log10(it.views + 1) / 8) : 0.3;
  d.engajamento = it.views && it.likes != null ? Math.min(1, (it.likes / it.views) / 0.08) : 0.3;
  d.relevancia = aliases.some(a => title.includes(a.toLowerCase())) ? 1 : 0.15;
  const age = it.published ? (Date.now() - Date.parse(it.published)) / 864e5 : null;
  d.recencia = age == null ? 0.4 : Math.max(0, 1 - age / 730);
  const big = Math.max(it.width || 0, it.height || 0);
  d.resolucao = big >= 1920 ? 1 : big >= 1280 || it.hd ? 0.8 : 0.3;
  d.vertical = it.height && it.width ? (it.height / it.width >= 1.5 ? 1 : it.height > it.width ? 0.5 : 0) : 0;
  d.duracao = it.duration && it.duration >= F.min_dur && it.duration <= F.max_dur ? 1 : 0;
  d.musica = /phonk|funk|trap|edit|montagem|4k/.test(title) ? 1 : 0;
  d.criancas = it.madeForKids ? 1 : 0.6;
  return [Math.round(Object.entries(d).reduce((s, [k, v]) => s + W[k] * v, 0) * 10) / 10, d];
}
function passes(it, F) {
  if (it.duration != null && (it.duration < F.min_dur || it.duration > F.max_dur)) return false;
  if (F.vertical && it.width && it.height && it.height <= it.width) return false;
  if (F.hd && !it.hd) return false;
  return true;
}
const titleKey = t => [...new Set(norm(t).replace(/#\w+/g, ' ').replace(/[^\w\s]/g, ' ').split(/\s+/).filter(w => w.length > 2))].sort().join(' ');
function jaccard(a, b) { const A = new Set(a.split(' ')), B = new Set(b.split(' ')); if (!a || !b) return 0; let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); }
function dedupe(items, seen = new Set()) {
  const out = [];
  for (const it of items) {
    if (seen.has(it.id)) continue;
    if (out.some(o => jaccard(it.tkey, o.tkey) >= 0.85 && (it.duration == null || o.duration == null || Math.abs(it.duration - o.duration) <= 2))) continue;
    seen.add(it.id); out.push(it);
  }
  return out;
}

/* ---------------- fontes ---------------- */
const isoDur = s => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : null; };
const after = p => ({mes: 30, recentes: 90, ano: 365}[p] ? new Date(Date.now() - {mes: 30, recentes: 90, ano: 365}[p] * 864e5).toISOString() : null);
let quotaUsed = store.get('fsk_quota', {day: '', units: 0});
function spend(u) {
  const day = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Los_Angeles'});
  if (quotaUsed.day !== day) quotaUsed = {day, units: 0};
  quotaUsed.units += u; store.set('fsk_quota', quotaUsed); renderQuota();
}
async function getJSON(url) {
  let r;
  try { r = await fetch(url); } catch { throw new Error(`${new URL(url).hostname.includes('google') ? 'YouTube' : 'Commons'}: sem internet ou fonte fora do ar`); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const reason = j.error?.errors?.[0]?.reason || j.error?.status || r.status;
    const msg = {quotaExceeded: 'cota diária do YouTube acabou (renova à meia-noite do Pacífico, ~4–5h no Brasil)', keyInvalid: 'chave inválida', API_KEY_INVALID: 'chave inválida', forbidden: 'chave sem permissão para a YouTube Data API', ipRefererBlocked: 'chave bloqueada para este site (restrição de referenciador)'}[reason];
    throw new Error(msg || j.error?.message || `erro ${r.status}`);
  }
  return j;
}
async function youtube(q, lang, F, key) {
  const p = new URLSearchParams({part: 'snippet', q, type: 'video', maxResults: 25, videoDuration: 'short', safeSearch: 'strict', videoEmbeddable: 'true', relevanceLanguage: lang, key});
  if (F.hd) p.set('videoDefinition', 'high');
  const pa = after(F.period); if (pa) p.set('publishedAfter', pa);
  const s = await getJSON('https://www.googleapis.com/youtube/v3/search?' + p); spend(100);
  const ids = (s.items || []).map(i => i.id?.videoId).filter(Boolean);
  if (!ids.length) return [];
  const v = await getJSON('https://www.googleapis.com/youtube/v3/videos?' + new URLSearchParams({part: 'snippet,contentDetails,statistics,status,player', id: ids.join(','), maxHeight: 1280, key})); spend(1);
  return (v.items || []).map(it => {
    const sn = it.snippet || {}, cd = it.contentDetails || {}, st = it.statistics || {}, pl = it.player || {};
    const th = sn.thumbnails || {};
    return {id: 'yt:' + it.id, source: 'youtube', url: `https://www.youtube.com/shorts/${it.id}`, embed: `https://www.youtube-nocookie.com/embed/${it.id}?playsinline=1&rel=0`,
      title: sn.title || '', channel: sn.channelTitle || '', description: sn.description || '', tags: sn.tags || [],
      duration: isoDur(cd.duration), width: +pl.embedWidth || null, height: +pl.embedHeight || null, hd: cd.definition === 'hd',
      views: st.viewCount != null ? +st.viewCount : null, likes: st.likeCount != null ? +st.likeCount : null, published: sn.publishedAt,
      thumb: (th.high || th.medium || th.default || {}).url, madeForKids: !!it.status?.madeForKids, ageRestricted: cd.contentRating?.ytRating === 'ytAgeRestricted',
      license: 'YouTube', downloadUrl: null};
  });
}
async function commons(q) {
  const p = new URLSearchParams({action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: 6, gsrsearch: `${q} filetype:video`, gsrlimit: 30, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata|timestamp', iiurlwidth: 480});
  const j = await getJSON('https://commons.wikimedia.org/w/api.php?' + p);
  return Object.values(j.query?.pages || {}).map(pg => {
    const ii = pg.imageinfo?.[0]; if (!ii || !String(ii.mime).startsWith('video/')) return null;
    const m = ii.extmetadata || {}, strip = h => (h || '').replace(/<[^>]+>/g, '').trim();
    return {id: 'cm:' + pg.pageid, source: 'commons', url: ii.descriptionurl, embed: null, title: pg.title.replace(/^File:|\.\w+$/g, ''),
      channel: strip(m.Artist?.value) || 'Wikimedia Commons', description: strip(m.ImageDescription?.value), tags: [],
      duration: ii.duration ?? null, width: ii.width, height: ii.height, hd: Math.max(ii.width || 0, ii.height || 0) >= 1280,
      views: null, likes: null, published: ii.timestamp, thumb: ii.thumburl, license: strip(m.LicenseShortName?.value) || 'Licença livre',
      downloadUrl: ii.url, mime: ii.mime};
  }).filter(Boolean);
}

/* ---------------- estado ---------------- */
const S = {
  key: store.get('fsk_key', ''),
  custom: store.get('fsk_custom', []),
  selPlayers: new Set(store.get('fsk_players', ['Endrick'])),
  selCats: new Set(store.get('fsk_cats', ['skills'])),
  F: {count: 20, min_dur: 10, max_dur: 90, period: 'any', music: '', vertical: false, hd: false, sources: ['youtube', 'commons'], ...store.get('fsk_filters', {})},
  results: [], list: store.get('fsk_list', []), view: 'search',
};
const allPlayers = () => [...PLAYERS, ...S.custom.map(c => [c.name, c.aliases, '#2BFF88', '#0B0B0B'])];
const aliasesOf = n => { const p = allPlayers().find(p => p[0] === n); return [n, ...(p ? p[1] : [])]; };

/* ---------------- busca ---------------- */
function queries(player, cats, music) {
  const langs = ['pt', 'en', 'es'], cs = cats.length ? cats : ['skills'], n = Math.max(langs.length, cs.length), out = [];
  for (let i = 0; i < n; i++) { const l = langs[i % 3], c = cs[i % cs.length]; out.push({q: `${player} ${CATS[c][1][l]} ${MUSIC[music] || ''}`.trim(), lang: l, cat: c}); }
  return out;
}
async function searchPlayer(player, cats, F, seen) {
  const aliases = aliasesOf(player), errors = [], jobs = [];
  if (F.sources.includes('youtube')) {
    if (!S.key) errors.push('YouTube: cole a chave em Ajustes');
    else for (const q of queries(player, cats, F.music)) jobs.push(youtube(q.q, q.lang, F, S.key).then(r => r.map(x => ({...x, cat: q.cat}))));
  }
  if (F.sources.includes('commons')) for (const a of [...new Set(aliases.slice(0, 2))]) jobs.push(commons(a));
  const raw = [];
  for (const r of await Promise.allSettled(jobs)) {
    if (r.status === 'fulfilled') raw.push(...r.value);
    else { const m = r.reason?.message || String(r.reason); if (!errors.includes(m)) errors.push(m); }
  }
  const st = {brutos: raw.length, filtrados: 0, bloqueados: 0, duplicados: 0};
  const kept = [];
  for (const it of raw) {
    // Commons busca também na descrição: só fica se o jogador estiver no título
    const offTopic = it.source === 'commons' && !aliases.some(a => norm(it.title).includes(norm(a)));
    if (offTopic || !passes(it, F)) { st.filtrados++; continue; }
    const [s, why] = checkText(it);
    if (s === 'blocked') { st.bloqueados++; continue; }
    [it.score, it.detail] = score(it, aliases, F);
    Object.assign(it, {safety: s, why, player, tkey: titleKey(it.title)});
    kept.push(it);
  }
  kept.sort((a, b) => b.score - a.score);
  const out = dedupe(kept, seen); st.duplicados = kept.length - out.length;
  return {items: out, errors, st};
}
function reassign(items, players) {
  for (const it of items) {
    const t = it.title.toLowerCase();
    if (aliasesOf(it.player).some(a => t.includes(a.toLowerCase()))) continue;
    const other = players.find(p => aliasesOf(p).some(a => t.includes(a.toLowerCase())));
    if (other) it.player = other;
  }
}

async function doSearch() {
  if (!S.selPlayers.size) return toast('Escolha pelo menos um jogador');
  if (!S.F.sources.length) return toast('Escolha pelo menos uma fonte');
  const btn = $('#btnSearch'); btn.disabled = true;
  $('#searchState').innerHTML = `<div class="state"><span class="spinner"></span>Pesquisando em português, inglês e espanhol…</div>`;
  $('#results').innerHTML = '';
  try {
    const players = [...S.selPlayers], per = players.length > 1 ? Math.max(1, Math.floor(S.F.count / players.length)) : S.F.count;
    const seen = new Set(), all = [], errors = [], stats = {};
    for (const p of players) {
      const r = await searchPlayer(p, [...S.selCats], S.F, seen);
      const pick = r.items.slice(0, per);
      all.push(...pick); stats[p] = {...r.st, selecionados: pick.length};
      r.errors.forEach(e => errors.includes(e) || errors.push(e));
    }
    reassign(all, players);
    S.results = dedupe(all).slice(0, S.F.count);
    renderResults(stats, errors, players);
  } catch (e) { $('#searchState').innerHTML = `<div class="state err">${esc(e.message)}</div>`; }
  finally { btn.disabled = false; }
}

/* ---------------- render ---------------- */
const fmtNum = n => n == null ? '—' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' mi' : n >= 1e3 ? Math.round(n / 1e3) + ' mil' : String(n);
const fmtDur = s => s == null ? '?' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const initials = n => n.split(/\s+/).filter(w => w.length > 2 || n.split(' ').length === 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const inList = id => S.list.some(v => v.id === id);
const SRC = {youtube: 'YouTube', commons: 'Commons'};

function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms); }
function renderQuota() { const u = quotaUsed.units || 0; $('#quotaText').textContent = S.key ? `Cota hoje: ${Math.min(100, Math.round(u / 100))}%` : 'Sem chave'; }

function renderPlayers(filter = '') {
  const f = filter.trim().toLowerCase();
  const list = allPlayers().filter(([n, al]) => !f || [n, ...al].some(a => a.toLowerCase().includes(f)));
  $('#players').innerHTML = list.map(([n, , c1, c2]) => `<button class="player ${S.selPlayers.has(n) ? 'on' : ''}" data-name="${esc(n)}">
    <div class="avatar" style="background:linear-gradient(135deg,${c1} 0 50%,${c2} 50% 100%)">${esc(initials(n))}</div><span>${esc(n)}</span></button>`).join('');
  $('#selCount').textContent = S.selPlayers.size ? `${S.selPlayers.size} selecionado(s)` : '';
  const h = $('#addHint');
  h.hidden = !(f && !allPlayers().some(p => p[0].toLowerCase() === f));
  if (!h.hidden) h.innerHTML = `<button id="quickAdd">+ Adicionar “${esc(filter.trim())}” como jogador</button>`;
}
function renderCats() { $('#cats').innerHTML = Object.entries(CATS).map(([k, [l]]) => `<button class="chip ${S.selCats.has(k) ? 'on' : ''}" data-k="${k}">${esc(l)}</button>`).join(''); }
function renderFilters() {
  const F = S.F;
  $$('#filters .seg').forEach(seg => $$('button', seg).forEach(b => b.classList.toggle('on', String(F[seg.dataset.f] ?? '') === b.dataset.v)));
  $('#minDur').value = F.min_dur; $('#maxDur').value = F.max_dur; $('#durOut').textContent = `${F.min_dur}–${F.max_dur} s`;
  $('#vertical').checked = F.vertical; $('#hd').checked = F.hd;
  $('#srcChips').innerHTML = ['youtube', 'commons'].map(k => `<button class="chip ${F.sources.includes(k) ? 'on' : ''}" data-k="${k}">${SRC[k]}${k === 'youtube' && !S.key ? ' (sem chave)' : ''}</button>`).join('');
  $('#filterSummary').textContent = `${F.count} vídeos · ${F.min_dur}–${F.max_dur}s${F.vertical ? ' · 9:16' : ''}${F.hd ? ' · HD' : ''}${F.music ? ' · ' + F.music : ''}`;
  store.set('fsk_filters', F);
}
function card(v) {
  return `<article class="vcard" data-id="${esc(v.id)}">
    <button class="vthumb" data-act="open" aria-label="Assistir">${v.thumb ? `<img loading="lazy" src="${esc(v.thumb)}" alt="" referrerpolicy="no-referrer">` : ''}
      ${v.safety === 'review' ? '<span class="badge b-rev" style="top:8px">Confira</span>' : ''}
      <span class="badge b-src">${SRC[v.source] || v.source}</span><span class="badge b-dur">${fmtDur(v.duration)}</span></button>
    <button class="sel-box star ${inList(v.id) ? 'on' : ''}" data-act="star" aria-label="Salvar na lista"><i></i></button>
    <div class="vmeta"><p>${esc(v.title)}</p><small><span>${v.views != null ? fmtNum(v.views) + ' views' : esc(v.license)}</span><b>${Math.round(v.score || 0)} pts</b></small>
      <div class="card-acts"><a class="mini" href="${esc(v.url)}" target="_blank" rel="noopener">Abrir ↗</a><button class="mini" data-act="share">Compartilhar</button></div></div>
  </article>`;
}
function renderResults(stats, errors, players) {
  const n = S.results.length;
  let h = `<div class="state"><b>${n} vídeo(s)</b><ul>${Object.entries(stats).map(([p, s]) => `<li>${esc(p)}: ${s.selecionados} de ${s.brutos} (${s.filtrados} fora dos filtros, ${s.bloqueados} bloqueados, ${s.duplicados} repetidos)</li>`).join('')}</ul></div>`;
  if (errors.length) h += `<div class="state err"><b>Avisos</b><ul>${errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
  $('#searchState').innerHTML = h;
  $('#results').innerHTML = n ? S.results.map(card).join('') : `<div class="empty" style="grid-column:1/-1"><b>Nada encontrado</b>Tente outras categorias ou aumente a duração.</div>`;
  const cat = CATS[[...S.selCats][0] || 'skills'][0];
  $('#platformLinks').innerHTML = `<div class="links-block"><h2>Procurar também em</h2><p class="note">Abre a busca oficial de cada app. De lá, use Compartilhar → Story.</p>` +
    players.map(p => { const q = encodeURIComponent(`${p} ${cat}`), tag = encodeURIComponent(norm(p).replace(/[^a-z0-9]/g, '') + 'skills');
      return `<h2 style="font-size:16px">${esc(p)}</h2><div class="plinks"><a href="https://www.tiktok.com/search/video?q=${q}" target="_blank" rel="noopener">TikTok</a><a href="https://www.instagram.com/explore/tags/${tag}/" target="_blank" rel="noopener">Instagram</a><a href="https://www.youtube.com/results?search_query=${q}+%23shorts" target="_blank" rel="noopener">YouTube</a></div>`; }).join('') + '</div>';
}
function renderList() {
  $('#listBadge').hidden = !S.list.length; $('#listBadge').textContent = S.list.length;
  if (!S.list.length) { $('#myList').innerHTML = `<div class="empty"><b>Lista vazia</b>Toque na ★ de um vídeo para salvar aqui.</div>`; return; }
  const g = {}; for (const v of S.list) (g[v.player] ||= []).push(v);
  $('#myList').innerHTML = Object.entries(g).map(([p, vs]) => `<div class="folder"><h2>${esc(p)} <small>${vs.length}</small></h2><div class="results">${vs.map(card).join('')}</div></div>`).join('') +
    `<button class="ghost wide" id="copyAll">Copiar todos os links</button><button class="ghost wide danger" id="clearList">Limpar lista</button>`;
}
function toggleStar(v) {
  if (inList(v.id)) S.list = S.list.filter(x => x.id !== v.id);
  else S.list.unshift({id: v.id, source: v.source, url: v.url, embed: v.embed, title: v.title, channel: v.channel, player: v.player, duration: v.duration, views: v.views, likes: v.likes, thumb: v.thumb, license: v.license, score: v.score, downloadUrl: v.downloadUrl, mime: v.mime});
  store.set('fsk_list', S.list); renderList();
  $$(`.vcard[data-id="${CSS.escape(v.id)}"] .star`).forEach(b => b.classList.toggle('on', inList(v.id)));
  toast(inList(v.id) ? 'Salvo em Minha lista' : 'Removido da lista');
}
async function share(v) {
  try { if (navigator.share) { await navigator.share({title: v.title, url: v.url}); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(v.url); toast('Link copiado'); } catch { toast(v.url, 6000); }
}
async function download(v) {
  toast('Baixando…', 20000);
  try {
    const r = await fetch(v.downloadUrl); if (!r.ok) throw new Error('erro ' + r.status);
    const blob = await r.blob(), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = v.title.replace(/[\\/:*?"<>|#&'%]/g, '').slice(0, 60) + '.' + (v.mime?.split('/')[1] || 'webm');
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast('Vídeo salvo em Downloads');
  } catch (e) { toast('Falhou: ' + e.message); }
}
const findV = id => S.results.find(v => v.id === id) || S.list.find(v => v.id === id);

/* ---------------- modal ---------------- */
const modal = $('#modal');
const openModal = h => { $('#modalBody').innerHTML = h; modal.showModal(); };
$('#modalClose').onclick = () => modal.close();
modal.addEventListener('close', () => { $('#modalBody').innerHTML = ''; });
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
function openVideo(v) {
  const player = v.embed ? `<iframe class="player-frame" src="${esc(v.embed)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
    : v.downloadUrl ? `<video class="player-frame" src="${esc(v.downloadUrl)}" controls playsinline></video>` : '';
  openModal(`${player}<h3>${esc(v.title)}</h3>
    <dl class="kv"><dt>Jogador</dt><dd>${esc(v.player)}</dd><dt>Canal</dt><dd>${esc(v.channel)}</dd><dt>Duração</dt><dd>${fmtDur(v.duration)}</dd>
    ${v.views != null ? `<dt>Views</dt><dd>${fmtNum(v.views)} · ${fmtNum(v.likes)} curtidas</dd>` : ''}<dt>Licença</dt><dd>${esc(v.license)}</dd></dl>
    <a class="cta sm share-cta" href="${esc(v.url)}" target="_blank" rel="noopener">${v.source === 'youtube' ? 'ABRIR NO YOUTUBE PARA POSTAR' : 'ABRIR PÁGINA DO VÍDEO'}</a>
    <button class="ghost wide" id="mShare">Compartilhar link</button>
    <button class="ghost wide" id="mStar">${inList(v.id) ? '★ Remover da lista' : '☆ Salvar em Minha lista'}</button>
    ${v.downloadUrl ? `<button class="ghost wide" id="mDl">Baixar (licença livre: ${esc(v.license)})</button>` : ''}
    ${v.source === 'youtube' ? `<ol class="howto"><li>Toque no botão verde: abre no app do YouTube.</li><li>Toque em <b>Compartilhar → Instagram → Stories</b>.</li><li>O crédito do autor vai junto.</li></ol>` : ''}`);
  $('#mShare').onclick = () => share(v);
  $('#mStar').onclick = () => { toggleStar(v); modal.close(); };
  if ($('#mDl')) $('#mDl').onclick = () => download(v);
}

/* ---------------- pacotão ---------------- */
async function pacotao() {
  if (!S.key) { toast('Cole a chave do YouTube em Ajustes primeiro'); return go('settings'); }
  $('#btnPacotao').disabled = true;
  openModal(`<h3>Montando o pacotão…</h3><p><span class="spinner"></span><span id="pkProg">Começando…</span></p>`);
  const seen = new Set(S.list.map(v => v.id)), chosen = [], per = {}, errors = [];
  const F = {...S.F, sources: ['youtube']};
  try {
    for (const [p, n] of PACOTAO) {
      if ($('#pkProg')) $('#pkProg').textContent = `Pesquisando ${p}…`;
      const r = await searchPlayer(p, ['skills', 'gols', 'edits'], F, seen);
      const pick = r.items.slice(0, n); chosen.push(...pick); per[p] = [pick.length, n];
      r.errors.forEach(e => errors.includes(e) || errors.push(e));
      if (r.errors.some(e => /cota|chave/.test(e))) break;
    }
    reassign(chosen, PACOTAO.map(p => p[0]));
    for (const v of chosen) if (!inList(v.id)) S.list.push({...v, tags: undefined, description: undefined});
    store.set('fsk_list', S.list); renderList();
    const total = chosen.length;
    openModal(`<h3>Pacotão: ${total} de 50 vídeos</h3><p>Todos foram salvos em <b>Minha lista</b>, separados por jogador.</p>
      <div class="scorebars">${Object.entries(per).map(([p, [a, b]]) => `<div><span>${esc(p)}</span><div class="bar"><i style="width:${a / b * 100}%"></i></div></div>`).join('')}</div>
      ${errors.length ? `<div class="state err"><ul>${errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
      <button class="cta sm" id="goList">VER MINHA LISTA</button>`);
    $('#goList').onclick = () => { modal.close(); go('list'); };
  } catch (e) { openModal(`<h3>Não deu certo</h3><p>${esc(e.message)}</p>`); }
  finally { $('#btnPacotao').disabled = false; }
}

/* ---------------- eventos ---------------- */
function go(v) {
  S.view = v;
  $$('.view').forEach(el => el.classList.toggle('active', el.id === 'v-' + v));
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'list') renderList();
  scrollTo({top: 0});
}
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); };
$('#players').onclick = e => { const b = e.target.closest('.player'); if (!b) return; const n = b.dataset.name; S.selPlayers.has(n) ? S.selPlayers.delete(n) : S.selPlayers.add(n); store.set('fsk_players', [...S.selPlayers]); renderPlayers($('#q').value); };
$('#q').oninput = e => renderPlayers(e.target.value);
$('#q').onkeydown = e => {
  if (e.key !== 'Enter') return;
  const f = e.target.value.trim().toLowerCase(), p = allPlayers().find(([n, al]) => [n, ...al].some(a => a.toLowerCase().includes(f)));
  if (p) { S.selPlayers = new Set([p[0]]); store.set('fsk_players', [p[0]]); e.target.value = ''; renderPlayers(); doSearch(); }
};
$('#addHint').onclick = e => { if (!e.target.closest('#quickAdd')) return; addPlayer($('#q').value.trim(), []); $('#q').value = ''; };
function addPlayer(name, aliases) {
  if (!name || allPlayers().some(p => p[0].toLowerCase() === name.toLowerCase())) return toast('Jogador já existe');
  S.custom.push({name, aliases}); store.set('fsk_custom', S.custom); S.selPlayers.add(name); store.set('fsk_players', [...S.selPlayers]); renderPlayers(); toast(name + ' adicionado');
}
$('#cats').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k; S.selCats.has(k) ? S.selCats.delete(k) : S.selCats.add(k); store.set('fsk_cats', [...S.selCats]); renderCats(); };
$('#filters').onclick = e => {
  const b = e.target.closest('.seg button'); if (b) { const f = b.closest('.seg').dataset.f; S.F[f] = f === 'count' ? +b.dataset.v : b.dataset.v; renderFilters(); }
  const c = e.target.closest('#srcChips .chip'); if (c) { const k = c.dataset.k; S.F.sources = S.F.sources.includes(k) ? S.F.sources.filter(x => x !== k) : [...S.F.sources, k]; renderFilters(); }
};
for (const id of ['minDur', 'maxDur']) $('#' + id).oninput = () => { let a = +$('#minDur').value, b = +$('#maxDur').value; if (a > b) id === 'minDur' ? b = a : a = b; S.F.min_dur = a; S.F.max_dur = b; renderFilters(); };
$('#vertical').onchange = e => { S.F.vertical = e.target.checked; renderFilters(); };
$('#hd').onchange = e => { S.F.hd = e.target.checked; renderFilters(); };
$('#btnSearch').onclick = doSearch;
$('#btnPacotao').onclick = pacotao;
document.addEventListener('click', e => {
  const c = e.target.closest('.vcard'); if (!c) return;
  const act = e.target.closest('[data-act]')?.dataset.act, v = findV(c.dataset.id); if (!v || !act) return;
  if (act === 'open') openVideo(v); else if (act === 'star') toggleStar(v); else if (act === 'share') share(v);
});
$('#myList').addEventListener('click', async e => {
  if (e.target.id === 'copyAll') { try { await navigator.clipboard.writeText(S.list.map(v => `${v.player} — ${v.title}\n${v.url}`).join('\n\n')); toast('Links copiados'); } catch { toast('Não foi possível copiar'); } }
  if (e.target.id === 'clearList') { if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Toque de novo para confirmar'; return; } S.list = []; store.set('fsk_list', []); renderList(); }
});
$('#keyForm').onsubmit = async e => {
  e.preventDefault();
  const k = $('#ytKey').value.trim(); if (!k && !S.key) return toast('Cole a chave');
  if (k) { S.key = k; store.set('fsk_key', k); }
  $('#keyState').innerHTML = `<div class="state"><span class="spinner"></span>Testando…</div>`;
  try {
    await getJSON('https://www.googleapis.com/youtube/v3/videos?' + new URLSearchParams({part: 'id', id: 'dQw4w9WgXcQ', key: S.key})); spend(1);
    $('#keyState').innerHTML = `<div class="state">✓ Chave funcionando. Pode pesquisar!</div>`; $('#ytKey').value = ''; setupHint(); renderFilters();
  } catch (err) { $('#keyState').innerHTML = `<div class="state err">${esc(err.message)}</div>`; }
};
$('#playerForm').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); addPlayer(String(fd.get('name')).trim(), String(fd.get('aliases') || '').split(',').map(s => s.trim()).filter(Boolean)); e.target.reset(); };
$('#btnReset').onclick = e => { if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Toque de novo: apaga chave, lista e ajustes'; return; } try { localStorage.clear(); } catch {} location.reload(); };
function setupHint() {
  $('#setupHint').innerHTML = S.key ? '' : `<div class="state err" style="margin-top:14px"><b>Primeiro passo:</b> cole a chave do YouTube em <button class="mini" id="goSet" style="display:inline-flex">Ajustes</button></div>`;
  $('#goSet')?.addEventListener('click', () => go('settings'));
  $('#ytKey').placeholder = S.key ? '•••• salva (cole outra para trocar)' : 'cole a chave (começa com AIza…)';
  renderQuota();
}

renderPlayers(); renderCats(); renderFilters(); renderList(); setupHint();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
