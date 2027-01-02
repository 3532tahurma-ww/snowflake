const $ = s => document.querySelector(s);
const RECENT_KEY = 'snowflake.recent';
const FAV_KEY = 'snowflake.favs';
const REPO_KEY = 'snowflake.repos';
const THEME_KEY = 'snowflake.theme';
const OPENS_KEY = 'snowflake.opens';
const SORT_KEY = 'snowflake.sort';
const COMMIT_KEY = 'snowflake.commits';
const ADULT_KEY = 'snowflake.adult';
// SHA-256 of the 18+ password
const ADULT_PASS_HASH = 'f30d3ce7a92a398fc5c489d0e45dc48ead467fdc0fd00a04c6485cb25cdef284';
const DAY = 86400000;
const NEW_DAYS = 14;
const UPDATED_DAYS = 7;

const gradient = app => `linear-gradient(135deg, ${app.colors[0]}, ${app.colors[1]})`;
const byId = id => APPS.find(a => a.id === id);

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));

// 18+ apps stay out of the catalog until unlocked in settings
const adultOn = load(ADULT_KEY, false) === true;
if (!adultOn) for (let i = APPS.length - 1; i >= 0; i--) if (APPS[i].adult) APPS.splice(i, 1);

/* ---------- Status (is the app reachable?) ---------- */
const status = {}; // id -> 'checking' | 'up' | 'down'
const STATUS_TEXT = { checking: 'Kontrol ediliyor…', up: 'Çalışıyor', down: 'Ulaşılamıyor', offline: 'Çevrimdışısın' };

async function checkApp(app) {
  status[app.id] = 'checking';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(app.url, { cache: 'no-store', signal: ctrl.signal });
    status[app.id] = res.ok ? 'up' : 'down';
  } catch {
    try {
      await fetch(app.url, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
      status[app.id] = 'up';
    } catch {
      status[app.id] = 'down';
    }
  }
  clearTimeout(timer);
  paintStatus(app.id);
}
function checkAll() {
  if (navigator.onLine) return APPS.forEach(checkApp);
  APPS.forEach(a => { status[a.id] = 'offline'; paintStatus(a.id); });
}
function paintStatus(id) {
  const s = status[id] || 'checking';
  document.querySelectorAll(`[data-status="${id}"]`).forEach(el => {
    el.className = el.classList.contains('status-line') ? `status-line ${s}` : `dot ${s}`;
    el.title = STATUS_TEXT[s];
    if (el.classList.contains('status-line')) el.textContent = STATUS_TEXT[s];
  });
}

/* ---------- Dates (new / updated) from GitHub ---------- */
const dates = {}; // id -> { added: ms, updated: ms }

function repoOf(app) {
  const u = new URL(app.url);
  return { owner: u.hostname.split('.')[0], repo: u.pathname.split('/')[1] };
}
function applyDates(repos) {
  for (const app of APPS) {
    const r = repos[repoOf(app).repo] || {};
    const added = app.added || r.created;
    const updated = app.updated || r.pushed;
    dates[app.id] = { added: added ? Date.parse(added) : 0, updated: updated ? Date.parse(updated) : 0 };
  }
}
async function loadDates() {
  const cached = load(REPO_KEY, null);
  if (cached) applyDates(cached.data);
  if (cached && Date.now() - cached.at < 3600000) return;
  const owners = [...new Set(APPS.map(a => repoOf(a).owner))];
  try {
    const data = {};
    for (const owner of owners) {
      const res = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&sort=pushed`);
      if (!res.ok) throw new Error(res.status);
      for (const r of await res.json()) data[r.name] = { created: r.created_at, pushed: r.pushed_at };
    }
    save(REPO_KEY, { at: Date.now(), data });
    applyDates(data);
    renderFresh();
    renderNews();
    if (current && !$('#detail').hidden) paintAppNews(current);
    renderPromos();
    renderGrid();
    renderGames();
    renderMadam();
    renderCategory();
  } catch { /* offline or rate-limited: keep cached dates */ }
}
function badgeOf(app) {
  const d = dates[app.id];
  if (!d) return null;
  if (d.added && Date.now() - d.added < NEW_DAYS * DAY) return { cls: 'new', text: 'YENİ' };
  if (d.updated && Date.now() - d.updated < UPDATED_DAYS * DAY) return { cls: 'upd', text: 'GÜNCELLENDİ' };
  return null;
}
const fmtDate = ms => new Date(ms).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- Favorites & recent ---------- */
const getFavs = () => load(FAV_KEY, []);
const isFav = id => getFavs().includes(id);
function toggleFav(id) {
  const favs = getFavs();
  save(FAV_KEY, favs.includes(id) ? favs.filter(f => f !== id) : [id, ...favs]);
  document.querySelectorAll(`[data-fav="${id}"]`).forEach(paintFav);
  renderLibrary();
}
function paintFav(el) {
  const on = isFav(el.dataset.fav);
  el.classList.toggle('on', on);
  el.textContent = el.classList.contains('fav-btn') ? (on ? '★ Favoride' : '☆ Favori') : (on ? '★' : '☆');
  el.title = on ? 'Favorilerden çıkar' : 'Favorilere ekle';
}
function favEl(app, cls = 'star') {
  const b = document.createElement('button');
  b.className = cls;
  b.dataset.fav = app.id;
  b.onclick = e => { e.stopPropagation(); toggleFav(app.id); };
  paintFav(b);
  return b;
}

const getRecent = () => load(RECENT_KEY, []);
function markOpened(app) {
  const list = getRecent().filter(r => r.id !== app.id);
  list.unshift({ id: app.id, at: Date.now() });
  save(RECENT_KEY, list.slice(0, 30));
  const opens = getOpens();
  opens[app.id] = (opens[app.id] || 0) + 1;
  save(OPENS_KEY, opens);
  renderLibrary();
  if (sortBy === 'opens') renderGrid();
}
const getOpens = () => load(OPENS_KEY, {});

/* ---------- Building blocks ---------- */
// Icon with emoji fallback if the image is missing or fails to load
function iconEl(app, cls = '', withStatus = false) {
  const el = document.createElement('div');
  el.className = `icon ${cls}`;
  el.style.background = gradient(app);
  el.textContent = app.emoji || app.name[0];
  if (app.icon) {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => img.remove();
    img.src = app.icon;
    el.appendChild(img);
  }
  if (!withStatus) return el;
  const wrap = document.createElement('div');
  wrap.className = 'icon-wrap';
  const dot = document.createElement('span');
  dot.dataset.status = app.id;
  wrap.append(el, dot);
  queueMicrotask(() => paintStatus(app.id));
  return wrap;
}

// Fills a banner with a screenshot (falls back to the app gradient)
function fillBanner(el, app, src = app.shots?.[0]) {
  el.style.background = gradient(app);
  el.querySelectorAll('.shot').forEach(n => n.remove());
  if (!src) return;
  const img = new Image();
  img.className = 'shot';
  img.alt = '';
  img.loading = 'lazy';
  img.onerror = () => img.remove();
  img.src = src;
  el.prepend(img);
}

function badgesHtml(app) {
  const b = badgeOf(app);
  return `<div class="badges">${b ? `<span class="badge ${b.cls}">${b.text}</span>` : ''}${app.adult ? '<span class="badge adult">18+</span>' : ''}</div>`;
}

// The viewer or the mobile launcher covers the whole page, so nothing behind it needs to move
const covered = () => document.body.matches('.viewing, .launching');

/* ---------- In-app viewer ---------- */
const viewer = $('#viewer');
let frame = $('#vFrame');
const FRAME_TIMEOUT = 12000;
let frameTimer;

// Cross-origin frames can't be inspected, so a missing load event within the timeout counts as a failure
function showFrameError(text) {
  clearTimeout(frameTimer);
  $('#vLoading').hidden = true;
  $('#vErrorText').textContent = text;
  pill.hidden = false; // always leave a way back from an app that does not open
  $('#vError').hidden = false;
}
function loadFrame(url) {
  clearTimeout(frameTimer);
  $('#vError').hidden = true;
  $('#vLoading').hidden = false;
  // A new frame for every load: a reused one adds its own entries to the browser history and holds on to the old app's memory
  const next = frame.cloneNode(false);
  next.src = url;
  next.onload = () => {
    if (frame !== next || !navigator.onLine) return;
    clearTimeout(frameTimer);
    $('#vLoading').hidden = $('#vError').hidden = true;
  };
  frame.remove();
  frame = next;
  $('.viewer-stage').prepend(frame);
  if (!navigator.onLine) return showFrameError('Çevrimdışısın. Bağlantın gelince tekrar dene.');
  frameTimer = setTimeout(() => showFrameError('Uygulama yanıt vermiyor ya da içeride açılmayı engelliyor olabilir. Yeni sekmede açmayı dene.'), FRAME_TIMEOUT);
}

let viewing;
// url: a page inside the app, when a link leads deeper than its start page
function openApp(app, url = app.url) {
  stopArcade();
  viewing = app;
  markOpened(app);
  $('#vTitle').replaceChildren(iconEl(app, 'tiny'), Object.assign(document.createElement('span'), { textContent: app.name }));
  $('#vTab').href = $('#vErrorTab').href = url;
  pill.style.cssText = `--a1:${app.colors[0]};--a2:${app.colors[1]}`;
  $('#vFav').dataset.fav = app.id;
  paintFav($('#vFav'));
  pill.hidden = load(PILL_OFF_KEY, false);
  toggleMenu(false);
  loadFrame(url);
  viewer.hidden = false;
  document.body.classList.add('viewing');
  // Switching apps inside the viewer replaces the entry, so "back" always returns to Snowflake
  const entry = `?app=${encodeURIComponent(app.id)}`;
  if (!history.state?.viewer) history.pushState({ viewer: app.id }, '', entry);
  else if (history.state.viewer !== app.id) history.replaceState({ viewer: app.id }, '', entry);
}
function closeViewer() {
  viewer.hidden = true;
  document.body.classList.remove('viewing');
  clearTimeout(frameTimer);
  frame.remove();
}
// Not history.back(): pages visited inside the app are in the history too, so it could stay in the app
function leaveViewer() {
  closeViewer();
  history.replaceState($('#launcher').hidden ? null : { launcher: true }, '', './');
}
$('#vBack').onclick = leaveViewer;
$('#vReload').onclick = $('#vRetry').onclick = () => loadFrame($('#vTab').href);
$('#vTab').onclick = $('#vErrorTab').onclick = () => setTimeout(leaveViewer);
$('#vSwitch').onclick = () => openPalette();
$('#vFav').onclick = () => viewing && toggleFav(viewing.id);
$('#vInfo').onclick = () => { const app = viewing; leaveViewer(); showDetail(app); };
$('#vShare').onclick = () => viewing && shareApp(viewing, $('#vShare'));

/* ---------- Viewer pill: floating menu, draggable to any corner, tucks into the edge when idle ---------- */
const PILL_KEY = 'snowflake.pill';
const PILL_OFF_KEY = 'snowflake.pillOff';
const pill = $('#vPill');
const vMenu = $('#vMenu');
const pillBtn = $('#vMenuBtn');
let pillIdle, drag;
pill.dataset.corner = load(PILL_KEY, 'tl');

function wakePill() {
  pill.classList.remove('idle');
  clearTimeout(pillIdle);
  pillIdle = setTimeout(() => {
    if (!vMenu.hidden) return;
    if (drag || pill.matches(':hover') && matchMedia('(hover: hover)').matches) return wakePill();
    pill.classList.add('idle');
  }, 2500);
}
function setPillOff(off) {
  save(PILL_OFF_KEY, off);
  pill.hidden = off;
  $('#sPill').checked = !off;
}
$('#sPill').checked = !load(PILL_OFF_KEY, false);
$('#sPill').onchange = e => setPillOff(!e.target.checked);
$('#vHide').onclick = () => setPillOff(true);
$('#vHandle').onclick = $('#vHandle').onfocus = wakePill;
function toggleMenu(open = vMenu.hidden) {
  vMenu.hidden = !open;
  pillBtn.setAttribute('aria-expanded', open);
  wakePill();
}
pill.addEventListener('pointerenter', wakePill);
vMenu.addEventListener('click', e => { if (e.target.closest('button, a')) toggleMenu(false); });
document.addEventListener('click', e => { if (!vMenu.hidden && !pill.contains(e.target)) toggleMenu(false); });
addEventListener('blur', () => { if (!vMenu.hidden) toggleMenu(false); }); // focus moved into the app frame

pillBtn.addEventListener('pointerdown', e => {
  drag = { x: e.clientX, y: e.clientY, moved: false };
  pillBtn.setPointerCapture(e.pointerId);
});
pillBtn.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  drag.moved = true;
  pill.classList.add('dragging');
  pill.style.translate = `${dx}px ${dy}px`;
});
function endDrag(e, cancelled) {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  pill.classList.remove('dragging');
  pill.style.translate = '';
  if (cancelled) return;
  if (!moved) return toggleMenu();
  pill.dataset.corner = (e.clientY < innerHeight / 2 ? 't' : 'b') + (e.clientX < innerWidth / 2 ? 'l' : 'r');
  save(PILL_KEY, pill.dataset.corner);
  toggleMenu(false);
}
pillBtn.addEventListener('pointerup', e => endDrag(e, false));
pillBtn.addEventListener('pointercancel', e => endDrag(e, true));
pillBtn.addEventListener('click', e => { if (e.detail === 0) toggleMenu(); }); // keyboard activation
addEventListener('popstate', e => {
  if (e.state?.viewer && byId(e.state.viewer)) openApp(byId(e.state.viewer));
  else if (!viewer.hidden) closeViewer();
  else hideLauncher();
});

/* ---------- Hero carousel ---------- */
const featured = FEATURED.map(byId).filter(Boolean);
let heroIndex = 0;
let heroTimer;

function renderHero() {
  const app = featured[heroIndex];
  const hero = $('#hero');
  hero.innerHTML = `
    <div class="hero-art"></div>
    <div class="hero-info">
      <span class="label">Öne Çıkan · ${escapeHtml(app.category)}${app.adult ? ' · 18+' : ''}</span>
      <h1>${escapeHtml(app.name)}</h1>
      <p>${escapeHtml(app.tagline)}</p>
      <div class="tags">${app.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
      <div class="actions">
        <button class="btn primary" data-act="open">▶ Aç</button>
        <button class="btn ghost" data-act="info">Detaylar</button>
      </div>
    </div>`;
  const art = hero.querySelector('.hero-art');
  fillBanner(art, app);
  if (!app.shots?.length) art.appendChild(iconEl(app, 'solo'));
  art.onclick = () => showDetail(app);
  hero.querySelector('.actions').appendChild(favEl(app, 'btn ghost fav-btn'));
  hero.querySelector('[data-act=open]').onclick = () => openApp(app);
  hero.querySelector('[data-act=info]').onclick = () => showDetail(app);

  $('#heroDots').innerHTML = featured.map((_, i) => `<button class="${i === heroIndex ? 'on' : ''}" aria-label="${i + 1}"></button>`).join('');
  $('#heroDots').querySelectorAll('button').forEach((b, i) => b.onclick = () => { heroIndex = i; renderHero(); restartHero(); });
}
function restartHero() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => { if (document.hidden || covered()) return; heroIndex = (heroIndex + 1) % featured.length; renderHero(); }, 6000);
}

/* ---------- New & updated row ---------- */
function renderFresh() {
  const list = APPS.filter(badgeOf)
    .sort((a, b) => Math.max(dates[b.id].added, dates[b.id].updated) - Math.max(dates[a.id].added, dates[a.id].updated));
  $('#freshWrap').hidden = list.length === 0;
  $('#fresh').replaceChildren(...list.map(app => {
    const b = badgeOf(app);
    const d = dates[app.id];
    const el = document.createElement('article');
    el.className = 'fresh-card';
    el.innerHTML = `
      <div class="fresh-banner"></div>
      <div class="fresh-info">
        <div>
          <h3>${escapeHtml(app.name)}</h3>
          <span class="muted small">${b.cls === 'new' ? 'Eklendi' : 'Güncellendi'}: ${fmtDate(b.cls === 'new' ? d.added : d.updated)}</span>
        </div>
      </div>`;
    fillBanner(el.querySelector('.fresh-banner'), app);
    el.querySelector('.fresh-info').prepend(iconEl(app, 'small'));
    el.onclick = () => showDetail(app);
    return el;
  }));
}

/* ---------- Snowflake News ---------- */
const NEWS_PAGE = 12;
const NEWS_FILTERS = {
  'Tümü': () => true,
  'Snowflake': p => !p.app,
  'Uygulamalar': p => p.app && !isGame(p.app),
  'Oyunlar': p => p.app && isGame(p.app),
  'Favorilerim': p => p.app && isFav(p.app.id)
};
let newsFilter = 'Tümü';
let newsShown = NEWS_PAGE;

// Written posts (news.js) plus a release and an update post for every app with known dates
function newsPosts() {
  const written = NEWS.filter(p => !p.app || byId(p.app)).map(p => ({ ...p, app: p.app && byId(p.app), at: Date.parse(p.date) }));
  const auto = [];
  for (const app of APPS) {
    const { added = 0, updated = 0 } = dates[app.id] || {};
    if (added) auto.push({ auto: true, app, at: added, type: 'Yayınlandı', title: `${app.name} yayında`, body: app.description });
    const told = written.some(p => p.app === app && Math.abs(p.at - updated) < 2 * DAY);
    if (updated - added > DAY && !told) auto.push({ auto: true, app, at: updated, type: 'Güncelleme', title: `${app.name} güncellendi`, body: app.tagline });
  }
  return [...written, ...auto].sort((a, b) => b.at - a.at);
}
const newsItemsHtml = p => p.items?.length ? `<ul>${p.items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : '';

function newsEl(p) {
  const el = document.createElement('article');
  el.className = p.auto ? 'news-post compact' : 'news-post';
  const img = p.img || p.app?.shots?.[0];
  el.innerHTML = `
    ${img ? '<div class="news-img"></div>' : ''}
    <div class="news-body">
      <div class="news-meta">
        <strong>${escapeHtml(p.app ? p.app.name : 'Snowflake')}</strong>
        <span class="tag cat">${escapeHtml(p.type)}</span>
        <time class="muted small">${fmtDate(p.at)}</time>
      </div>
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.body || '')}</p>
      ${newsItemsHtml(p)}
      ${p.page ? '<button class="btn ghost small-btn news-read">Devamını oku →</button>' : ''}
    </div>`;
  const icon = p.app ? iconEl(p.app, 'small') : Object.assign(new Image(), { src: 'icons/icon.svg', alt: '', className: 'news-logo' });
  el.querySelector('.news-meta').prepend(icon);
  if (img) {
    const shot = Object.assign(new Image(), { src: img, alt: '', loading: 'lazy' });
    el.querySelector('.news-img').appendChild(shot);
    if (!p.app) el.querySelector('.news-img').onclick = () => openLightbox([img], 0);
  }
  if (p.app) {
    el.classList.add('link');
    el.onclick = () => (p.page ? showPost(p) : showDetail(p.app));
  }
  return el;
}
function renderNews() {
  $('#newsChips').replaceChildren(...Object.keys(NEWS_FILTERS).map(name => {
    const b = document.createElement('button');
    b.className = name === newsFilter ? 'chip on' : 'chip';
    b.textContent = name;
    b.onclick = () => { newsFilter = name; newsShown = NEWS_PAGE; renderNews(); };
    return b;
  }));
  const list = newsPosts().filter(NEWS_FILTERS[newsFilter]);
  $('#newsFeed').replaceChildren(...list.slice(0, newsShown).map(newsEl));
  $('#newsMore').hidden = list.length <= newsShown;
  const noDates = !Object.values(dates).some(d => d.added || d.updated);
  $('#newsNote').hidden = !noDates || newsFilter === 'Snowflake';
  $('#newsEmpty').hidden = list.length > 0 || !$('#newsNote').hidden;
}
$('#newsMore').onclick = () => { newsShown += NEWS_PAGE; renderNews(); };

// A post with a page of its own (page in news.js)
let postReturn = 'news';
function showPost(p) {
  const cur = VIEWS.find(v => v !== 'post' && !$(`#${v}`).hidden);
  // Coming back from the app page this post opened: keep the earlier way back
  if (cur && !(cur === 'detail' && detailReturn === 'post')) postReturn = cur;
  $('#postMeta').innerHTML = `<strong>${escapeHtml(p.app ? p.app.name : 'Snowflake')}</strong><span class="tag cat">${escapeHtml(p.type)}</span><time class="muted small">${fmtDate(p.at)}</time>`;
  if (p.app) $('#postMeta').prepend(iconEl(p.app, 'small'));
  $('#postTitle').textContent = p.title;
  $('#postText').innerHTML = p.page;
  const img = p.img || p.app?.shots?.[0];
  const pics = [...$('#postText').querySelectorAll('figure img')];
  const all = [img, ...pics.map(i => i.getAttribute('src'))].filter(Boolean);
  $('#postCover').hidden = !img;
  $('#postCover').replaceChildren(...(img ? [Object.assign(new Image(), { src: img, alt: '' })] : []));
  $('#postCover').onclick = () => openLightbox(all, 0);
  pics.forEach((el, i) => el.onclick = () => openLightbox(all, i + all.length - pics.length));
  $('#postActions').innerHTML = p.app ? `<button class="btn primary">${isGame(p.app) ? '▶ Oyna' : '▶ Aç'}</button><button class="btn ghost">Detaylar</button>` : '';
  if (p.app) {
    const [open, info] = $('#postActions').children;
    open.onclick = () => openApp(p.app);
    info.onclick = () => (postReturn === 'detail' ? goView('detail') : showDetail(p.app));
  }
  goView('post');
}
$('#postBack').onclick = () => goView(postReturn);

// The app's own posts on its page
function paintAppNews(app) {
  const list = newsPosts().filter(p => p.app === app);
  $('#dNews').hidden = list.length === 0;
  $('#dNews').innerHTML = '<h4>Güncellemeler</h4>' + list.map(p => `
    <article>
      <div class="news-meta"><time class="muted small">${fmtDate(p.at)}</time><span class="tag cat">${escapeHtml(p.type)}</span></div>
      <h5>${escapeHtml(p.title)}</h5>
      ${p.auto ? '' : `<p>${escapeHtml(p.body || '')}</p>${newsItemsHtml(p)}`}
      ${p.page ? '<button class="btn ghost small-btn news-read">Devamını oku →</button>' : ''}
    </article>`).join('');
  const pages = list.filter(p => p.page);
  $('#dNews').querySelectorAll('.news-read').forEach((b, i) => b.onclick = () => showPost(pages[i]));
}

/* ---------- Categories ---------- */const catOf = name => CATEGORIES.find(c => c.name === name) || { name, emoji: '📦', desc: '', colors: ['#0284c7', '#6366f1'] };
const catStyle = c => `--c1:${c.colors[0]};--c2:${c.colors[1]}`;
const usedCats = (() => {
  const used = new Set(APPS.map(a => a.category));
  return [...CATEGORIES.map(c => c.name).filter(n => used.has(n)), ...[...used].filter(n => !CATEGORIES.some(c => c.name === n))];
})();
const appsIn = cat => APPS.filter(a => a.category === cat);
// Game studios (games: true) live in Snowflake Games instead of the app categories
const appCats = usedCats.filter(n => !catOf(n).games);
const studios = usedCats.filter(n => catOf(n).games);
const isGame = app => studios.includes(app.category);

/* ---------- Companies (companies.js, edited with editor.bat) ---------- */
const companyOf = app => COMPANY_DATA.companies.find(c => c.id === COMPANY_DATA.apps[app.id]);
const appsOfCompany = c => APPS.filter(a => COMPANY_DATA.apps[a.id] === c.id);
// A company whose apps are all hidden (18+) stays hidden too
const companies = COMPANY_DATA.companies.filter(c => appsOfCompany(c).length || !Object.values(COMPANY_DATA.apps).includes(c.id));

function paintLogo(el, c) {
  el.style.background = `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})`;
  el.textContent = c.name.slice(0, 1);
  if (!c.logo) return;
  const img = new Image();
  img.alt = '';
  img.src = c.logo;
  img.onerror = () => img.remove();
  el.append(img);
}
function paintCompanyCard(el, c) {
  el.innerHTML = `
    <span class="company-logo"></span>
    <span class="company-info">
      <strong>${escapeHtml(c.name)}</strong>
      <span class="muted">${escapeHtml(c.purpose || '')}</span>
      <small>${appsOfCompany(c).length} uygulama</small>
    </span>`;
  paintLogo(el.querySelector('.company-logo'), c);
  el.onclick = () => goCompany(c);
  return el;
}
const companyCardEl = c => paintCompanyCard(Object.assign(document.createElement('button'), { className: 'company-card' }), c);

function goCompany(c) {
  const apps = appsOfCompany(c);
  $('#company').style.cssText = catStyle(c);
  paintLogo($('#cLogo'), c);
  $('#cName').textContent = c.name;
  $('#cPurpose').textContent = c.purpose || '';
  $('#cCount').textContent = apps.length;
  $('#cGrid').replaceChildren(...apps.map(cardEl));
  goView('company');
}
function renderCompanies() {
  $('#companyGrid').replaceChildren(...companies.map(companyCardEl));
  $('#homeCompanies').replaceChildren(...companies.map(companyCardEl));
}

/* ---------- Category panel ---------- */
let openCat = null;
let catReturn = 'home';

function goCategory(name) {
  const cur = document.querySelector('.tab.active')?.dataset.view;
  if (cur) catReturn = cur;
  openCat = name;
  renderCategory();
  showView('category');
  scrollTo(0, 0);
}

function renderCategory() {
  if (!openCat) return;
  const c = catOf(openCat);
  const apps = appsIn(openCat);
  $('#category').style.cssText = catStyle(c);
  $('#catEmoji').textContent = c.emoji;
  $('#catName').textContent = c.name;
  $('#catDesc').textContent = c.desc;
  $('#catCount').textContent = apps.length;
  $('#catIcons').replaceChildren(...apps.slice(0, 8).map(a => iconEl(a, 'small')));
  $('#catGrid').replaceChildren(...apps.map(cardEl));
}
$('#catBack').onclick = () => { showView(catReturn); scrollTo(0, 0); };

function renderCatTiles() {
  $('#catTiles').replaceChildren(...appCats.map(name => {
    const c = catOf(name);
    const apps = appsIn(name);
    const el = document.createElement('button');
    el.className = 'cat-tile';
    el.style.cssText = catStyle(c);
    el.innerHTML = `
      <span class="cat-emoji">${c.emoji}</span>
      <span class="cat-name">${escapeHtml(name)}</span>
      <span class="cat-count">${apps.length} uygulama</span>
      ${c.desc ? `<span class="cat-desc clamp">${escapeHtml(c.desc)}</span>` : ''}
      <span class="cat-icons"></span>`;
    el.querySelector('.cat-icons').append(...apps.slice(0, 4).map(a => iconEl(a, 'tiny')));
    el.onclick = () => goCategory(name);
    return el;
  }));
}

function shelfCardEl(app) {
  const el = document.createElement('article');
  el.className = 'fresh-card';
  el.innerHTML = `
    <div class="fresh-banner"></div>
    <div class="fresh-info">
      <div>
        <h3>${escapeHtml(app.name)}</h3>
        <span class="muted small clamp">${escapeHtml(app.tagline)}</span>
        ${badgesHtml(app)}
      </div>
    </div>`;
  fillBanner(el.querySelector('.fresh-banner'), app);
  el.querySelector('.fresh-info').prepend(iconEl(app, 'small', true));
  el.onclick = () => showDetail(app);
  return el;
}

function miniEl(app) {
  const b = document.createElement('button');
  b.className = 'mini';
  b.append(iconEl(app, 'small'), Object.assign(document.createElement('span'), { textContent: app.name }));
  b.onclick = () => openApp(app);
  return b;
}
function renderContinue() {
  const favs = getFavs().map(byId).filter(Boolean);
  $('#favRowWrap').hidden = favs.length === 0;
  $('#favRow').replaceChildren(...favs.map(miniEl));

  const recent = getRecent().map(r => byId(r.id)).filter(Boolean).slice(0, 8);
  $('#continueWrap').hidden = recent.length === 0;
  $('#continue').replaceChildren(...recent.map(miniEl));
}

/* ---------- Grid ---------- */
let activeCat = 'Tümü';

function renderChips() {
  const cats = ['Tümü', ...appCats];
  $('#chips').innerHTML = cats.map(c => `<button class="chip ${c === activeCat ? 'on' : ''}">${c === 'Tümü' ? '' : catOf(c).emoji + ' '}${escapeHtml(c)}</button>`).join('');
  $('#chips').querySelectorAll('.chip').forEach((b, i) => b.onclick = () => { activeCat = cats[i]; renderChips(); renderGrid(); });
}

function cardEl(app) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-banner"></div>
    <div class="card-body">
      <div class="card-head">
        <div>
          <h3>${escapeHtml(app.name)}</h3>
          ${companyOf(app) ? `<small class="card-company">${escapeHtml(companyOf(app).name)}</small>` : ''}
        </div>
      </div>
      <p class="clamp">${escapeHtml(app.tagline)}</p>
      <div class="card-foot">
        <span class="tag cat">${escapeHtml(app.category)}</span>
        ${badgesHtml(app)}
        ${app.price != null ? `<span class="price">${fmtPrice(app.price)}</span>` : ''}
        <button class="btn primary">Aç</button>
      </div>
    </div>`;
  const banner = card.querySelector('.card-banner');
  fillBanner(banner, app);
  banner.append(favEl(app));
  card.querySelector('.card-head').prepend(iconEl(app, 'small', true));
  card.onclick = () => showDetail(app);
  card.querySelector('.btn.primary').onclick = e => { e.stopPropagation(); openApp(app); };
  return card;
}

const normalize = s => s.trim().toLocaleLowerCase('tr');
const matches = (a, q) => !q || normalize([a.name, a.tagline, a.description, a.category, companyOf(a)?.name || '', ...a.tags, ...(a.features || [])].join(' ')).includes(q);

let sortBy = load(SORT_KEY, 'category');
const SORTERS = {
  added: (a, b) => (dates[b.id]?.added || 0) - (dates[a.id]?.added || 0),
  updated: (a, b) => (dates[b.id]?.updated || 0) - (dates[a.id]?.updated || 0),
  name: (a, b) => a.name.localeCompare(b.name, 'tr'),
  opens: (a, b) => {
    const opens = getOpens();
    return (opens[b.id] || 0) - (opens[a.id] || 0) || a.name.localeCompare(b.name, 'tr');
  }
};

function renderGrid() {
  const q = normalize($('#search').value);
  // Games only show up here when searched for; browsing them happens in Snowflake Games
  const list = APPS.filter(a => (activeCat === 'Tümü' ? q || !isGame(a) : a.category === activeCat) && matches(a, q));
  $('#empty').hidden = list.length > 0;
  if (SORTERS[sortBy]) {
    const grid = document.createElement('div');
    grid.className = 'grid';
    grid.append(...list.sort(SORTERS[sortBy]).map(cardEl));
    $('#grid').replaceChildren(list.length ? grid : '');
    return;
  }
  const groups = activeCat === 'Tümü' ? usedCats : [activeCat];
  $('#grid').replaceChildren(...groups.map(cat => {
    const apps = list.filter(a => a.category === cat);
    if (!apps.length) return null;
    const sec = document.createElement('div');
    sec.className = 'cat-section';
    sec.style.cssText = catStyle(catOf(cat));
    sec.innerHTML = `<h2 class="section-title cat-title"><button class="cat-link">${catOf(cat).emoji} ${escapeHtml(cat)} <span>(${apps.length})</span></button></h2><div class="grid"></div>`;
    sec.querySelector('.cat-link').onclick = () => goCategory(cat);
    sec.querySelector('.grid').append(...apps.map(cardEl));
    return sec;
  }).filter(Boolean));
}

/* ---------- Snowflake Games ---------- */
// Prices are for show only: every game is free to play
const games = APPS.filter(isGame);
const fmtPrice = p => `$${p.toFixed(2)}`;
let activeStudio = 'Tümü';
let gameSort = 'picks';
const pickRank = a => (GAME_PICKS.indexOf(a.id) + 1) || Infinity;
const GAME_SORTERS = {
  picks: (a, b) => pickRank(a) === pickRank(b) ? b.price - a.price : pickRank(a) - pickRank(b),
  priceDesc: (a, b) => b.price - a.price,
  priceAsc: (a, b) => a.price - b.price,
  updated: SORTERS.updated,
  name: SORTERS.name
};

function gameCardEl(app) {
  const el = document.createElement('article');
  el.className = 'game-card';
  el.innerHTML = `
    <div class="game-cover"></div>
    <div class="game-body">
      <div class="game-title"><h3><button>${escapeHtml(app.name)}</button></h3><span class="price">${fmtPrice(app.price)}</span></div>
      <p class="clamp">${escapeHtml(app.tagline)}</p>
      <div class="game-meta"><span class="muted game-studio">${escapeHtml(app.category)}</span>${badgesHtml(app)}</div>
    </div>`;
  const cover = el.querySelector('.game-cover');
  fillBanner(cover, app);
  cover.append(favEl(app));
  if (!app.shots?.length) cover.append(iconEl(app));
  el.onclick = () => showDetail(app);
  return el;
}

function renderSpotlight() {
  const app = [...games].sort(GAME_SORTERS.picks)[0];
  const el = $('#spotlight');
  el.innerHTML = `
    <div class="spot-art"></div>
    <div class="spot-info">
      <span class="muted">${escapeHtml(app.category)}</span>
      <h2>${escapeHtml(app.name)}</h2>
      <p>${escapeHtml(app.description)}</p>
      <div class="actions">
        <button class="btn primary">▶ Oyna</button>
        <button class="btn ghost">Detaylar</button>
        <span class="price">${fmtPrice(app.price)}</span>
      </div>
    </div>`;
  fillBanner(el.querySelector('.spot-art'), app);
  el.querySelector('.btn.primary').onclick = () => openApp(app);
  el.querySelector('.btn.ghost').onclick = () => showDetail(app);
}

function renderGames() {
  const chips = ['Tümü', ...studios];
  $('#gChips').replaceChildren(...chips.map(name => {
    const b = document.createElement('button');
    b.className = `chip ${name === activeStudio ? 'on' : ''}`;
    b.textContent = name === 'Tümü' ? name : `${catOf(name).emoji} ${name}`;
    b.onclick = () => { activeStudio = name; renderGames(); };
    return b;
  }));
  $('#gStudio').hidden = activeStudio === 'Tümü';
  $('#gStudio').textContent = activeStudio === 'Tümü' ? '' : catOf(activeStudio).desc;
  const q = normalize($('#gSearch').value);
  const list = games.filter(a => (activeStudio === 'Tümü' || a.category === activeStudio) && matches(a, q));
  $('#gGrid').replaceChildren(...list.sort(GAME_SORTERS[gameSort]).map(gameCardEl));
  $('#gEmpty').hidden = list.length > 0;
}
$('#gSearch').addEventListener('input', renderGames);
$('#gSort').onchange = () => { gameSort = $('#gSort').value; renderGames(); };


/* ---------- Madam ---------- */
function renderMadam() {
  const apps = MADAM.sections.flatMap(s => s.ids).map(byId).filter(Boolean);
  $('#madam').style.cssText = catStyle(MADAM);
  $('#mCount').textContent = apps.length;
  $('#mBundleCount').textContent = apps.length;
  $('#mBundlePrice').textContent = fmtPrice(MADAM.bundlePrice);
  $('#mBundleFull').textContent = fmtPrice(apps.reduce((sum, a) => sum + (a.price || 0), 0));
  $('#mIcons').replaceChildren(...apps.map(a => iconEl(a, 'small')));
  $('#mSections').replaceChildren(...MADAM.sections.map(s => {
    const sec = document.createElement('div');
    sec.className = 'cat-section';
    sec.innerHTML = `
      <div class="shelf-head">
        <div>
          <h2 class="section-title cat-title">${s.emoji} ${escapeHtml(s.title)}</h2>
          <p class="muted shelf-desc">${escapeHtml(s.text)}</p>
        </div>
      </div>
      <div class="grid"></div>`;
    sec.querySelector('.grid').append(...s.ids.map(byId).filter(Boolean).map(cardEl));
    return sec;
  }));
}

/* ---------- Academies ---------- */
const academyApps = () => ACADEMIES.items.map(a => byId(a.id)).filter(Boolean);

function academyEl(item) {
  const app = byId(item.id);
  const el = document.createElement('article');
  el.className = 'academy';
  el.innerHTML = `
    <div class="academy-cover"></div>
    <div>
      <h2>${escapeHtml(app.name)}</h2>
      <p class="academy-ask">${escapeHtml(item.ask)}</p>
      <p>${escapeHtml(item.text)}</p>
      <ul>${item.points.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
      <div class="actions"><button class="btn primary">Akademiye gir</button><button class="btn ghost">Detaylar</button></div>
    </div>`;
  const cover = el.querySelector('.academy-cover');
  fillBanner(cover, app);
  cover.append(favEl(app));
  cover.onclick = () => showDetail(app);
  el.querySelector('.btn.primary').onclick = () => openApp(app);
  el.querySelector('.btn.ghost').onclick = () => showDetail(app);
  return el;
}

function renderAcademies() {
  const items = ACADEMIES.items.filter(a => byId(a.id));
  const els = items.map(academyEl);
  $('#academies').style.cssText = catStyle(ACADEMIES);
  $('#aCount').textContent = items.length;
  $('#aList').replaceChildren(...els);
  $('#aJump').replaceChildren(...items.map((item, i) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = item.subject;
    b.onclick = () => els[i].scrollIntoView({ behavior: 'smooth' });
    return b;
  }));
}

/* ---------- Snowflake Gece (18+) ---------- */
// Covers stay veiled until hovered, or until the veil is lifted for all of them
const VEIL_KEY = 'snowflake.unveiled';
let activeMood = 'Tümü';
// NIGHT order first, then 18+ apps that have no teaser yet
const nightApps = () => [...Object.keys(NIGHT).map(byId).filter(a => a?.adult), ...APPS.filter(a => a.adult && !NIGHT[a.id])];
const nightOf = app => NIGHT[app.id] || { mood: 'Atölye', tease: app.tagline };

function nightCardEl(app) {
  const el = document.createElement('article');
  el.className = 'night-card';
  el.innerHTML = `
    <div class="night-cover"></div>
    <div class="night-body">
      <h3><button>${escapeHtml(app.name)}</button></h3>
      <blockquote>${escapeHtml(nightOf(app).tease)}</blockquote>
      <p>${escapeHtml(nightOf(app).story || app.description)}</p>
    </div>`;
  const cover = el.querySelector('.night-cover');
  fillBanner(cover, app);
  cover.append(favEl(app));
  el.onclick = () => showDetail(app);
  return el;
}

function renderNight() {
  const rest = nightApps().filter(a => !NIGHT_SECTIONS.some(s => s.ids.includes(a.id)));
  const moods = Object.keys(NIGHT_MOODS).filter(m => m === 'Tümü' || rest.some(a => nightOf(a).mood === m));
  $('#nChips').replaceChildren(...moods.map(m => {
    const b = document.createElement('button');
    b.className = `chip ${m === activeMood ? 'on' : ''}`;
    b.textContent = m;
    b.onclick = () => { activeMood = m; renderNight(); };
    return b;
  }));
  $('#nMood').textContent = NIGHT_MOODS[activeMood];
  $('#nGrid').replaceChildren(...rest.filter(a => activeMood === 'Tümü' || nightOf(a).mood === activeMood).map(nightCardEl));
}

// Large introductions, grouped in the sections of NIGHT_SECTIONS
function nightFeatureEl(app) {
  const el = document.createElement('article');
  el.className = 'night-feature';
  el.innerHTML = `
    <div class="night-cover"></div>
    <div class="night-feature-info">
      <h3>${escapeHtml(app.name)}</h3>
      <blockquote>${escapeHtml(nightOf(app).tease)}</blockquote>
      <p>${escapeHtml(nightOf(app).story || app.description)}</p>
      <div class="actions"><button class="btn primary">İçeri gir</button><button class="btn ghost">Detaylar</button></div>
    </div>`;
  const cover = el.querySelector('.night-cover');
  fillBanner(cover, app);
  cover.append(favEl(app));
  cover.onclick = () => showDetail(app);
  el.querySelector('.btn.primary').onclick = () => openApp(app);
  el.querySelector('.btn.ghost').onclick = () => showDetail(app);
  return el;
}

function renderNightFeatures() {
  const sections = NIGHT_SECTIONS.map(s => {
    const sec = document.createElement('section');
    sec.className = `night-section ${s.layout}`;
    sec.innerHTML = `<h2 class="night-h2">${escapeHtml(s.title)}</h2><p class="night-mood">${escapeHtml(s.text)}</p><div class="night-features"></div>`;
    sec.querySelector('.night-features').append(...s.ids.map(byId).filter(Boolean).map(nightFeatureEl));
    return sec;
  });
  $('#nFeatures').replaceChildren(...sections);
  const targets = [...sections.map((el, i) => [NIGHT_SECTIONS[i].title, el]), [$('#nRest').textContent, $('#nRest')]];
  $('#nJump').replaceChildren(...targets.map(([title, el]) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = title;
    b.onclick = () => el.scrollIntoView({ behavior: 'smooth' });
    return b;
  }));
}

function paintVeil() {
  const open = load(VEIL_KEY, false);
  $('#night').classList.toggle('unveiled', open);
  $('#nVeil').textContent = open ? 'Perdeyi indir' : 'Perdeyi kaldır';
  $('#nVeil').setAttribute('aria-pressed', open);
}

function initNight() {

  renderNightFeatures();
  $('#nPick').onclick = () => { const list = nightApps(); showDetail(list[Math.floor(Math.random() * list.length)]); };
  $('#nVeil').onclick = () => { save(VEIL_KEY, !load(VEIL_KEY, false)); paintVeil(); };
  paintVeil();
  renderNight();
}

// Chips that scroll to the sections of an introduction page
function paintJump(box, page) {
  box.replaceChildren(...[...page.querySelectorAll('.mv-block')].map(sec => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = sec.dataset.title;
    b.onclick = () => sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return b;
  }));
}

// Chips that switch what the stage below them shows
function tabs(app, box, stage, list, extra) {
  const buttons = list.map(item => {
    const b = document.createElement('button');
    b.textContent = item.name;
    b.onclick = () => show(item);
    return b;
  });
  function show(item) {
    buttons.forEach((b, i) => {
      b.className = list[i] === item ? 'chip on' : 'chip';
      b.setAttribute('aria-pressed', list[i] === item);
    });
    stage.innerHTML = `
      <button class="mv-shot" data-shot="${item.shot}"><img src="${item.shot}" width="1440" height="900" loading="lazy" alt="${escapeHtml(app.name)}, ${escapeHtml(item.name)}"></button>
      <div><p class="mv-lead">${escapeHtml(item.text)}</p>${extra(item)}</div>`;
  }
  box.replaceChildren(...buttons);
  show(list[0]);
}

/* ---------- Minerva (minerva.js) ---------- */
function renderMinerva() {
  const app = byId('minerva');
  const page = $('#minerva');
  const enter = go => openApp(app, app.url + go);

  tabs(app, $('#mvKindTabs'), $('#mvKind'), MINERVA.kinds, k => `
    <dl class="mv-templates">${k.templates.map(([name, text]) => `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(text)}</dd></div>`).join('')}</dl>
    <button class="btn ghost" data-mv="${k.go}">Bu türde proje aç</button>`);
  tabs(app, $('#mvEditorTabs'), $('#mvEditor'), MINERVA.editors, e => `
    <ul class="features">${e.points.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`);

  const linkList = (title, text, base, items) => `
    <div>
      <h3>${escapeHtml(title)}</h3>
      ${text ? `<p class="muted small">${escapeHtml(text)}</p>` : ''}
      <ul>${items.map(([id, name]) => `<li><button data-mv="${base}${id}">${escapeHtml(name)}</button></li>`).join('')}</ul>
    </div>`;
  $('#mvMechanics').innerHTML = MINERVA.mechanics.map(g => linkList(g.name, '', '#/kodeks/', g.items)).join('');
  $('#mvTracks').innerHTML = MINERVA.tracks.map(t => linkList(t.name, t.text, `#/ogren/${t.id}/`, t.items)).join('');
  $('#mvCode').textContent = MINERVA.code;
  $('#mvKeys').innerHTML = MINERVA.keys.map(([key, text]) => `<div><dt><kbd>${escapeHtml(key)}</kbd></dt><dd>${escapeHtml(text)}</dd></div>`).join('');

  paintJump($('#mvJump'), page);
  $('#mvDetail').onclick = () => showDetail(app);
  page.addEventListener('click', e => {
    const link = e.target.closest('[data-mv]');
    const shot = e.target.closest('[data-shot]');
    if (link) enter(link.dataset.mv);
    else if (shot) openLightbox([shot.dataset.shot], 0);
  });
}

/* ---------- Leau (leau.js) ---------- */
// The code part of Leau's share links (encodeShare in its publish.js): deflate-raw, base64url
async function leauShare(cart) {
  const packed = await new Response(new Blob([cart]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  return btoa(String.fromCharCode(...new Uint8Array(packed))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function renderLeau() {
  const app = byId('leau');
  const page = $('#leau');
  const pairs = list => list.map(([name, text]) => `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(text)}</dd></div>`).join('');
  // Dark numbers on the light colors, light ones on the rest
  $('#lwPalette').innerHTML = LEAU.palette.map((c, i) => `<li style="background:${c};color:${[6, 7, 9, 10, 11, 12, 13, 14, 15].includes(i) ? '#0b0b12' : '#f4f1e8'}">${i}</li>`).join('');
  $('#lwCode').textContent = LEAU.code;
  $('#lwApi').innerHTML = LEAU.api.map(g => `<div><h3>${escapeHtml(g.name)}</h3><dl class="lw-api">${pairs(g.items)}</dl></div>`).join('');
  $('#lwKeys').innerHTML = LEAU.keys.map(([key, text]) => `<div><dt><kbd>${escapeHtml(key)}</kbd></dt><dd>${escapeHtml(text)}</dd></div>`).join('');
  tabs(app, $('#lwEditorTabs'), $('#lwEditor'), LEAU.editors, e => `
    <ul class="features">${e.points.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`);
  paintJump($('#lwJump'), page);
  $('#lwTry').onclick = async () => openApp(app, `${app.url}#cart=${await leauShare(`[code]\n${LEAU.code}\n`)}`);
  $('#lwDetail').onclick = () => showDetail(app);
  $('#lwCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(LEAU.code);
      $('#lwCopy').textContent = 'Kopyalandı';
    } catch {
      $('#lwCopy').textContent = 'Kopyalanamadı, kodu elle seç';
    }
    setTimeout(() => { $('#lwCopy').textContent = 'Kodu kopyala'; }, 2000);
  };
  page.addEventListener('click', e => {
    const shot = e.target.closest('[data-shot]');
    if (e.target.closest('[data-lw]')) openApp(app);
    else if (shot) openLightbox([shot.dataset.shot], 0);
  });
}

/* ---------- Leau Arcade (LEAU_GAMES in leau.js) ---------- */
const arcadeShot = game => `shots/leau-oyun-${game.id}.png`;
function arcadeCardEl(game) {
  const b = document.createElement('button');
  b.className = 'arc-card';
  b.dataset.game = game.id;
  b.style.setProperty('--cart', LEAU.palette[game.color]);
  b.innerHTML = `
    <img src="${arcadeShot(game)}" width="128" height="128" loading="lazy" alt="">
    <strong>${escapeHtml(game.name)}</strong>
    <span>${escapeHtml(game.genre)}</span>`;
  b.onclick = () => {
    if ($('#arcade').hidden) goView('arcade');
    playArcade(game);
    $('#arcPlay').scrollIntoView({ block: 'nearest' });
  };
  return b;
}

// Leau's engine, loaded from Leau itself on the first game
let arcadeRuntime, arcadeGame, arcadeRun = 0;
const arcadeCart = async game => {
  const res = await fetch(`${byId('leau').url}carts/${game.id}.leau`);
  if (!res.ok) throw new Error(res.status);
  return res.text();
};
async function loadArcadeRuntime() {
  const base = byId('leau').url;
  const [{ default: createLeau }, { createRuntime }] = await Promise.all([import(`${base}leau.js`), import(`${base}runtime.js`)]);
  const canvas = $('#arcCanvas');
  const runtime = createRuntime({
    M: await createLeau(), canvas, workletUrl: `${base}audio-worklet.js`,
    acceptKeys: () => document.activeElement === canvas,
    onError: () => { stopArcade(); $('#arcStatus').textContent = 'Oyun bir hatayla durdu. Yeniden başlatmayı dene.'; }
  });
  runtime.bindTouch($('#arcPad'));
  return runtime;
}
function selectArcade(game) {
  arcadeGame = game;
  $('#arcPoster img').src = arcadeShot(game);
  $('#arcPoster').setAttribute('aria-label', `${game.name} oyna`);
  $('#arcGenre').textContent = game.genre;
  $('#arcName').textContent = game.name;
  $('#arcText').textContent = game.text;
  $('#arcControls').innerHTML = game.controls.map(([key, text]) => `<div><dt><kbd>${escapeHtml(key)}</kbd></dt><dd>${escapeHtml(text)}</dd></div>`).join('');
  $('#arcLearn').textContent = `Kodunda ne var: ${game.learn}.`;
  document.querySelectorAll('#arcGrid .arc-card').forEach(c => c.setAttribute('aria-pressed', c.dataset.game === game.id));
}
function paintArcade(playing) {
  $('#arcade').classList.toggle('playing', playing);
  $('#arcPoster').hidden = playing;
  $('#arcStop').hidden = !playing;
  $('#arcStart').textContent = playing ? 'Baştan başlat' : 'Oyna';
}
async function playArcade(game) {
  stopArcade();
  selectArcade(game);
  const run = arcadeRun;
  $('#arcStatus').textContent = 'Oyun yükleniyor…';
  try {
    arcadeRuntime ??= loadArcadeRuntime().catch(err => { arcadeRuntime = null; throw err; });
    const [runtime, cart] = await Promise.all([arcadeRuntime, arcadeCart(game)]);
    if (run !== arcadeRun) return; // stopped, or another game picked meanwhile
    $('#arcStatus').textContent = '';
    if (!runtime.run(cart)) return;
    paintArcade(true);
    $('#arcCanvas').focus({ preventScroll: true });
    runtime.startAudio().catch(() => {}); // plays silently where audio is blocked
  } catch {
    if (run === arcadeRun) $('#arcStatus').textContent = 'Oyun yüklenemedi. Bağlantını kontrol edip yeniden dene.';
  }
}
function stopArcade() {
  arcadeRun++;
  $('#arcStatus').textContent = '';
  paintArcade(false);
  arcadeRuntime?.then(r => { if ($('#arcPoster').hidden === false) r.stop(); }, () => {});
}
function renderArcade() {
  $('#arcGrid').replaceChildren(...LEAU_GAMES.map(arcadeCardEl));
  selectArcade(LEAU_GAMES[0]);
  $('#arcPoster').onclick = $('#arcStart').onclick = () => playArcade(arcadeGame);
  $('#arcStop').onclick = stopArcade;
  $('#arcCanvas').onkeydown = e => { if (e.key === 'Escape') { stopArcade(); $('#arcStart').focus(); } };
  $('#arcCanvas').onblur = () => { if (!$('#arcPoster').hidden) return; $('#arcStatus').textContent = 'Klavye için ekrana tıkla.'; };
  $('#arcCanvas').onfocus = () => { $('#arcStatus').textContent = ''; };
  $('#arcEdit').onclick = async () => {
    try {
      openApp(byId('leau'), `${byId('leau').url}#cart=${await leauShare(await arcadeCart(arcadeGame))}`);
    } catch {
      $('#arcStatus').textContent = 'Kod yüklenemedi. Bağlantını kontrol edip yeniden dene.';
    }
  };
}

/* ---------- Home: intro and promo panels ---------- */
function renderIntro() {
  $('#introApps').textContent = APPS.length - games.length;
  $('#introGames').textContent = games.length;
  $('#introWall').replaceChildren(...INTRO_SHOTS.map(byId).filter(Boolean).map(app => {
    const b = document.createElement('button');
    b.className = 'intro-cover';
    b.setAttribute('aria-label', app.name);
    fillBanner(b, app);
    b.onclick = () => showDetail(app);
    return b;
  }));
  $('#introStore').onclick = () => goView('store');
  $('#introPick').onclick = () => {
    const list = APPS.filter(a => !a.adult);
    showDetail(list[Math.floor(Math.random() * list.length)]);
  };
}

// Full-screen phone home screen, opened from the button on the mobile home page. Icons open the app right away; games come last
const LAUNCHER_PAGE = 20;
function launcherEl(app) {
  const b = document.createElement('button');
  b.className = 'launcher-app';
  b.setAttribute('aria-label', app.name);
  b.append(iconEl(app), Object.assign(document.createElement('span'), { textContent: app.name }));
  b.onclick = () => openApp(app);
  return b;
}
function renderLauncher() {
  const dock = featured.slice(1, 5);
  const rest = APPS.filter(a => a !== featured[0] && !dock.includes(a));
  const list = [featured[0], ...rest.filter(a => !isGame(a)), ...rest.filter(isGame)];
  const pages = [];
  for (let i = 0; i < list.length; i += LAUNCHER_PAGE) {
    const page = document.createElement('div');
    page.className = 'launcher-page';
    page.append(...list.slice(i, i + LAUNCHER_PAGE).map(launcherEl));
    pages.push(page);
  }
  const strip = $('#launcherPages');
  strip.replaceChildren(...pages);
  $('#launcherDock').replaceChildren(...dock.map(launcherEl));
  $('#launcherDots').replaceChildren(...pages.map(() => document.createElement('i')));
  const paintDots = () => {
    const current = Math.round(strip.scrollLeft / (strip.clientWidth || 1));
    [...$('#launcherDots').children].forEach((dot, i) => dot.classList.toggle('on', i === current));
  };
  strip.onscroll = paintDots;
  paintDots();
}
function openLauncher() {
  $('#launcher').hidden = false;
  document.body.classList.add('launching');
  if (!$('#launcherPages').children.length) renderLauncher();
  history.pushState({ launcher: true }, '');
}
function hideLauncher() {
  $('#launcher').hidden = true;
  document.body.classList.remove('launching');
}
$('#launcherPeek').append(...featured.slice(0, 4).map(app => iconEl(app, 'tiny')));
$('#launcherOpen').onclick = openLauncher;
$('#launcherClose').onclick = () => { hideLauncher(); history.replaceState(null, ''); };

// Each panel sells one page: a slogan, one featured app and a row of the others
function promoEl(p) {
  const app = byId(p.feature) || p.apps[0];
  const el = document.createElement('section');
  el.className = `promo ${p.view}`;
  el.style.cssText = `--p1:${p.colors[0]};--p2:${p.colors[1]}`;
  el.innerHTML = `
    <div class="promo-head">
      <div class="promo-text">
        <h2>${escapeHtml(p.title)}</h2>
        <p>${escapeHtml(p.text)}</p>
        <button class="btn">${escapeHtml(p.cta)}</button>
      </div>
      <button class="promo-feature">
        <span class="promo-cover"></span>
        <span class="promo-name"><strong>${escapeHtml(app.name)}</strong><span>${escapeHtml(app.tagline)}</span></span>
      </button>
    </div>
    <div class="fresh"></div>`;
  fillBanner(el.querySelector('.promo-cover'), app);
  el.querySelector('.btn').onclick = () => goView(p.view);
  el.querySelector('.promo-feature').onclick = () => showDetail(app);
  const others = p.apps.filter(a => a !== app).slice(0, 10);
  if (others.length) el.querySelector('.fresh').append(...others.map(p.card));
  else el.querySelector('.fresh').remove();
  return el;
}
function renderPromos() {
  const apps = {
    minerva: [byId('minerva')].filter(Boolean),
    leau: byId('leau') ? [byId('leau'), ...LEAU_GAMES] : [],
    games: [...games].sort(GAME_SORTERS.picks),
    madam: MADAM.sections.flatMap(s => s.ids).map(byId).filter(Boolean),
    academies: academyApps(),
    night: adultOn ? nightApps() : []
  };
  const card = { leau: arcadeCardEl, games: gameCardEl, madam: shelfCardEl, academies: shelfCardEl, night: nightCardEl };
  $('#promos').replaceChildren(...PROMOS.filter(p => apps[p.view].length).map(p => promoEl({ ...p, apps: apps[p.view], card: card[p.view] })));
}

/* ---------- Library ---------- */
function timeAgo(ts) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'az önce';
  if (m < 60) return `${m} dk önce`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} sa önce`;
  return `${Math.round(h / 24)} gün önce`;
}

function rowEl(app, sub) {
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = `
    <div class="info">
      <h3>${escapeHtml(app.name)}</h3>
      <span class="muted small">${escapeHtml(sub)}</span>
    </div>
    <button class="btn primary">▶ Aç</button>`;
  row.prepend(iconEl(app, '', true));
  row.querySelector('.btn').before(favEl(app, 'star inline'));
  row.onclick = () => showDetail(app);
  row.querySelector('.btn.primary').onclick = e => { e.stopPropagation(); openApp(app); };
  return row;
}

function renderLibrary() {
  const favs = getFavs().map(byId).filter(Boolean);
  $('#favs').replaceChildren(...favs.map(app => rowEl(app, app.tagline)));
  $('#favsEmpty').hidden = favs.length > 0;

  const recent = getRecent().filter(r => byId(r.id));
  $('#recent').replaceChildren(...recent.map(r => rowEl(byId(r.id), `Son açılış: ${timeAgo(r.at)}`)));
  $('#recentEmpty').hidden = recent.length > 0;
  renderContinue();
}

/* ---------- Detail panel ---------- */
let current;
let detailReturn = 'home';

function showDetail(app) {
  current = app;
  const cur = VIEWS.find(v => v !== 'detail' && !$(`#${v}`).hidden);
  if (cur) detailReturn = cur;
  fillBanner($('#dBanner'), app);
  $('#dIcon').replaceWith(Object.assign(iconEl(app), { id: 'dIcon' }));
  $('#dName').textContent = app.name;
  $('#dTagline').textContent = app.tagline;
  $('#dStatus').dataset.status = app.id;
  $('#dStatus').classList.add('status-line');
  paintStatus(app.id);
  $('#dOpen').textContent = isGame(app) ? '▶ Oyna' : '▶ Aç';
  $('#dPage').hidden = !app.page;
  if (app.page) {
    $('#dPage').textContent = `${app.name} sayfasını gez`;
    $('#dPage').onclick = () => goView(app.page);
  }
  $('#dPrice').hidden = app.price == null;
  if (app.price != null) {
    $('#dPrice strong').textContent = fmtPrice(app.price);
    $('#dPrice span').textContent = isGame(app) ? 'Temsilî fiyat, oyun ücretsiz oynanır.' : 'Temsilî fiyat, uygulama ücretsiz kullanılır.';
  }
  $('#dDesc').textContent = app.description;
  $('#dAbout').hidden = !app.about?.length;
  $('#dAbout').innerHTML = (app.about || []).map(p => `<p>${escapeHtml(p)}</p>`).join('');
  $('#dControls').hidden = !app.controls?.length;
  $('#dControls').innerHTML = `<h4>Kontroller</h4><dl>${(app.controls || []).map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join('')}</dl>`;
  $('#dFeatures').hidden = !app.features?.length;
  $('#dFeatures').innerHTML = (app.features || []).map(f => `<li>${escapeHtml(f)}</li>`).join('');
  const company = companyOf(app);
  $('#dCompany').hidden = !company;
  if (company) paintCompanyCard($('#dCompany'), company);
  $('#dFacts').innerHTML = factsHtml(app);
  $('#dTags').innerHTML = [`<span class="tag cat">${escapeHtml(app.category)}</span>`, ...app.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`)].join('');
  showCommit(app);
  paintAppNews(app);

  const { owner, repo } = repoOf(app);
  const onGitHub = new URL(app.url).hostname.endsWith('.github.io') && repo;
  $('#dSource').hidden = !onGitHub;
  if (onGitHub) $('#dSource').href = `https://github.com/${owner}/${repo}`;

  const related = appsIn(app.category).filter(a => a !== app).slice(0, 12);
  $('#dRelatedWrap').hidden = related.length === 0;
  $('#dRelated').replaceChildren(...related.map(shelfCardEl));

  // The cover is already shown at the top, so the gallery starts with the first screenshot
  const shots = app.shots || [];
  $('#dBanner').onclick = () => shots.length && openLightbox(shots, 0);
  $('#dGallery').hidden = shots.length < 2;
  $('#dGallery').replaceChildren(...shots.slice(1).map((src, i) => {
    const img = new Image();
    img.src = src;
    img.alt = `${app.name} ekran görüntüsü ${i + 1}`;
    img.loading = 'lazy';
    img.onclick = () => openLightbox(shots, i + 1);
    return img;
  }));

  $('#dFav').dataset.fav = app.id;
  paintFav($('#dFav'));
  $('#dTab').href = app.url;
  $('#dUrl').textContent = app.url;
  showView('detail');
  scrollTo(0, 0);
}

function factsHtml(app) {
  const d = dates[app.id] || {};
  const opens = getOpens()[app.id] || 0;
  const last = getRecent().find(r => r.id === app.id);
  return [
    ['Kategori', `${catOf(app.category).emoji} ${app.category}`],
    app.lang && ['Dil', app.lang],
    app.offline != null && ['Çevrimdışı', app.offline ? 'Çalışır' : 'İnternet gerekir'],
    d.added && ['Yayın', fmtDate(d.added)],
    d.updated && ['Son güncelleme', fmtDate(d.updated)],
    ['Açılış', opens ? `${opens} kez` : 'Henüz açmadın'],
    last && ['Son açılış', timeAgo(last.at)]
  ].filter(Boolean).map(([k, v]) => `<div class="fact"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`).join('');
}

// Changelog: the repo's last 5 commit messages, fetched lazily and cached for an hour
// Messages GitHub fills in by itself say nothing about the change
const GENERIC_COMMIT = /^(add files via upload|(initial|first) commit|(create|update|delete|rename) \S+|merge .*)$/i;
function paintCommit(c) {
  const el = $('#dCommit');
  const list = (c?.list || []).filter(x => !GENERIC_COMMIT.test(x.msg));
  el.hidden = list.length === 0;
  if (!list.length) return;
  const line = x => `${escapeHtml(x.msg)} <span class="muted">· ${timeAgo(Date.parse(x.date))}</span>`;
  const [first, ...rest] = list;
  el.innerHTML = `<p><strong>Ne yenilendi?</strong> ${line(first)}</p>` + (rest.length
    ? `<details><summary>Önceki değişiklikler (${rest.length})</summary><ul>${rest.map(x => `<li>${line(x)}</li>`).join('')}</ul></details>`
    : '');
}
async function showCommit(app) {
  const { owner, repo } = repoOf(app);
  const key = `${owner}/${repo}`;
  const cache = load(COMMIT_KEY, {});
  paintCommit(cache[key]);
  if (!repo || (cache[key]?.list && Date.now() - cache[key].at < 3600000)) return;
  try {
    const res = await fetch(`https://api.github.com/repos/${key}/commits?per_page=5`);
    if (!res.ok) return;
    const commits = await res.json();
    if (!commits.length) return;
    const list = commits.map(c => ({ msg: c.commit.message.split('\n')[0], date: c.commit.committer?.date || c.commit.author?.date }));
    const entry = { at: Date.now(), list };
    save(COMMIT_KEY, { ...load(COMMIT_KEY, {}), [key]: entry });
    if (current === app) paintCommit(entry);
  } catch { /* offline or rate-limited */ }
}

$('#dOpen').onclick = () => current && openApp(current);
$('#dTab').onclick = () => current && markOpened(current);
$('#dFav').onclick = () => current && toggleFav(current.id);
$('#dClose').onclick = () => { showView(detailReturn); scrollTo(0, 0); };
async function shareApp(app, btn) {
  if (navigator.share) {
    navigator.share({ title: app.name, text: app.tagline, url: app.url }).catch(() => {});
  } else {
    await navigator.clipboard.writeText(app.url);
    const label = btn.textContent;
    btn.textContent = 'Kopyalandı ✓';
    setTimeout(() => btn.textContent = label, 1500);
  }
}
$('#dShare').onclick = () => current && shareApp(current, $('#dShare'));

/* ---------- Lightbox ---------- */
const lightbox = $('#lightbox');
let lbList = [], lbIndex = 0;

function openLightbox(list, i) {
  lbList = list;
  lbIndex = i;
  paintLightbox();
  lightbox.showModal();
}
function paintLightbox() {
  $('#lbImg').src = lbList[lbIndex];
  $('#lbPrev').hidden = $('#lbNext').hidden = lbList.length < 2;
}
function stepLightbox(d) {
  lbIndex = (lbIndex + d + lbList.length) % lbList.length;
  paintLightbox();
}
$('#lbPrev').onclick = () => stepLightbox(-1);
$('#lbNext').onclick = () => stepLightbox(1);
$('#lbClose').onclick = () => lightbox.close();
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
lightbox.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});

/* ---------- Tabs ---------- */
const VIEWS = ['home', 'store', 'news', 'post', 'companies', 'company', 'games', 'madam', 'academies', 'night', 'minerva', 'leau', 'arcade', 'category', 'library', 'detail'];
function showView(view) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === (view === 'post' ? 'news' : view)));
  VIEWS.forEach(v => { $(`#${v}`).hidden = v !== view; });
  // The night palette also covers a detail page opened from the night view
  document.body.classList.toggle('night', view === 'night' || (view === 'detail' && detailReturn === 'night'));
  document.body.classList.toggle('minerva', view === 'minerva');
  document.body.classList.toggle('leau', view === 'leau' || view === 'arcade');
  if (view !== 'arcade') stopArcade();
  // On phones the tab row scrolls sideways: keep the active tab visible
  const tab = $('.tab.active'), row = $('.tabs');
  if (tab) row.scrollLeft = tab.offsetLeft - row.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
  playTransition(view);
}
// A flake spins across the middle while the new page rises in
function playTransition(view) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $(`#${view}`).animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 550, delay: 120, fill: 'backwards', easing: 'ease-out' });
  $('#turnFlake').animate([
    { opacity: 0, transform: 'scale(.3) rotate(-90deg)' },
    { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: .4 },
    { opacity: 0, transform: 'scale(1.8) rotate(90deg)' }
  ], { duration: 700, easing: 'ease-in-out' });
  $('#brandFlake').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(60deg)' }], { duration: 700, easing: 'ease-in-out' });
}
function goView(view) {
  showView(view);
  scrollTo(0, 0);
}
document.querySelectorAll('.tab').forEach(tab => tab.onclick = () => goView(tab.dataset.view));
document.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => goView(b.dataset.goto));

/* ---------- Install (PWA) ---------- */
let deferredPrompt;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  $('#installBtn').hidden = false;
});
$('#installBtn').onclick = async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('#installBtn').hidden = true;
};

// The new worker activates itself (skipWaiting), so once it takes over the page offer a reload
if ('serviceWorker' in navigator) {
  addEventListener('load', async () => {
    const reg = await navigator.serviceWorker.register('sw.js');
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing;
      if (!sw || !navigator.serviceWorker.controller) return; // first install, nothing to update
      sw.addEventListener('statechange', () => {
        if (sw.state === 'activated') $('#updateToast').hidden = false;
      });
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  });
}
$('#updateBtn').onclick = () => location.reload();

/* ---------- Command palette (Ctrl+K or /) ---------- */
const palette = $('#palette');
let pItems = [], pIndex = 0;

// Empty query: favorites and recent apps first, then the rest
function paletteGroups(q) {
  if (q) {
    return [[null, APPS.filter(a => matches(a, q))
      .sort((a, b) => normalize(b.name).startsWith(q) - normalize(a.name).startsWith(q))
      .slice(0, 30)]];
  }
  const favs = getFavs().map(byId).filter(Boolean);
  const recent = getRecent().map(r => byId(r.id)).filter(a => a && !favs.includes(a)).slice(0, 6);
  const rest = APPS.filter(a => !favs.includes(a) && !recent.includes(a));
  return [['Favoriler', favs], ['Son açılanlar', recent], ['Tüm uygulamalar', rest]].filter(g => g[1].length);
}
function paletteItemEl(app, i) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'palette-item';
  b.setAttribute('role', 'option');
  b.innerHTML = `<span><strong>${escapeHtml(app.name)}</strong><small>${escapeHtml(app.tagline)}</small></span><em>${escapeHtml(app.category)}</em>`;
  b.prepend(iconEl(app));
  b.onclick = e => (e.shiftKey ? detailPalette : launchPalette)(i);
  b.onmousemove = () => { if (pIndex !== i) { pIndex = i; paintPalette(); } };
  return b;
}
function renderPalette() {
  const groups = paletteGroups(normalize($('#pInput').value));
  pItems = groups.flatMap(g => g[1]);
  pIndex = 0;
  if (!pItems.length) {
    $('#pList').innerHTML = '<p class="empty">Eşleşen uygulama yok.</p>';
    return;
  }
  let i = 0;
  const titled = groups.length > 1;
  $('#pList').replaceChildren(...groups.flatMap(([title, apps]) => [
    ...(titled ? [Object.assign(document.createElement('p'), { className: 'palette-group', textContent: title })] : []),
    ...apps.map(app => paletteItemEl(app, i++))
  ]));
  paintPalette();
}
function detailPalette(i) {
  const app = pItems[i];
  if (!app) return;
  palette.close();
  if (!viewer.hidden) leaveViewer();
  showDetail(app);
}
function paintPalette() {
  $('#pList').querySelectorAll('.palette-item').forEach((b, i) => {
    b.classList.toggle('on', i === pIndex);
    b.setAttribute('aria-selected', i === pIndex);
    if (i === pIndex) b.scrollIntoView({ block: 'nearest' });
  });
}
function launchPalette(i) {
  const app = pItems[i];
  if (!app) return;
  palette.close();
  openApp(app);
}
function openPalette() {
  if (palette.open) return;
  [settings, lightbox].forEach(d => d.open && d.close());
  $('#pInput').value = '';
  renderPalette();
  palette.showModal();
  $('#pInput').focus();
}
$('#paletteBtn').onclick = openPalette;
$('#pInput').addEventListener('input', renderPalette);
$('#pInput').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!pItems.length) return;
    pIndex = (pIndex + (e.key === 'ArrowDown' ? 1 : -1) + pItems.length) % pItems.length;
    paintPalette();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    (e.shiftKey ? detailPalette : launchPalette)(pIndex);
  }
});
palette.addEventListener('click', e => { if (e.target === palette) palette.close(); });
addEventListener('keydown', e => {
  const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
  if (e.key === 'Escape' && !vMenu.hidden) toggleMenu(false);
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openPalette();
  } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    openPalette();
  }
});

/* ---------- Theme ---------- */
const THEMES = {
  light:     { color: '#eaf4fd', next: 'dark',      icon: '🌙', title: 'Koyu mod' },
  dark:      { color: '#070f1f', next: 'victorian', icon: '🎩', title: 'Viktoryen mod' },
  victorian: { color: '#efe4cc', next: 'genshin',   icon: '✨', title: 'Genshin modu' },
  genshin:   { color: '#171c33', next: 'light',     icon: '☀️', title: 'Açık mod' },
};
function applyTheme(t) {
  if (!THEMES[t]) t = 'light';
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name=theme-color]').content = THEMES[t].color;
  $('#themeBtn').textContent = THEMES[t].icon;
  $('#themeBtn').title = THEMES[t].title;
}
$('#themeBtn').onclick = () => {
  const next = (THEMES[document.documentElement.dataset.theme] || THEMES.light).next;
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (!localStorage.getItem(THEME_KEY)) applyTheme(e.matches ? 'dark' : 'light');
});
applyTheme(document.documentElement.dataset.theme || 'light');

/* ---------- Settings (18+) ---------- */
const settings = $('#settings');
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function resetSettings() {
  $('#sAdult').checked = adultOn;
  $('#sPassRow').hidden = $('#sError').hidden = true;
  $('#sPass').value = '';
}
$('#settingsBtn').onclick = () => { resetSettings(); settings.showModal(); };
$('#sClose').onclick = () => settings.close();
settings.addEventListener('click', e => { if (e.target === settings) settings.close(); });
$('#sAdult').onchange = () => {
  if (!$('#sAdult').checked) {
    $('#sPassRow').hidden = $('#sError').hidden = true;
    save(ADULT_KEY, false);
    if (adultOn) location.reload();
    return;
  }
  if (adultOn) return;
  $('#sPassRow').hidden = false;
  $('#sPass').focus();
};
$('#sForm').onsubmit = async e => {
  e.preventDefault();
  if (await sha256($('#sPass').value) !== ADULT_PASS_HASH) {
    $('#sError').hidden = false;
    $('#sPass').select();
    return;
  }
  save(ADULT_KEY, true);
  location.reload();
};

/* ---------- Falling snow ---------- */
(function snow() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = $('#snow');
  const ctx = canvas.getContext('2d');
  // Genshin theme: Pyro, Hydro, Anemo, Electro, Dendro, Cryo, Geo
  const ELEMENTS = ['255, 122, 82', '76, 194, 241', '116, 224, 190', '190, 134, 240', '165, 200, 59', '159, 214, 227', '250, 182, 50'];
  let w, h, flakes = [], raf;

  function resize() {
    // Phones resize the page whenever the address bar slides away: keep the snow as it is
    if (w === innerWidth && Math.abs(innerHeight - h) < 160) return;
    const dpr = innerWidth <= 720 ? 1 : devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(120, Math.round(w * h / 14000));
    flakes = Array.from({ length: count }, () => newFlake(true));
  }
  function newFlake(anywhere) {
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: Math.random() * 2.2 + 0.8,
      vy: Math.random() * 0.6 + 0.3,
      phase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.5 + 0.4,
      el: ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]
    };
  }
  function frame(t) {
    const rgb = getComputedStyle(document.documentElement).getPropertyValue('--snow').trim();
    const genshin = document.documentElement.dataset.theme === 'genshin' && !document.body.classList.contains('night');
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy * (1 + f.r * 0.3);
      f.x += Math.sin(t / 1500 + f.phase) * 0.35;
      if (f.y > h + 10) Object.assign(f, newFlake(false));
      ctx.beginPath();
      if (genshin) {
        // Four-pointed twinkling star
        const s = f.r * 2.4;
        ctx.moveTo(f.x, f.y - s);
        ctx.quadraticCurveTo(f.x, f.y, f.x + s, f.y);
        ctx.quadraticCurveTo(f.x, f.y, f.x, f.y + s);
        ctx.quadraticCurveTo(f.x, f.y, f.x - s, f.y);
        ctx.quadraticCurveTo(f.x, f.y, f.x, f.y - s);
        ctx.fillStyle = `rgba(${f.el}, ${f.a * (0.7 + 0.3 * Math.sin(t / 600 + f.phase))})`;
      } else {
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${f.a})`;
      }
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  const running = () => !document.hidden && !covered();
  addEventListener('resize', resize);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  function sync() {
    cancelAnimationFrame(raf);
    if (running()) raf = requestAnimationFrame(frame);
  }
  resize();
  sync();
})();

/* ---------- Init ---------- */
$('#search').addEventListener('input', renderGrid);
if (!SORTERS[sortBy]) sortBy = 'category';
$('#sort').value = sortBy;
$('#sort').onchange = () => { sortBy = $('#sort').value; save(SORT_KEY, sortBy); renderGrid(); };
$('#appCount').textContent = APPS.length;
const paintOffline = () => { $('#offlineBar').hidden = navigator.onLine; };
addEventListener('online', () => { paintOffline(); checkAll(); });
addEventListener('offline', () => { paintOffline(); checkAll(); });
paintOffline();
loadDates();
renderHero();
restartHero();
renderFresh();
renderNews();
renderCatTiles();
renderIntro();
renderPromos();
renderCompanies();
renderChips();
renderGrid();
renderSpotlight();
renderGames();
renderMadam();
renderAcademies();
renderMinerva();
renderLeau();
renderArcade();
if (adultOn) initNight();
$('#gamesCount').textContent = games.length;

renderLibrary();
checkAll();

// Launched from a home-screen shortcut or a shared link: ?app=<id>
const startApp = byId(new URLSearchParams(location.search).get('app'));
if (startApp) {
  history.replaceState(null, '', './');
  openApp(startApp);
}
