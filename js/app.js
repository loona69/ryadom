/* «Рядом» — прототип MVP. Без сервера: ответы хранятся в браузере (localStorage),
   ссылка для специалиста упаковывает подтверждённые ответы в саму ссылку.
   В настоящем продукте в ссылке будет только случайный токен (NFR-10). */
(function () {
  'use strict';

  const RY = window.RY;
  const KEY = 'ryadom.v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const lc1 = s => (s && s.length > 1 && s.charAt(1) === s.charAt(1).toLowerCase()) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));

  /* ---------- Иконки ---------- */
  const ic = (d, cls) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${cls ? ` class="${cls}"` : ''}>${d}</svg>`;
  const I = {
    back: ic('<path d="M15 5l-7 7 7 7"/>'),
    chev: ic('<path d="M9 5l7 7-7 7"/>', 'row__chev'),
    check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    eye: ic('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
    mic: ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>'),
    stop: ic('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/>'),
    file: ic('<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
    pencil: ic('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
    link: ic('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),
    share: ic('<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>'),
    qr: ic('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 19h2M19 14h1"/>'),
    download: ic('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>'),
    close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    lock: ic('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>'),
    camera: ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    phone: ic('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z"/>'),
    printer: ic('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'),
    minus: ic('<path d="M5 12h14"/>'),
    trash: ic('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    refresh: ic('<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>'),
    shield: ic('<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'),
    list: ic('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>')
  };
  const MARK = '<svg class="brand__mark" viewBox="0 0 30 22" aria-hidden="true" focusable="false"><path d="M2 3c4.5 0 8 4 8 8s-3.5 8-8 8c2-4 2-12 0-16z" fill="#A9C6E3"/><path d="M28 3c-4.5 0-8 4-8 8s3.5 8 8 8c-2-4-2-12 0-16z" fill="#A9C6E3"/><path d="M15 17.6c-4.6-3.2-5.6-6.4-4.6-8.4.9-1.8 3.4-2 4.6-.3 1.2-1.7 3.7-1.5 4.6.3 1 2 0 5.2-4.6 8.4z" fill="#E5443B"/></svg>';
  const brand = (href = '#/start') => `<a class="brand" href="${href}" aria-label="Рядом — на главную">${MARK}<span class="brand__word" aria-hidden="true">рядом</span></a>`;

  /* ---------- Состояние ---------- */
  function blank() {
    return { core: {}, sec: {}, photo: null, updated: {}, hidden: {}, email: '', consent: false, published: null, last: null, voiceOk: false, review: null, opens: [], notice: null, gone: null };
  }
  function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } }
  let S = load();
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { S.photo = null; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e2) { /* хранилище недоступно */ } }
  }
  function touch(id) { const t = new Date().toISOString(); S.updated[id] = t; S.updated._any = t; }

  /* ---------- Вопросы ---------- */
  const CORE_Q = {};
  RY.CORE.forEach((st, i) => st.questions.forEach(q => { q.step = i + 1; q.stepId = st.id; CORE_Q[q.id] = q; }));
  const SEC = {};
  RY.SECTIONS.forEach(s => { SEC[s.id] = s; });
  const REQUIRED = RY.CORE.flatMap(st => st.questions.filter(q => q.required));

  const kidName = (core) => cap(((core || S.core).name || '').trim());
  function nm(str, core) {
    const n = kidName(core) || 'ребёнок';
    return String(str || '').replace(/\{Name\}/g, cap(n)).replace(/\{name\}/g, n);
  }
  function opts(q) {
    if (q.groups) return q.groups.flatMap(g => g.options);
    if (q.type === 'scale') return RY.SCALES[q.scale];
    return q.options || [];
  }
  const olabel = (q, id) => { const o = opts(q).find(x => x[0] === id); return o ? o[1] : ''; };
  const plabel = (list, id) => { const o = list.find(x => x[0] === id); return o ? o[1] : ''; };
  const sv = v => v == null ? null : (typeof v === 'object' ? v.v : v);
  const shortLabel = q => q.short || nm(q.label);

  function phoneDigits(p) {
    let d = String(p || '').replace(/\D/g, '');
    if (d.length === 10 && d[0] === '9') d = '7' + d;
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    return d;
  }
  const phoneOk = p => /^7\d{10}$/.test(phoneDigits(p));
  function fmtPhone(p) { const d = phoneDigits(p); return d.length === 11 ? `+7 ${d.slice(1, 4)} ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9)}` : String(p || ''); }

  function answered(q, v) {
    if (v == null || !q) return false;
    switch (q.type) {
      case 'text': return !!String(v).trim();
      case 'monthyear': return !!(v.m && v.y);
      case 'contact': return !!(v.name && v.name.trim() && v.role && phoneOk(v.phone));
      case 'single': case 'scale': return !!sv(v);
      case 'multi': return !!((v.v && v.v.length) || (v.cOn && v.c && v.c.trim()));
      case 'minutes': return v !== '' && !isNaN(v);
      case 'situation': return !!((v.r && v.r.length) || (v.h && v.h.length));
    }
    return false;
  }
  const missing = (core = S.core) => REQUIRED.filter(q => !answered(q, core[q.id]));
  const secCount = (s, data) => s.items.filter(it => answered(it, (data || S.sec[s.id] || {})[it.id])).length;
  const filledSections = (sec = S.sec) => RY.SECTIONS.filter(s => secCount(s, sec[s.id] || {}) > 0).length;
  const hasDraft = () => Object.keys(S.core).some(k => answered(CORE_Q[k], S.core[k]));

  /* ---------- Даты и слова ---------- */
  const MGEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function plural(n, f) { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f[2]; if (b === 1) return f[0]; if (b > 1 && b < 5) return f[1]; return f[2]; }
  const nQ = n => `${n} ${plural(n, ['вопрос', 'вопроса', 'вопросов'])}`;
  function fmtDay(iso, year) { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${MGEN[d.getMonth()]}${year ? ' ' + d.getFullYear() : ''}`; }
  function fmtWhen(iso) {
    const d = new Date(iso); const t = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0);
    const diff = Math.round((a - b) / 864e5);
    return `${diff === 0 ? 'сегодня' : diff === 1 ? 'вчера' : fmtDay(iso)} в ${t}`;
  }
  function ageText(b) {
    if (!b || !b.m || !b.y) return '';
    const now = new Date(); const months = (now.getFullYear() - b.y) * 12 + (now.getMonth() + 1 - b.m);
    if (months < 0) return '';
    const y = Math.floor(months / 12), m = months % 12, out = [];
    if (y) out.push(`${y} ${plural(y, ['год', 'года', 'лет'])}`);
    if (m || !y) out.push(`${m} ${plural(m, ['месяц', 'месяца', 'месяцев'])}`);
    return out.join(' ');
  }
  const monthYear = b => (b && b.m && b.y) ? `${cap(RY.MONTHS[b.m - 1])} ${b.y}` : '';
  const roleLabel = id => (plabel(RY.ROLES, id) || '').toLowerCase();
  const fmtList = arr => arr.filter(Boolean).map((s, i) => i ? lc1(s) : cap(s)).join(', ');
  function maskEmail(e) { const [a, b] = String(e || '').split('@'); return b ? `${a.slice(0, 2)}***@${b}` : e; }
  const DIAG = { ras: 'РАС', zpr: 'ЗПР', zrr: 'ЗРР' };
  function diagText(v) { const id = sv(v); if (!id || id === 'skip') return ''; if (id === 'none') return 'пока нет'; if (id === 'other') return (v.d || '').trim() || 'другое'; return DIAG[id] || ''; }

  function fmtAnswer(q, v) {
    if (!answered(q, v)) return [];
    switch (q.type) {
      case 'text': return [String(v).trim()];
      case 'monthyear': return [monthYear(v)];
      case 'contact': return [`${cap(v.name.trim())}, ${roleLabel(v.role)}`, fmtPhone(v.phone)];
      case 'single': { const l = olabel(q, sv(v)); return [v.d && v.d.trim() ? `${l}: ${v.d.trim()}` : l]; }
      case 'scale': return [olabel(q, sv(v))];
      case 'multi': { const a = (v.v || []).map(id => olabel(q, id)).filter(Boolean); if (v.cOn && v.c && v.c.trim()) a.push(v.c.trim()); return a; }
      case 'minutes': return [`около ${v} ${plural(v, ['минуты', 'минут', 'минут'])}`];
      case 'situation': return [sitMeta(v)];
    }
    return [];
  }
  function sitMeta(v) {
    if (!answered({ type: 'situation' }, v)) return 'Можно добавить';
    const r = (v.r || []).map(id => plabel(RY.REACT, id)); const h = (v.h || []).map(id => plabel(RY.HELP, id));
    return r.length ? fmtList(r) : 'Помогает: ' + lc1(fmtList(h));
  }

  /* ---------- Ссылка: упаковка ответов (только для прототипа) ---------- */
  function toB64u(u8) { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function fromB64u(b) { b = b.replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; const s = atob(b); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  async function pack(str) {
    const bytes = new TextEncoder().encode(str);
    try {
      const cs = new CompressionStream('deflate-raw');
      const buf = await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer();
      return 'z' + toB64u(new Uint8Array(buf));
    } catch (e) { return 'j' + toB64u(bytes); }
  }
  async function unpack(s) {
    const bytes = fromB64u(s.slice(1));
    if (s[0] === 'z') {
      const ds = new DecompressionStream('deflate-raw');
      const buf = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();
      return new TextDecoder().decode(buf);
    }
    return new TextDecoder().decode(bytes);
  }
  /* Чем короче ссылка, тем проще QR читается камерой с бумаги: убираем пустое, даты — без времени */
  function slim(o) {
    if (Array.isArray(o)) return o.length ? o : undefined;
    if (o && typeof o === 'object') {
      const r = {}; Object.keys(o).forEach(k => { const v = slim(o[k]); if (v !== undefined) r[k] = v; });
      return Object.keys(r).length ? r : undefined;
    }
    return (o === '' || o === null || o === false) ? undefined : o;
  }
  const day = iso => iso ? iso.slice(0, 10) : undefined;
  function linkPayload() {
    const c = clone(S.core); if (S.hidden.diagnosis) delete c.diagnosis;
    Object.keys(c).forEach(k => { if (!answered(CORE_Q[k], c[k])) delete c[k]; });
    if (c.contact) c.contact.phone = phoneDigits(c.contact.phone);
    const s = {}, u = { _any: day(S.updated._any) };
    RY.SECTIONS.forEach(x => {
      if (S.hidden[x.id] || !secCount(x)) return;
      s[x.id] = {}; x.items.forEach(it => { const v = S.sec[x.id][it.id]; if (answered(it, v)) s[x.id][it.id] = v; });
      u[x.id] = day(S.updated[x.id]);
    });
    return slim({ lv: (S.published && S.published.lv) || 1, c, s, u });
  }
  const BASE = () => location.origin + location.pathname;
  let LINK = '';
  async function shareLink() { LINK = BASE() + '#/p/' + await pack(JSON.stringify(linkPayload())); return LINK; }
  function drawQR(canvas, text, size) {
    if (!canvas || typeof qrcode !== 'function') return false;
    try {
      const qr = qrcode(0, 'L'); qr.addData(text); qr.make();
      const n = qr.getModuleCount(), quiet = 4, scale = Math.max(2, Math.floor(size / (n + quiet * 2))), px = (n + quiet * 2) * scale;
      canvas.width = px; canvas.height = px;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, px, px); ctx.fillStyle = '#10202F';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- Маршруты ---------- */
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const i = h.indexOf('?'); const path = i < 0 ? h : h.slice(0, i); const qs = i < 0 ? '' : h.slice(i + 1);
    return { path, parts: path.split('/').filter(Boolean), params: Object.fromEntries(new URLSearchParams(qs)) };
  }
  function u(path, params) {
    const q = Object.entries(params || {}).filter(([, v]) => v != null && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return '#/' + path + (q ? '?' + q : '');
  }
  const keepP = p => ({ fill: p.fill, back: p.back });

  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
  function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }

  let first = true;
  function route(r) {
    const [a, b] = r.parts;
    switch (a) {
      case undefined: case 'start': return Start(r);
      case 'upload': return Upload(r);
      case 'review': return Review(r);
      case 'q': return Question(r, Math.min(7, Math.max(1, +b || 1)));
      case 'publish': return Publish(r);
      case 'home': return Home(r);
      case 'qr': return QRScreen(r);
      case 'more': return b ? Section(r, b) : More(r);
      case 'access': return Access(r);
      case 'signin': return Signin(r);
      case 'preview': return Preview(r);
      case 'p': return Spec(r, b || 'demo');
      case 'map': return MapScreen(r);
      default: return Start(r);
    }
  }
  function render(opts = {}) {
    clearTimers();
    const r = parseHash();
    const out = route(r);
    app.className = 'app' + (out.wide ? ' app--wide' : '');
    app.innerHTML = out.html;
    document.title = (out.title ? out.title + ' · ' : '') + 'Рядом';
    markMap();
    if (out.after) out.after(r);
    const focusSel = opts.focus || out.focus;
    if (focusSel) { const el = $(focusSel, app); if (el) { if (el.tabIndex < 0 && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.tabIndex = -1; el.focus({ preventScroll: !!(opts.keep || out.keepScroll) }); } }
    else if (!opts.keep && !first) { const h = $('h1', app); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    if (!opts.keep && !out.keepScroll) window.scrollTo(0, 0);
    first = false;
  }
  window.addEventListener('hashchange', () => render());

  /* ---------- Общие куски ---------- */
  function topbar({ back, label, save = false, preview = false, step = 0, backLabel = 'Назад', icon }) {
    const has = hasDraft();
    return `<header class="topbar noprint"><div class="topbar__row">
      ${back ? `<a class="iconbtn" href="${back}" aria-label="${backLabel}">${icon || I.back}</a>` : ''}
      <div class="topbar__text"><span class="topbar__label">${label}</span>
      ${save ? `<span class="savestate" id="savestate" data-state="${has ? 'saved' : 'idle'}" role="status">${I.check}<span>${has ? 'Сохранено' : 'Автосохранение'}</span></span>` : ''}</div>
      ${preview ? `<a class="tbtn tbtn--icon" href="${u('preview', { back: location.hash.replace(/^#\//, '') })}">${I.eye}<span>Просмотр</span></a>` : ''}
    </div>${step ? `<div class="steps" aria-hidden="true">${RY.CORE.map((_, i) => `<i class="${i + 1 < step ? 'is-done' : i + 1 === step ? 'is-now' : ''}"></i>`).join('')}</div>` : ''}</header>`;
  }
  let saveT;
  function saved() {
    const el = $('#savestate'); if (!el) return;
    el.dataset.state = 'saving'; el.lastElementChild.textContent = 'Сохраняем…';
    clearTimeout(saveT);
    saveT = setTimeout(() => { el.dataset.state = 'saved'; el.lastElementChild.textContent = 'Сохранено'; }, 300);
  }
  function noticeHTML() {
    if (!S.notice) return '';
    const n = S.notice; S.notice = null; persist();
    return `<div class="notice" role="status">${I.info}<p>${esc(n)}</p><button class="iconbtn" type="button" data-action="dismiss" aria-label="Скрыть сообщение">${I.close}</button></div>`;
  }
  const choice = (href, icon, title, text, primary, extra = '') =>
    `<a class="choice${primary ? ' choice--primary' : ''}" href="${href}"${extra}><span class="choice__icon">${icon}</span><span class="choice__body"><span class="choice__title">${title}</span><span class="choice__text">${text}</span></span></a>`;
  const row = (href, title, meta, icon, extra = '') =>
    `<li><a class="row" href="${href}"${extra}>${icon ? `<span class="row__icon">${icon}</span>` : ''}<span class="row__main"><span class="row__title">${title}</span>${meta ? `<span class="row__meta">${meta}</span>` : ''}</span>${I.chev}</a></li>`;

  /* ---------- Поля вопросов ---------- */
  const chip = (type, name, value, label, checked, extra = {}) =>
    `<label class="chip chip--${type}${extra.voice ? ' from-voice' : ''}"><input type="${type}" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}${extra.disabled ? ' disabled' : ''}><span>${esc(label)}${extra.voice ? '<span class="sr-only"> (отмечено по голосу)</span>' : ''}</span></label>`;

  function voiceSet(val) {
    const s = new Set(); if (!val || typeof val !== 'object') return s;
    if (Array.isArray(val.v)) val.v.forEach(x => s.add(x)); else if (val.v) s.add(val.v);
    if (val.cOn) s.add('__custom'); if (val.role) s.add(val.role);
    return s;
  }

  function renderQ(q, val, p, o = {}) {
    const id = p + q.id;
    const core = o.core;
    const label = nm(q.label || '', core);
    const vs = o.voice || new Set();
    const attrs = `data-q="${q.id}"${o.scope ? ` data-scope="${o.scope}"` : ''}`;
    const tag = q.optional ? ' <span class="tag">Можно пропустить</span>' : '';
    const hint = q.hint ? `<p class="hint" id="${id}-hint">${esc(nm(q.hint, core))}</p>` : '';
    const titleCls = 'q__title' + (o.item ? ' q__title--item' : '');
    switch (q.type) {
      case 'text': {
        if (o.item) {
          const v = val || '';
          return `<div class="q field" ${attrs}><label class="${titleCls}" for="${id}">${esc(label)}</label>${hint}<textarea class="input textarea" id="${id}" maxlength="200" rows="2"${q.hint ? ` aria-describedby="${id}-hint"` : ''}>${esc(v)}</textarea><p class="counter"><span>${v.length}</span> из 200</p></div>`;
        }
        return `<div class="q field" ${attrs}><label class="${titleCls}" for="${id}">${esc(label)}${tag}</label>${hint}<input class="input" id="${id}" type="text" maxlength="${q.max || 200}" autocomplete="off" autocapitalize="words" value="${esc(val || '')}"${q.hint ? ` aria-describedby="${id}-hint"` : ''}></div>`;
      }
      case 'monthyear': {
        const v = val || {}; const now = new Date().getFullYear(); const years = []; for (let y = now; y >= now - 15; y--) years.push(y);
        return `<fieldset class="q" ${attrs}><legend class="${titleCls}">${esc(label)}${tag}</legend>${hint}
          <div class="pair"><div class="field"><label class="sublabel" for="${id}-m">Месяц</label><select class="input select" id="${id}-m" data-part="m"><option value="">Выберите</option>${RY.MONTHS.map((m, i) => `<option value="${i + 1}"${+v.m === i + 1 ? ' selected' : ''}>${cap(m)}</option>`).join('')}</select></div>
          <div class="field"><label class="sublabel" for="${id}-y">Год</label><select class="input select" id="${id}-y" data-part="y"><option value="">Выберите</option>${years.map(y => `<option value="${y}"${+v.y === y ? ' selected' : ''}>${y}</option>`).join('')}</select></div></div></fieldset>`;
      }
      case 'photo': {
        return `<div class="q" data-q="photo"><p class="${titleCls}">${esc(label)}${tag}</p>${hint}
          <div class="photo">${S.photo ? `<img class="photo__img" src="${S.photo}" alt="Фото ребёнка">` : `<span class="photo__ph">${I.camera}</span>`}
          <div class="photo__actions"><input type="file" id="${id}-file" class="sr-only" accept="image/*" data-photo><label class="btn btn--secondary btn--sm btn--auto" for="${id}-file">${S.photo ? 'Заменить фото' : 'Добавить фото'}</label>${S.photo ? '<button type="button" class="tbtn" data-action="photo-remove">Убрать фото</button>' : ''}</div></div>
          <p class="err" id="${id}-err" hidden></p></div>`;
      }
      case 'contact': {
        const v = val || {}; const bad = v.phone && !phoneOk(v.phone);
        return `<div class="q" ${attrs}>
          <div class="field"><label class="${titleCls}" for="${id}-name">Ваше имя</label><input class="input" id="${id}-name" data-part="name" autocomplete="given-name" autocapitalize="words" maxlength="60" value="${esc(v.name || '')}"></div>
          <fieldset class="subq"><legend class="${titleCls}">Кем вы приходитесь ребёнку?</legend><div class="chips">${RY.ROLES.map(r => chip('radio', id + '-role', r[0], r[1], v.role === r[0], { voice: vs.has(r[0]) })).join('')}</div></fieldset>
          <div class="field"><label class="${titleCls}" for="${id}-phone">Телефон</label><p class="hint" id="${id}-phone-hint">Например: +7 900 123-45-67</p>
          <input class="input" id="${id}-phone" data-part="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="${esc(v.phone ? fmtPhone(v.phone) : '')}" aria-describedby="${id}-phone-hint ${id}-phone-err" aria-invalid="${bad ? 'true' : 'false'}">
          <p class="err" id="${id}-phone-err"${bad ? '' : ' hidden'}>${I.info}<span>Проверьте номер: в нём должно быть 11 цифр</span></p></div></div>`;
      }
      case 'scale': {
        const cur = sv(val);
        return `<fieldset class="q q--scale" ${attrs}><legend class="${titleCls}">${esc(label)}</legend><div class="seg">${opts(q).map(x => `<label><input type="radio" name="${id}" value="${x[0]}"${cur === x[0] ? ' checked' : ''}><span>${esc(x[1])}</span></label>`).join('')}</div></fieldset>`;
      }
      case 'single': {
        const cur = sv(val); const list = opts(q);
        const details = list.filter(x => x[2]).map(x => `<div class="field detail" data-detail="${x[0]}"${cur === x[0] ? '' : ' hidden'}><label class="sublabel" for="${id}-d-${x[0]}">${esc(x[2])}</label><input class="input" id="${id}-d-${x[0]}" data-part="d" maxlength="200" value="${esc(cur === x[0] && val && val.d ? val.d : '')}"></div>`).join('');
        const showHide = q.hideToggle && cur && cur !== 'skip' && cur !== 'none';
        const hideToggle = q.hideToggle ? `<div class="detail" data-hidetoggle${showHide ? '' : ' hidden'}><label class="chip chip--checkbox"><input type="checkbox" data-hidediag${S.hidden.diagnosis ? ' checked' : ''}><span>Не показывать заключение по ссылке</span></label></div>` : '';
        return `<fieldset class="q" ${attrs}><legend class="${titleCls}">${esc(label)}${tag}</legend>${hint}<div class="chips">${list.map(x => chip('radio', id, x[0], x[1], cur === x[0], { voice: vs.has(x[0]) })).join('')}</div>${details}${hideToggle}</fieldset>`;
      }
      case 'multi': {
        const v = val || {}; const sel = new Set(v.v || []); const n = sel.size + (v.cOn ? 1 : 0); const full = q.max && n >= q.max;
        const c = x => chip('checkbox', id, x[0], x[1], sel.has(x[0]), { voice: vs.has(x[0]), disabled: full && !sel.has(x[0]) });
        const customChip = q.custom ? chip('checkbox', id, '__custom', 'Свой вариант', !!v.cOn, { voice: vs.has('__custom'), disabled: full && !v.cOn }) : '';
        const list = q.groups
          ? q.groups.map(g => `<div class="group"><p class="group__label">${esc(g.label)}</p><div class="chips">${g.options.map(c).join('')}</div></div>`).join('') + (q.custom ? `<div class="group"><div class="chips">${customChip}</div></div>` : '')
          : `<div class="chips">${q.options.map(c).join('')}${customChip}</div>`;
        const custom = q.custom ? `<div class="field detail" data-custom${v.cOn ? '' : ' hidden'}><label class="sublabel" for="${id}-c">Ваш вариант</label><textarea class="input textarea" id="${id}-c" data-part="c" maxlength="200" rows="2">${esc(v.c || '')}</textarea><p class="counter"><span>${(v.c || '').length}</span> из 200</p></div>` : '';
        const max = q.max ? `<p class="hint maxnote">Выбрано <b data-count>${n}</b> из ${q.max}</p>` : '';
        const fullNote = q.max ? `<p class="note detail" data-full${full ? '' : ' hidden'}>${I.info}<span>Можно выбрать до трёх. Чтобы выбрать другое, снимите один из вариантов.</span></p>` : '';
        return `<fieldset class="q" ${attrs}><legend class="${titleCls}">${esc(label)}${tag}</legend>${hint}${max}${list}${fullNote}${custom}</fieldset>`;
      }
      case 'minutes': {
        const v = val == null ? '' : val;
        return `<div class="q field" ${attrs}><label class="${titleCls}" for="${id}">${esc(label)}</label>${hint}<div class="stepper"><button type="button" class="iconbtn" data-action="min-step" data-d="-5" data-for="${id}" aria-label="Меньше на 5 минут">${I.minus}</button><input class="input" id="${id}" type="number" inputmode="numeric" min="0" max="120" step="1" value="${esc(v)}"${q.hint ? ` aria-describedby="${id}-hint"` : ''}><button type="button" class="iconbtn" data-action="min-step" data-d="5" data-for="${id}" aria-label="Больше на 5 минут">${I.plus}</button><span class="muted">минут</span></div></div>`;
      }
      case 'situation': {
        const v = val || {}; const r = new Set(v.r || []), h = new Set(v.h || []);
        return `<details class="sit" ${attrs}${answered(q, v) ? ' open' : ''}><summary><span class="sit__head"><span class="sit__title">${esc(label)}</span><span class="sit__meta">${esc(sitMeta(v))}</span></span></summary>
          <div class="sit__body"><fieldset><legend class="sublabel">Как реагирует</legend><div class="chips">${RY.REACT.map(x => chip('checkbox', id + '-r', x[0], x[1], r.has(x[0]))).join('')}</div></fieldset>
          <fieldset><legend class="sublabel">Что помогает</legend><div class="chips">${RY.HELP.map(x => chip('checkbox', id + '-h', x[0], x[1], h.has(x[0]))).join('')}</div></fieldset></div></details>`;
      }
    }
    return '';
  }

  function readQ(q, root) {
    const g = s => root.querySelector(s);
    switch (q.type) {
      case 'text': { const el = g('input,textarea'); return el ? el.value : ''; }
      case 'monthyear': return { m: +g('[data-part="m"]').value || null, y: +g('[data-part="y"]').value || null };
      case 'contact': { const r = g('input[type="radio"]:checked'); return { name: g('[data-part="name"]').value, role: r ? r.value : null, phone: g('[data-part="phone"]').value }; }
      case 'scale': { const c = g('input[type="radio"]:checked'); return c ? c.value : null; }
      case 'single': { const c = g('input[type="radio"]:checked'); if (!c) return null; const d = g(`[data-detail="${c.value}"] input`); return d ? { v: c.value, d: d.value } : { v: c.value }; }
      case 'multi': {
        const vals = $$('.chips input[type="checkbox"]:checked', root).map(i => i.value);
        const ct = g('[data-part="c"]');
        return { v: vals.filter(x => x !== '__custom'), cOn: vals.includes('__custom'), c: ct ? ct.value : '' };
      }
      case 'minutes': { const n = g('input').value; return n === '' ? null : Math.max(0, Math.min(120, Math.round(+n))); }
      case 'situation': return { r: $$('input[name$="-r"]:checked', root).map(i => i.value), h: $$('input[name$="-h"]:checked', root).map(i => i.value) };
    }
    return null;
  }

  function updateQ(q, root, val) {
    if (q.type === 'single') {
      const cur = sv(val);
      $$('[data-detail]', root).forEach(el => { el.hidden = el.dataset.detail !== cur; });
      const ht = $('[data-hidetoggle]', root); if (ht) ht.hidden = !cur || cur === 'skip' || cur === 'none';
    }
    if (q.type === 'multi') {
      const cf = $('[data-custom]', root); if (cf) cf.hidden = !val.cOn;
      if (q.max) {
        const n = val.v.length + (val.cOn ? 1 : 0), full = n >= q.max;
        $$('.chips input[type="checkbox"]', root).forEach(i => { if (!i.checked) i.disabled = full; });
        const cnt = $('[data-count]', root); if (cnt) cnt.textContent = n;
        const fn = $('[data-full]', root); if (fn) fn.hidden = !full;
      }
    }
    if (q.type === 'situation') { const m = $('.sit__meta', root); if (m) m.textContent = sitMeta(val); }
  }

  function findQ(root) {
    const sc = root.dataset.scope || '';
    const id = root.dataset.q;
    if (sc === 'core' || sc.startsWith('rv:')) {
      if (CORE_Q[id]) return CORE_Q[id];
      for (const s of RY.SECTIONS) { const it = s.items.find(x => x.id === id); if (it && sc.startsWith('rv:')) { const f = RY.FOUND[+sc.slice(3)]; if (f && f.sec === s.id) return it; } }
    }
    if (sc.startsWith('sec:')) { const s = SEC[sc.slice(4)]; return s && s.items.find(x => x.id === id); }
    return null;
  }

  /* ================= Экраны ================= */

  function Start() {
    const name = kidName();
    let choices;
    if (S.published) {
      choices = choice('#/home', I.file, `Открыть анкету: ${esc(name)}`, 'Отправить специалисту, дополнить, изменить ответы', true);
    } else if (hasDraft()) {
      const step = /^q\/\d/.test(S.last || '') ? +S.last.split('/')[1] : 1;
      choices = choice('#/' + (S.last || 'q/1'), I.pencil, 'Продолжить заполнение', `${name ? esc(name) + ': в' : 'В'}ы остановились на шаге ${step} из 7`, true)
        + choice('#/upload', I.file, 'У меня есть заполненная анкета', 'Выберите тестовый файл и проверьте ответы на примере');
    } else {
      choices = choice('#/upload', I.file, 'У меня есть заполненная анкета', 'Выберите тестовый файл и проверьте ответы на примере', true)
        + choice('#/q/1', I.pencil, 'Заполнить с нуля', '7 коротких шагов, около 10 минут');
    }
    return {
      title: 'Одна анкета о ребёнке для всех специалистов',
      html: `<main class="screen" id="main">
        <div class="start-head">${brand()}<a class="tbtn tbtn--plain" href="#/p/demo">Пример анкеты</a></div>
        ${noticeHTML()}
        <div class="art" aria-hidden="true"><span class="emboss">рядом</span></div>
        <div class="stack">
          <h1 class="h1 h1--xl">Одна анкета о&nbsp;ребёнке — для всех специалистов</h1>
          <p class="lead">Это прототип. Используйте только вымышленные данные. Ответы сохраняются в этом браузере.</p>
        </div>
        <div class="stack">${choices}</div>
        <ul class="assure">
          <li>${I.lock}<span>Без регистрации и пароля</span></li>
          <li>${I.check}<span>Ответы сохраняются сами — можно прерваться</span></li>
          <li>${I.shield}<span>Анкету увидит каждый, кому передадут ссылку</span></li>
        </ul>
        <div class="start-links"><a class="tbtn only-narrow" href="#/map">Карта экранов прототипа</a></div>
      </main>`
    };
  }

  /* ----- Загрузка готовой анкеты ----- */
  const UP = { files: [], errs: [], name: '' };
  const OK_EXT = /\.(docx?|pdf)$/i;
  function Upload(r) {
    const s = r.params.s;
    if (s === 'loading') return UploadLoading(r);
    if (s === 'error') return UploadError();
    const files = UP.files.map((f, i) => `<li class="file">${I.file}<span class="file__name">${esc(f.name)}</span><span class="file__size">${(f.size / 1048576).toFixed(1).replace('.', ',')} МБ</span><button type="button" class="iconbtn" data-action="up-remove" data-i="${i}" aria-label="Убрать файл ${esc(f.name)}">${I.close}</button></li>`).join('');
    return {
      title: 'Загрузка анкеты',
      html: `${topbar({ back: '#/start', label: 'Загрузка анкеты' })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">Загрузите анкету из центра</h1>
        <p class="lead">Подойдёт Word или PDF: до 3 файлов, до 10 МБ каждый. Мы найдём ответы и покажем их вам на проверку.</p></div>
        <div class="stack">
          <input type="file" id="up" class="sr-only" multiple data-upload accept=".doc,.docx,.pdf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
          <label for="up" class="drop">${I.file}<span class="drop__title">${UP.files.length ? 'Добавить ещё файл' : 'Выбрать файл'}</span><span class="drop__text">Word (.doc, .docx) или PDF</span></label>
          ${files ? `<ul class="files" aria-label="Выбранные файлы">${files}</ul>` : ''}
          <div id="up-status" role="status">${UP.errs.map(e => `<p class="err">${I.info}<span>${esc(e)}</span></p>`).join('')}</div>
        </div>
        <p class="note">${I.lock}<span>Файл удалим сразу после разбора. Сохраним только ответы, которые вы подтвердите.</span></p>
        <p class="proto"><b>Прототип.</b> Файл никуда не отправляется: найденные ответы показаны на примере. Файл со словом «скан» в названии покажет экран ошибки.</p>
        <a class="tbtn" href="#/q/1">Нет файла под рукой? Заполнить с нуля</a>
      </main>
      <div class="bar"><button class="btn btn--primary" type="button" data-action="up-start">Прочитать анкету</button></div>`
    };
  }
  function onFiles(inp) {
    UP.errs = [];
    Array.from(inp.files || []).forEach(f => {
      if (!OK_EXT.test(f.name)) UP.errs.push(`«${f.name}» не подойдёт: нужен Word или PDF. Фото и сканы анкет научимся читать позже.`);
      else if (f.size > 10 * 1048576) UP.errs.push(`«${f.name}» больше 10 МБ. Попробуйте сохранить анкету без картинок.`);
      else if (UP.files.length >= 3) UP.errs.push('Можно загрузить до 3 файлов — лишние мы не добавили.');
      else UP.files.push({ name: f.name, size: f.size });
    });
    render({ keep: true, focus: UP.errs.length ? '#up-status' : '.files' });
  }
  function UploadLoading(r) {
    const steps = ['Открываем файл', 'Ищем ответы на вопросы', 'Сверяем с вариантами анкеты'];
    return {
      title: 'Читаем анкету',
      html: `${topbar({ back: '#/upload', label: 'Загрузка анкеты' })}
      <main class="screen" id="main" aria-busy="true">
        <div class="stack"><h1 class="h1">Читаем анкету…</h1><p class="lead">Обычно это занимает до минуты.</p></div>
        <div class="indet" role="progressbar" aria-label="Читаем анкету"></div>
        <ol class="checklist" id="chk">${steps.map((s, i) => `<li class="${i === 0 ? 'is-now' : ''}">${s}</li>`).join('')}</ol>
        <p class="note">${I.lock}<span>Файл удалим сразу после разбора.</span></p>
      </main>
      <div class="bar"><a class="btn btn--secondary" href="#/upload">Отменить</a></div>`,
      after() {
        const li = $$('#chk li');
        const step = i => { li.forEach((el, j) => { el.className = j < i ? 'is-done' : j === i ? 'is-now' : ''; }); };
        later(() => step(1), 1000); later(() => step(2), 2000);
        if (r.params.hold) return;
        later(() => {
          const scan = UP.files.some(f => /скан|scan/i.test(f.name));
          if (scan) { location.replace('#/upload?s=error'); return; }
          S.review = null; persist(); UP.files = []; location.replace('#/review');
        }, 3200);
      }
    };
  }
  function UploadError() {
    return {
      title: 'Не получилось прочитать анкету',
      html: `${topbar({ back: '#/upload', label: 'Загрузка анкеты' })}
      <main class="screen" id="main">
        <div class="gone"><span class="gone__icon">${I.file}</span>
        <h1 class="h1">Не получилось прочитать анкету</h1>
        <p class="lead">Похоже, это скан или фото — такие файлы мы пока не читаем. Можно выбрать другой файл или заполнить анкету с нуля: это около 10 минут.</p>
        <p class="note">${I.check}<span>Всё, что вы уже ввели, сохранилось.</span></p></div>
      </main>
      <div class="bar"><a class="btn btn--primary" href="#/q/1">Заполнить с нуля</a><a class="btn btn--secondary" href="#/upload" data-action="up-clear">Выбрать другой файл</a></div>`
    };
  }

  /* ----- Проверка найденных ответов ----- */
  function reviewCore() {
    const it = S.review && S.review.items[0];
    return { name: it && it.st !== 'removed' ? it.value : S.core.name };
  }
  function answerHTML(f, v) {
    if (f.q) return `<ul class="answer">${fmtAnswer(CORE_Q[f.q], v).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const s = SEC[f.sec];
    return `<ul class="answer answer--rows">${Object.keys(v).map(k => { const it = s.items.find(x => x.id === k); return `<li><span>${esc(it.label)}</span><span>${esc(olabel(it, v[k]))}</span></li>`; }).join('')}</ul>`;
  }
  function rvCard(i) {
    const f = RY.FOUND[i], it = S.review.items[i];
    const qd = f.q ? CORE_Q[f.q] : null;
    const core = reviewCore();
    const qlabel = qd ? nm(qd.label, core) : 'Что делает сам, а с чем нужна помощь';
    const quote = `<blockquote class="quote"><p>«${esc(f.quote)}»</p><footer>Из вашей анкеты, ${esc(f.where)}</footer></blockquote>`;
    const btn = (act, text, icon) => `<button type="button" class="btn btn--secondary btn--sm" data-action="${act}" data-i="${i}" aria-describedby="rvq-${i}">${icon || ''}${text}</button>`;
    if (it.st === 'removed') {
      return `<article class="rv rv--removed" id="rv-${i}"><span>Убрали: ${esc(qd ? shortLabel(qd) : 'Самообслуживание')}</span><button type="button" class="tbtn" data-action="rv-undo" data-i="${i}">Вернуть</button></article>`;
    }
    if (it.st === 'edit') {
      const editor = qd ? renderQ(qd, it.value, `rv${i}-`, { scope: 'rv:' + i, core })
        : `<div class="scale-list">${Object.keys(f.value).map(k => renderQ(SEC[f.sec].items.find(x => x.id === k), it.value[k], `rv${i}-`, { scope: 'rv:' + i, item: true })).join('')}</div>`;
      return `<article class="rv" id="rv-${i}"><p class="rv__q" id="rvq-${i}">Исправьте ответ</p><div class="qs">${editor}</div>${quote}<div class="rv__actions">${btn('rv-save', 'Сохранить', I.check)}${btn('rv-cancel', 'Отмена')}</div></article>`;
    }
    if (it.st === 'ok') {
      return `<article class="rv rv--ok" id="rv-${i}"><p class="rv__q" id="rvq-${i}">${esc(qlabel)}</p>${answerHTML(f, it.value)}<div class="rv__status"><span class="rv__ok">${I.check}Верно</span><button type="button" class="tbtn" data-action="rv-edit" data-i="${i}" aria-describedby="rvq-${i}">Изменить</button></div></article>`;
    }
    return `<article class="rv" id="rv-${i}"><p class="rv__q" id="rvq-${i}">${esc(qlabel)}</p>${answerHTML(f, it.value)}${f.note ? `<p class="small">${esc(f.note)}</p>` : ''}${quote}
      <div class="rv__actions">${btn('rv-ok', 'Верно', I.check)}${btn('rv-edit', 'Исправить')}${btn('rv-remove', 'Убрать')}</div></article>`;
  }
  function rvGroups() {
    const groups = [];
    RY.FOUND.forEach((f, i) => { let g = groups.find(x => x.name === f.section); if (!g) groups.push(g = { name: f.section, idx: [] }); g.idx.push(i); });
    return groups;
  }
  function rvConfirmedCore() {
    const core = clone(S.core);
    RY.FOUND.forEach((f, i) => { if (f.q && S.review.items[i].st === 'ok') core[f.q] = S.review.items[i].value; });
    return core;
  }
  function Review() {
    if (!S.review) { S.review = { items: RY.FOUND.map(f => ({ st: 'new', value: clone(f.value) })) }; persist(); }
    const total = RY.FOUND.reduce((a, f) => a + (f.count || 1), 0);
    const groups = rvGroups();
    return {
      title: 'Проверка ответов',
      html: `${topbar({ back: '#/upload', label: 'Проверка ответов' })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">Нашли ответы на ${nQ(total)}</h1>
          <p class="lead">Проверьте их — это быстрее, чем заполнять заново.</p>
          <div class="rv-progress"><p class="small" id="rv-count"></p><div class="meter" aria-hidden="true"><i id="rv-meter"></i></div></div></div>
        ${groups.map((g, gi) => `<section class="rv-group" aria-labelledby="rvg-${gi}"><div class="rv-group__head"><h2 class="h3" id="rvg-${gi}">${esc(g.name)}</h2><button type="button" class="tbtn" data-action="rv-all" data-g="${gi}">Подтвердить раздел</button></div>${g.idx.map(rvCard).join('')}</section>`).join('')}
        <p class="proto"><b>Прототип.</b> Ответы и цитаты показаны на примере анкеты центра.</p>
      </main>
      <div class="bar"><p class="bar__note" id="rv-note" role="status"></p><button class="btn btn--primary" type="button" data-action="rv-next" id="rv-next">Дальше</button></div>`,
      after: rvMeta
    };
  }
  function rvMeta() {
    let total = 0, done = 0, left = 0;
    RY.FOUND.forEach((f, i) => { const c = f.count || 1; total += c; if (S.review.items[i].st === 'new' || S.review.items[i].st === 'edit') left += c; else done += c; });
    $('#rv-count').textContent = `Проверено ${done} из ${total}`;
    $('#rv-meter').style.width = (done / total * 100) + '%';
    const m = missing(rvConfirmedCore()).length;
    $('#rv-note').textContent = left ? 'Ответы без отметки «Верно» в анкету не попадут' : (m ? `В анкете не нашлось ответа на ${nQ(m)}` : 'Все обязательные ответы на месте');
    $('#rv-next').textContent = left ? 'Дальше' : (m ? `Ответить на ${nQ(m)}` : 'Перейти к отправке');
    rvGroups().forEach((g, gi) => { const b = $(`[data-action="rv-all"][data-g="${gi}"]`); if (b) b.hidden = !g.idx.some(i => S.review.items[i].st === 'new'); });
  }
  function rvReplace(i, focusSel) {
    const el = $('#rv-' + i); if (!el) return;
    el.outerHTML = rvCard(i); persist(); rvMeta();
    const f = focusSel && $(focusSel); if (f) f.focus({ preventScroll: true });
  }
  function rvNextNew(i) { for (let j = i + 1; j < S.review.items.length; j++) if (S.review.items[j].st === 'new') return `#rv-${j} [data-action="rv-ok"]`; return '#rv-next'; }
  function rvApply() {
    RY.FOUND.forEach((f, i) => {
      const it = S.review.items[i]; if (it.st !== 'ok') return;
      if (f.q) { S.core[f.q] = clone(it.value); touch(CORE_Q[f.q].stepId); }
      else { S.sec[f.sec] = Object.assign(S.sec[f.sec] || {}, clone(it.value)); touch(f.sec); }
    });
    persist();
    const m = missing();
    location.hash = m.length ? u('q/' + m[0].step, { fill: 1 }) : '#/publish';
  }

  /* ----- Вопросы ядра ----- */
  function nextHref(n, p) {
    if (p.back) return '#/' + p.back;
    if (p.fill) { const m = missing().map(q => q.step).filter(s => s > n); return m.length ? u('q/' + Math.min(...m), { fill: 1 }) : '#/publish'; }
    return n < 7 ? '#/q/' + (n + 1) : '#/publish';
  }
  function Question(r, n) {
    const st = RY.CORE[n - 1]; const p = r.params; const mode = p.voice || '';
    if (mode && mode !== 'result') return VoiceScreen(n, st, mode, p);
    if (!mode) { S.last = 'q/' + n; persist(); }
    const next = nextHref(n, p);
    const nextLabel = p.back === 'publish' ? 'Вернуться к отправке' : p.back ? 'Готово' : (next === '#/publish' ? 'Перейти к отправке' : 'Дальше');
    const prev = p.back ? '#/' + p.back : (n > 1 ? u('q/' + (n - 1), { fill: p.fill }) : '#/start');
    const proposal = mode === 'result' ? RY.VOICE[st.id] : null;
    const values = proposal ? Object.assign({}, S.core, proposal.set) : S.core;
    const core = proposal ? values : S.core;
    const qs = st.questions.map(q => renderQ(q, values[q.id], 'f-', { scope: 'core', core, voice: proposal && proposal.set[q.id] ? voiceSet(proposal.set[q.id]) : null })).join('');
    const keep = keepP(p);
    const heard = proposal ? `<section class="card card--soft stack" aria-labelledby="heard-h">
        <h2 class="h3" id="heard-h">Мы услышали</h2>
        <label class="sr-only" for="heard">Распознанный текст, его можно исправить</label>
        <textarea class="input textarea" id="heard" rows="3">${esc(proposal.text)}</textarea>
        <p class="hint">Варианты со значком микрофона мы отметили по вашему рассказу. Проверьте их: ответ сохранится, когда нажмёте «${nextLabel}».</p>
        <div class="start-links"><a class="tbtn" href="${u('q/' + n, Object.assign({ voice: 'rec' }, keep))}">${I.mic}Записать заново</a><a class="tbtn" href="${u('q/' + n, keep)}">Ответить вручную</a></div>
        <p class="proto"><b>Прототип.</b> Распознавание показано на примере.</p></section>` : '';
    const fillNote = p.fill ? `<p class="note">${I.info}<span>Этого ответа не нашлось в загруженной анкете.</span></p>` : '';
    return {
      title: `Шаг ${n} из 7. ${nm(st.title)}`,
      html: `${topbar({ back: prev, label: `Шаг ${n} из 7`, save: !proposal, preview: true, step: n })}
      <main class="screen" id="main">
        <div class="stack">
          <h1 class="h1">${esc(nm(st.title))}</h1>
          ${st.lead ? `<p class="lead">${esc(nm(st.lead))}</p>` : ''}
          ${fillNote}
          ${proposal ? '' : `<a class="voicebtn" href="${u('q/' + n, Object.assign({ voice: S.voiceOk ? 'rec' : 'intro' }, keep))}">${I.mic}Ответить голосом</a>`}
        </div>
        ${heard}
        <form class="qs" novalidate${proposal ? ' data-pending="1"' : ''}>${qs}</form>
      </main>
      <div class="bar">${proposal ? `<button class="btn btn--primary" type="button" data-action="voice-commit" data-next="${next}">${nextLabel}</button>` : `<a class="btn btn--primary" href="${next}">${nextLabel}</a>`}</div>`
    };
  }

  function VoiceScreen(n, st, mode, p) {
    const keep = keepP(p);
    const manual = u('q/' + n, keep);
    const to = m => u('q/' + n, Object.assign({ voice: m }, keep));
    const prompts = st.questions.filter(q => q.type !== 'photo' && q.id !== 'surname')
      .map(q => `<li>${esc(q.type === 'contact' ? 'Как вас зовут, кем вы приходитесь ребёнку, ваш телефон' : nm(q.label))}</li>`).join('');
    const head = topbar({ back: manual, label: `Шаг ${n} из 7 · голосом`, step: n, icon: I.close, backLabel: 'Закрыть и ответить вручную' });
    const wrap = (inner, bar) => ({ title: 'Ответить голосом', html: `${head}<main class="screen" id="main">${inner}</main><div class="bar">${bar}</div>` });
    if (mode === 'intro') {
      return wrap(`<div class="voice"><span class="gone__icon">${I.mic}</span><h1 class="h1">Ответить голосом</h1>
        <p class="lead">Нажмите на микрофон и расскажите своими словами — до минуты. Мы отметим подходящие варианты, а вы проверите.</p>
        <p class="note">${I.lock}<span>Это пример голосового ответа. Микрофон не включается.</span></p></div>`,
        `<button class="btn btn--primary" type="button" data-action="voice-allow" data-href="${to('rec')}">Попробовать на примере</button><a class="btn btn--secondary" href="${manual}">Ответить вручную</a>`);
    }
    if (mode === 'rec') {
      const out = wrap(`<div class="voice"><h1 class="h1">Говорите, мы слушаем</h1>
        <div class="voice__prompt"><p class="small">Расскажите:</p><ul>${prompts}</ul></div>
        <div class="wave" aria-hidden="true">${'<i></i>'.repeat(16)}</div>
        <p class="timer"><span id="vtime">0:00</span> <span class="small">из 1:00</span></p>
        <button class="mic mic--rec" type="button" data-action="voice-stop" data-href="${to('proc')}" aria-label="Закончить запись">${I.stop}</button>
        <p class="hint">Нажмите, когда закончите</p></div>`,
        `<a class="btn btn--secondary" href="${manual}">Отменить запись</a>`);
      out.after = () => { let t = 0; const el = $('#vtime'); every(() => { t++; if (el) el.textContent = `0:${String(t).padStart(2, '0')}`; if (t >= 60) location.replace(to('proc')); }, 1000); };
      out.focus = '.mic';
      return out;
    }
    if (mode === 'proc') {
      const out = wrap(`<div class="voice" role="status"><div class="spinner" aria-hidden="true"></div><h1 class="h1">Распознаём запись…</h1><p class="lead">Обычно это до 10 секунд.</p></div>`,
        `<a class="btn btn--secondary" href="${manual}">Отменить</a>`);
      out.after = () => { if (!p.hold) later(() => location.replace(to('result')), 2200); };
      return out;
    }
    if (mode === 'err') {
      return wrap(`<div class="voice"><span class="gone__icon">${I.mic}</span><h1 class="h1">Не получилось расслышать</h1><p class="lead">Попробуйте ещё раз ближе к телефону — или отметьте варианты вручную.</p></div>`,
        `<a class="btn btn--primary" href="${to('rec')}">Записать ещё раз</a><a class="btn btn--secondary" href="${manual}">Ответить вручную</a>`);
    }
    return wrap(`<div class="voice"><span class="gone__icon">${I.mic}</span><h1 class="h1">Нет доступа к микрофону</h1><p class="lead">Можно ответить вручную — это так же быстро. Чтобы отвечать голосом, разрешите микрофон в настройках браузера.</p></div>`,
      `<a class="btn btn--primary" href="${manual}">Ответить вручную</a>`);
  }

  /* ----- Перед отправкой ----- */
  function Publish() {
    const miss = missing();
    return {
      title: 'Перед отправкой',
      html: `${topbar({ back: '#/q/7', label: 'Перед отправкой' })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">${miss.length ? 'Почти готово' : 'Анкета готова к отправке'}</h1>
        <p class="lead">Проверьте, как выглядит анкета. Каждый, у кого есть ссылка или QR-код, сможет прочитать ответы. Отозвать ссылку нельзя.</p></div>
        ${miss.length ? `<section class="card card--soft stack" id="left" aria-labelledby="left-h"><h2 class="h3" id="left-h">Осталось ответить: ${nQ(miss.length)}</h2>
          <p class="small">Без этого специалисту будет трудно подготовиться. Остальное можно добавить позже.</p>
          <ul class="rows">${miss.map(q => row(u('q/' + q.step, { back: 'publish' }), esc(q.short), `Шаг ${q.step} из 7`)).join('')}</ul></section>` : ''}
        <ul class="rows">${row(u('preview', { back: 'publish' }), 'Так увидит специалист', 'Можно проверить в любой момент', I.eye)}</ul>
        <form class="stack stack--lg" novalidate>


          <div class="field"><label class="chip chip--checkbox consent"><input type="checkbox" id="consent"${S.consent ? ' checked' : ''} aria-describedby="consent-err"><span>В анкете только вымышленные данные</span></label>
            <details class="more"><summary class="tbtn">Что это значит</summary><p class="small">Ответы записаны в самой ссылке без шифрования. После правок отправьте новую ссылку. По старой останется доступна прежняя версия.</p></details>
            <p class="err" id="consent-err" hidden></p></div>
        </form>
      </main>
      <div class="bar"><p class="bar__note" id="pub-status" role="status"></p><button class="btn btn--primary" type="button" data-action="publish">Получить ссылку</button></div>`
    };
  }
  function setErr(input, el, msg) {
    el.hidden = !msg; el.innerHTML = msg ? `${I.info}<span>${esc(msg)}</span>` : '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function doPublish(btn) {
    const consent = $('#consent').checked;
    S.consent = consent; persist();


    setErr($('#consent'), $('#consent-err'), consent ? '' : 'Подтвердите, что данные вымышленные');
    const status = $('#pub-status'); const miss = missing();
    if (miss.length) { status.textContent = `Сначала ответьте на ${nQ(miss.length)} выше`; const l = $('#left'); l.tabIndex = -1; l.focus(); l.scrollIntoView({ block: 'start' }); return; }

    if (!consent) { status.textContent = ''; $('#consent').focus(); return; }
    btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Создаём ссылку…'; status.textContent = 'Создаём ссылку…';
    later(() => {
      S.published = { at: new Date().toISOString(), lv: (S.published && S.published.lv) || 1 };
      S.gone = null; touch('published'); persist();
      location.hash = u('home', { done: 1 });
    }, 700);
  }

  /* ----- Готово и «Моя анкета» ----- */
  function openStats(mock) {
    if (mock) { const d = new Date(); d.setDate(d.getDate() - 1); d.setHours(18, 40, 0, 0); return { last: d.toISOString(), n: 2 }; }
    const week = Date.now() - 7 * 864e5; const list = (S.opens || []).filter(t => t > week);
    return list.length ? { last: new Date(Math.max(...list)).toISOString(), n: list.length } : null;
  }
  function Home(r) {
    if (!S.published) return Start(r);
    const done = r.params.done; const name = kidName() || 'Ребёнок';
    const os = openStats(r.params.s === 'opened');
    const filled = filledSections();
    return {
      title: done ? 'Анкета готова' : 'Моя анкета',
      html: `<main class="screen" id="main">
        <div class="start-head">${brand()}<a class="tbtn tbtn--icon" href="${u('preview', { back: 'home' })}">${I.eye}<span>Просмотр</span></a></div>
        ${noticeHTML()}
        ${done ? `<div class="art art--sm done-art" aria-hidden="true"><span class="emboss">рядом</span><span class="tick">${I.check}</span></div>
          <div class="stack"><h1 class="h1">Анкета готова</h1><p class="lead">Её уже можно отправить специалисту, а подробности добавите, когда будет минутка.</p></div>`
          : `<div class="stack"><p class="overline">Ваша анкета</p><h1 class="h1">${esc(name)}</h1><p class="small">Обновлено ${fmtDay(S.updated._any)}</p></div>`}
        <section class="card stack" aria-labelledby="share-h">
          <h2 class="h3" id="share-h">Ссылка для специалиста</h2>
          <div class="linkbox">${I.link}<span data-linktext>Готовим ссылку…</span></div>
          <button class="btn btn--primary" type="button" data-action="copy">${I.link}<span>Скопировать ссылку</span></button>
          <div class="btn-grid">
            <button class="btn btn--secondary" type="button" data-action="share">${I.share}<span>Отправить</span></button>
            <a class="btn btn--secondary" href="#/qr">${I.qr}<span>Показать QR</span></a>
            <a class="btn btn--secondary" href="${u('preview', { back: 'home', print: 1 })}">${I.download}<span>Скачать PDF</span></a>
          </div>
          <p class="small" id="copy-status" role="status"></p>
          <p class="note">${I.eye}<span>${os ? `Анкету открывали: ${fmtWhen(os.last)} · ${os.n} ${plural(os.n, ['раз', 'раза', 'раз'])} за 7 дней` : 'Анкету пока не открывали'}</span></p>
        </section>
        <section class="stack" aria-labelledby="add-h"><h2 class="h3" id="add-h">Дополнить</h2>
          <ul class="rows">${row('#/more', 'Разделы по желанию', `Заполнено ${filled} из 9 — можно дополнить позже`, I.plus)}</ul></section>
        <section class="stack" aria-labelledby="core-h"><h2 class="h3" id="core-h">Основные ответы</h2>
          <ul class="rows">${RY.CORE.map((st, i) => row(u('q/' + (i + 1), { back: 'home' }), esc(st.nav || nm(st.title)), S.updated[st.id] ? `Обновлено ${fmtDay(S.updated[st.id])}` : '')).join('')}</ul></section>
        <section class="stack" aria-labelledby="acc-h"><h2 class="h3" id="acc-h">Доступ</h2>
          <ul class="rows">${row('#/access', 'Кто что видит', 'Скрыть разделы, перевыпустить ссылку, удалить анкету', I.shield)}</ul></section>
        <p class="small">После изменений отправьте новую ссылку. Старая сохранит прежние ответы.</p>
      </main>`,
      after() { shareLink().then(l => { const el = $('[data-linktext]'); if (el) el.textContent = l.replace(/^https?:\/\//, ''); }); }
    };
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((res, rej) => { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } t.remove(); });
  }
  async function doCopy(btn) {
    const link = LINK || await shareLink();
    const st = $('#copy-status');
    copyText(link).then(() => {
      const span = btn.querySelector('span'); span.textContent = 'Ссылка скопирована';
      if (st) st.textContent = 'Вставьте её в сообщение специалисту.';
      later(() => { span.textContent = 'Скопировать ссылку'; }, 2500);
    }).catch(() => { if (st) st.textContent = 'Не получилось скопировать. Нажмите на ссылку выше и скопируйте её вручную.'; });
  }
  async function doShare() {
    const link = LINK || await shareLink();
    if (navigator.share) { try { await navigator.share({ title: 'Анкета ребёнка для специалиста', url: link }); } catch (e) { /* отменили */ } return; }
    copyText(link).then(() => { const st = $('#copy-status'); if (st) st.textContent = 'Ссылка скопирована: отправьте её специалисту в мессенджере или по почте.'; });
  }

  function QRScreen(r) {
    if (!S.published) return Start(r);
    return {
      title: 'QR-код анкеты',
      html: `<div class="qrfull">${topbar({ back: '#/home', label: 'QR-код анкеты', icon: I.close, backLabel: 'Закрыть' })}
      <main class="screen" id="main">
        <div class="qr-wrap"><canvas id="qr" role="img" aria-label="QR-код со ссылкой на анкету"></canvas></div>
        <div class="stack"><h1 class="h2">${esc(kidName())} · анкета для специалиста</h1><p class="lead">Покажите экран специалисту — он наведёт камеру телефона.</p></div>
        <a class="btn btn--secondary btn--auto" id="qr-dl" href="#" download="ryadom-qr.png">${I.download}Скачать QR</a>
        <p class="small" id="qr-status" role="status"></p>
      </main></div>`,
      after() {
        shareLink().then(l => {
          const c = $('#qr'); if (!c) return;
          if (drawQR(c, l, 720)) { $('#qr-dl').href = c.toDataURL('image/png'); }
          else { $('#qr-status').textContent = 'QR-код не получился. Отправьте ссылку или скачайте PDF.'; }
        });
      }
    };
  }

  /* ----- Разделы по желанию ----- */
  function More() {
    const filled = filledSections();
    const back = S.published ? '#/home' : '#/publish';
    return {
      title: 'Дополнить анкету',
      html: `${topbar({ back, label: 'Разделы по желанию', preview: true })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">Дополнить анкету</h1>
        <p class="lead">${filled ? `Заполнено ${filled} из 9 — можно дополнить позже.` : 'Здесь можно рассказать подробнее, когда будет минутка.'} Специалист увидит только то, что вы заполните.</p></div>
        <ul class="rows">${RY.SECTIONS.map(s => { const c = secCount(s); return row('#/more/' + s.id, esc(s.title), c ? `Отмечено ${c} из ${s.items.length} · обновлено ${fmtDay(S.updated[s.id])}` : 'Можно добавить'); }).join('')}</ul>
      </main>
      <div class="bar"><a class="btn btn--primary" href="${back}">Готово</a></div>`
    };
  }
  function Section(r, id) {
    const s = SEC[id]; if (!s) return More(r);
    S.last = 'more/' + id; persist();
    const data = S.sec[id] || {};
    const allScale = s.items.every(it => it.type === 'scale');
    return {
      title: s.title,
      html: `${topbar({ back: '#/more', label: s.title, save: true, preview: true })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">${esc(s.title)}</h1>${s.lead ? `<p class="lead">${esc(nm(s.lead))}</p>` : ''}
        <p class="small" id="sec-count">${secMeta(s)}</p></div>
        <form class="qs${allScale ? ' scale-list' : ''}" novalidate>${s.items.map(it => renderQ(it, data[it.id], 's-', { scope: 'sec:' + id, item: true })).join('')}</form>
      </main>
      <div class="bar"><a class="btn btn--primary" href="#/more">Готово</a></div>`
    };
  }
  const secMeta = s => `Отмечено ${secCount(s)} из ${s.items.length}${S.updated[s.id] ? ` · обновлено ${fmtDay(S.updated[s.id])}` : ' · всё можно пропустить'}`;

  /* ----- Доступ ----- */
  function Access(r) {
    if (!S.published) return Start(r);
    const cf = r.params.confirm;
    const secs = RY.SECTIONS.filter(s => secCount(s) > 0);
    const sw = (id, title, meta) => `<li><label class="switch"><span class="switch__text"><span class="row__title">${esc(title)}</span><span class="row__meta">${esc(meta)}</span></span><input type="checkbox" role="switch" data-show="${id}"${S.hidden[id] ? '' : ' checked'}><span class="switch__track" aria-hidden="true"></span></label></li>`;
    const dg = diagText(S.core.diagnosis);
    return {
      title: 'Доступ',
      keepScroll: !!cf, focus: cf ? '#confirm-first' : null,
      html: `${topbar({ back: '#/home', label: 'Доступ', save: true })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">Кто что видит</h1><p class="lead">Анкету видят только те, кому вы отправили ссылку или показали QR-код. Здесь можно скрыть часть ответов.</p></div>
        <section class="stack" aria-labelledby="show-h"><h2 class="h3" id="show-h">Показывать по ссылке</h2>
          <ul class="rows switch-list">${dg ? sw('diagnosis', 'Заключение', dg) : ''}${secs.map(s => sw(s.id, s.title, `Отмечено ${secCount(s)} из ${s.items.length}`)).join('')}</ul>
          <p class="small">Основные ответы видны всегда: без них специалисту не подготовиться.</p></section>
        <section class="card stack" aria-labelledby="re-h"><h2 class="h3" id="re-h">Перевыпустить ссылку</h2>
          <p class="small">Ссылки и QR-коды сохраняют копию ответов на момент отправки.</p>
          ${cf === 'reissue' ? `<p class="note note--warm">${I.info}<span>Старая ссылка останется доступной. Новую нужно будет отправить заново.</span></p>
            <div class="btn-row"><button class="btn btn--secondary" type="button" id="confirm-first" data-action="reissue">Выпустить новую ссылку</button><a class="btn btn--secondary" href="#/access">Оставить как есть</a></div>`
            : `<a class="btn btn--secondary" href="#/access?confirm=reissue">${I.refresh}Перевыпустить ссылку</a>`}
        </section>
        <section class="card stack" aria-labelledby="del-h"><h2 class="h3" id="del-h">Удалить анкету</h2>
          <p class="small">Ответы удалятся из этого браузера. Копии по ссылкам и QR-кодам останутся доступны.</p>
          ${cf === 'delete' ? `<p class="note note--warm">${I.info}<span>Удалить анкету? Вернуть ответы будет нельзя.</span></p>
            <div class="btn-row"><button class="btn btn--danger" type="button" id="confirm-first" data-action="delete">${I.trash}Удалить анкету</button><a class="btn btn--secondary" href="#/access">Оставить анкету</a></div>`
            : `<a class="btn btn--danger" href="#/access?confirm=delete">${I.trash}Удалить анкету</a>`}
        </section>
      </main>`
    };
  }

  /* ----- Вход по почте ----- */
  let SIGNIN_EMAIL = '';
  function Signin(r) {
    const sent = r.params.s === 'sent';
    if (sent) {
      return {
        title: 'Письмо отправили',
        html: `${topbar({ back: '#/signin', label: 'Вход' })}
        <main class="screen" id="main"><div class="stack"><h1 class="h1">Письмо отправили</h1>
          <p class="lead">Откройте письмо${SIGNIN_EMAIL ? ` на ${esc(SIGNIN_EMAIL)}` : ''} и нажмите «Редактировать анкету». Ссылка работает 15 минут.</p></div>
          <p class="note">${I.info}<span>Не пришло? Проверьте папку «Спам» — или отправьте письмо ещё раз.</span></p>
          <p class="small" id="resend-status" role="status"></p>
          <p class="proto"><b>Прототип.</b> Письма не отправляются. <a class="link" href="#/home" data-need="published">Открыть анкету, как из письма</a></p>
        </main>
        <div class="bar"><button class="btn btn--secondary" type="button" data-action="resend">Отправить ещё раз</button></div>`
      };
    }
    return {
      title: 'Войти в анкету',
      html: `${topbar({ back: '#/start', label: 'Вход' })}
      <main class="screen" id="main"><div class="stack"><h1 class="h1">Войти в анкету</h1>
        <p class="lead">Это демонстрация входа. Укажите адрес anna@example.com. Письма не отправляются.</p></div>
        <form class="stack" novalidate data-form="signin"><div class="field"><label class="sublabel" for="si-email">Почта</label>
        <input class="input" id="si-email" type="email" inputmode="email" autocomplete="email" value="${esc(SIGNIN_EMAIL || S.email)}" aria-describedby="si-err"><p class="err" id="si-err" hidden></p></div></form>
        <p class="note">${I.lock}<span>Пароль не нужен: вход только по ссылке из письма.</span></p>
      </main>
      <div class="bar"><button class="btn btn--primary" type="button" data-action="signin">Прислать ссылку</button></div>`
    };
  }

  /* ----- Страница специалиста ----- */
  function Preview(r) {
    const back = r.params.back ? '#/' + r.params.back : (S.published ? '#/home' : '#/q/1');
    const hiddenList = [S.hidden.diagnosis && S.core.diagnosis ? 'заключение' : null].concat(RY.SECTIONS.filter(s => S.hidden[s.id] && secCount(s) > 0).map(s => lc1(s.title))).filter(Boolean);
    const out = specPage({ core: S.core, sec: S.sec, hidden: S.hidden, updated: S.updated }, { preview: true, back, photo: S.photo, hiddenList });
    out.title = 'Так увидит специалист';
    const draw = out.after;
    out.after = () => {
      const c = $('#print-qr');
      const done = () => { if (r.params.print) later(() => window.print(), 350); };
      if (S.published && c) shareLink().then(l => { drawQR(c, l, 300); done(); }); else { if (c) c.closest('.print-qr').remove(); done(); }
      if (draw) draw();
    };
    return out;
  }
  function specLoading() {
    return {
      wide: true, title: 'Анкета',
      html: `<div class="spec-top">${brand()}</div><main class="spec" id="main" aria-busy="true"><p class="sr-only" role="status">Открываем анкету…</p>
        <div class="spec-head"><div class="avatar sk"></div><div class="stack" style="flex:1;gap:10px"><div class="sk" style="height:14px;width:45%"></div><div class="sk" style="height:30px;width:70%"></div></div></div>
        <div class="sk" style="height:34px;width:85%"></div><div class="sk" style="height:96px"></div><div class="sk" style="height:240px"></div><div class="sk" style="height:180px"></div></main>`
    };
  }
  function specGone(kind) {
    const T = {
      deleted: ['Анкета удалена', 'Семья удалила эту анкету. Если она нужна, попросите прислать новую ссылку.'],
      revoked: ['Анкета больше недоступна по этой ссылке', 'Возможно, семья выпустила новую ссылку. Попросите прислать её ещё раз.'],
      broken: ['Не получилось открыть анкету', 'Похоже, ссылка скопировалась не целиком. Попросите прислать её ещё раз.']
    }[kind];
    return {
      wide: true, title: T[0],
      html: `<div class="spec-top">${brand()}</div><main class="spec" id="main"><div class="gone"><span class="gone__icon">${I.file}</span><h1 class="h1">${T[0]}</h1><p class="lead">${T[1]}</p></div>
        <p class="spec-foot"><a class="link" href="#/start">Сделать такую анкету для своего ребёнка</a></p></main>`
    };
  }
  function Spec(r, key) {
    const s = r.params.s;
    if (s === 'loading') return specLoading();
    if (s === 'deleted' || s === 'revoked' || s === 'broken') return specGone(s);
    if (key === 'demo') return specPage(RY.DEMO, { demo: true });
    if (key === 'demo-core') return specPage({ core: RY.DEMO.core, sec: {} }, { demo: true });
    const out = specLoading();
    out.after = () => {
      unpack(key).then(json => {
        const d = JSON.parse(json);
        const same = d.c && S.core.name && d.c.name === S.core.name;
        if (S.gone && d.c && d.c.name === S.gone.name && !S.published) return swap(specGone('deleted'));
        if (same && S.published && d.lv < S.published.lv) return swap(specGone('revoked'));
        if (same && S.published) { S.opens = (S.opens || []).concat(Date.now()).slice(-50); persist(); }
        swap(specPage({ core: d.c, sec: d.s || {}, updated: d.u || {} }, {}));
      }).catch(() => swap(specGone('broken')));
    };
    return out;
  }
  function swap(out) {
    app.className = 'app' + (out.wide ? ' app--wide' : '');
    app.innerHTML = out.html; document.title = out.title + ' · Рядом';
    if (out.after) out.after();
  }

  function secRows(s, data) {
    const out = []; const done = new Set(); const by = {};
    const rowKV = (k, v) => out.push(`<dt>${esc(k)}</dt><dd>${v}</dd>`);
    s.items.forEach(it => { if (it.type === 'scale') (by[it.scale] = by[it.scale] || []).push(it); });
    s.items.forEach(it => {
      if (done.has(it.id)) return;
      const v = data[it.id];
      if (it.type === 'scale' && by[it.scale].length >= 3) {
        by[it.scale].forEach(g => done.add(g.id));
        RY.SCALES[it.scale].forEach(([val, lab]) => { const names = by[it.scale].filter(g => sv(data[g.id]) === val).map(g => g.label); if (names.length) rowKV(lab, esc(fmtList(names))); });
        return;
      }
      if (!answered(it, v)) return;
      if (it.type === 'situation') {
        const r = (v.r || []).map(id => plabel(RY.REACT, id)), h = (v.h || []).map(id => plabel(RY.HELP, id));
        rowKV(it.label, `${r.length ? esc(fmtList(r)) : ''}${r.length && h.length ? '<br>' : ''}${h.length ? `<span class="muted">Помогает:</span> ${esc(lc1(fmtList(h)))}` : ''}`);
        return;
      }
      const a = fmtAnswer(it, v);
      rowKV(it.label, esc(it.type === 'multi' ? fmtList(a) : a.map(cap).join(', ')));
    });
    return out.join('');
  }

  function specPage(d, o) {
    const c = d.core || {}, sec = d.sec || {}, hid = d.hidden || {}, upd = d.updated || {};
    const first = kidName(c);
    const full = [first, cap((c.surname || '').trim())].filter(Boolean).join(' ') || 'Имя не указано';
    const age = ageText(c.birth);
    const dg = hid.diagnosis ? '' : diagText(c.diagnosis);
    const ct = c.contact || {};
    const any = upd._any || (o.demo ? new Date().toISOString() : '');
    const L = (q) => fmtAnswer(CORE_Q[q], c[q]);
    const brief = [];
    const add = (k, v) => { if (v) brief.push(`<dt>${k}</dt><dd>${v}</dd>`); };
    const goals = L('goals');
    add('Запрос семьи', goals.length > 1 ? `<ul>${goals.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : esc(goals[0] || ''));
    const und = answered(CORE_Q.understands, c.understands) ? olabel(CORE_Q.understands, sv(c.understands)) : '';
    add('Как общается', L('wants').length ? esc(fmtList(L('wants'))) + (und && sv(c.understands) !== 'dk' ? `<br><span class="muted">Простые просьбы:</span> ${esc(lc1(und))}` : '') : '');
    add('Что мотивирует', esc(fmtList(L('likes'))));
    add('Что помогает успокоиться', esc(fmtList(L('calm'))));
    add('Что тяжело', esc(fmtList(L('hard'))));
    const health = [];
    const al = c.allergy, md = c.meds;
    if (sv(al) === 'yes') health.push(`<span class="important">Важно</span>Аллергия: ${esc(lc1((al.d || '').trim()) || 'есть, уточнить')}`);
    else if (sv(al) === 'no') health.push('Аллергии нет');
    else if (sv(al) === 'dk') health.push('Об аллергии семья не знает');
    if (sv(md) === 'yes') health.push(`<span class="important">Важно</span>Лекарства и состояния: ${esc(lc1((md.d || '').trim()) || 'есть, уточнить')}`);
    else if (sv(md) === 'no') health.push('Лекарства не принимает, приступов нет');
    add('Здоровье', health.join('<br>'));

    const order = RY.SPEC_ORDER.map(id => SEC[id]).filter(s => !hid[s.id]);
    const filled = order.filter(s => secCount(s, sec[s.id] || {}) > 0);
    const empty = order.filter(s => !filled.includes(s));
    const ask = empty.map(s => [s.specTitle || s.title, s.ask]);
    if (!answered(CORE_Q.calm, c.calm)) ask.unshift(['Что помогает успокоиться', 'Что делать, если ребёнок волнуется']);
    if (!answered(CORE_Q.understands, c.understands) || sv(c.understands) === 'dk') ask.unshift(['Понимание просьб', 'Понимает ли простые просьбы: «дай», «иди сюда»']);

    const top = o.preview
      ? `<div class="spec-top spec-top--preview noprint"><span class="topbar__label">Так увидит специалист</span><a class="btn btn--secondary btn--sm btn--auto" href="${o.back}">Вернуться</a></div>`
      : `<div class="spec-top">${brand()}<button class="btn btn--secondary btn--sm btn--auto noprint" type="button" data-action="print">${I.printer}Распечатать</button></div>`;
    return {
      wide: true, title: full,
      html: `${top}<main class="spec" id="main">
        ${o.preview && o.hiddenList && o.hiddenList.length ? `<p class="note noprint" style="margin-top:16px">${I.eye}<span>Скрыто от специалиста: ${esc(o.hiddenList.join(', '))}</span></p>` : ''}
        ${o.preview && missing(c).length ? `<p class="note noprint" style="margin-top:16px">${I.info}<span>Пока не хватает ответов: ${esc(missing(c).map(q => lc1(q.short)).join(', '))}. Специалист увидит анкету, когда вы получите ссылку.</span></p>` : ''}
        <header class="stack">
          <div class="spec-head"><div class="avatar">${o.photo ? `<img src="${o.photo}" alt="">` : esc(first.charAt(0) || '?')}</div>
            <div class="stack" style="gap:2px"><p class="overline">Анкета для специалиста</p><h1 class="spec-name">${esc(full)}</h1></div></div>
          <ul class="facts">${age ? `<li>Возраст: <b>${age}</b></li>` : ''}${dg ? `<li>Заключение: <b>${esc(dg)}</b></li>` : ''}${any ? `<li>Обновлено ${fmtDay(any, true)}</li>` : ''}</ul>
          ${ct.name || ct.phone ? `<div class="card contact"><div><p class="small">Контакт семьи</p><p class="h3">${esc(cap((ct.name || '').trim()))}${ct.role ? ', ' + esc(roleLabel(ct.role)) : ''}</p>${ct.phone ? `<p>${esc(fmtPhone(ct.phone))}</p>` : ''}</div>${ct.phone && phoneOk(ct.phone) ? `<a class="btn btn--secondary btn--sm noprint" href="tel:+${phoneDigits(ct.phone)}">${I.phone}Позвонить</a>` : ''}</div>` : ''}
          <div class="print-only print-qr"><canvas id="print-qr" width="10" height="10"></canvas><div><b>Живая версия анкеты</b><br>Наведите камеру телефона на код: там всегда последние ответы.</div></div>
        </header>
        ${brief.length ? `<section class="spec-sec" aria-labelledby="brief-h"><h2 class="h2" id="brief-h">Кратко</h2><dl class="kv">${brief.join('')}</dl></section>` : ''}
        ${filled.map(s => `<section class="spec-sec" aria-labelledby="sh-${s.id}"><h2 class="h2" id="sh-${s.id}">${esc(s.specTitle || s.title)}</h2>${upd[s.id] ? `<p class="small">Обновлено ${fmtDay(upd[s.id], true)}</p>` : ''}<dl class="kv">${secRows(s, sec[s.id] || {})}</dl></section>`).join('')}
        ${ask.length ? `<section class="ask" aria-labelledby="ask-h"><h2 class="h2" id="ask-h">Уточнить на приёме</h2><p>Об этом в анкете пока нет ответов — можно обсудить на встрече.</p><ul>${ask.map(([t, a]) => `<li><b>${esc(t)}:</b> ${esc(lc1(a))}</li>`).join('')}</ul></section>` : ''}
        <p class="spec-foot noprint"><a class="link" href="#/start">Сделать такую анкету для своего ребёнка</a></p>
      </main>`,
      after() { if (!o.preview) { const cv = $('#print-qr'); if (cv && !drawQR(cv, location.href, 300)) cv.closest('.print-qr').remove(); } }
    };
  }

  /* ----- Карта прототипа ----- */
  const MAP = [
    ['Начало', [['start', 'Старт'], ['signin', 'Вход по почте'], ['signin?s=sent', 'Вход: письмо отправлено']]],
    ['Загрузка готовой анкеты', [['upload', 'Выбор файла'], ['upload?s=loading&hold=1', 'Читаем анкету…'], ['upload?s=error', 'Не получилось прочитать'], ['review', 'Проверка найденных ответов']]],
    ['Ядро анкеты', [['q/1', 'Шаг 1. Ребёнок'], ['q/2', 'Шаг 2. Кто заполняет'], ['q/3', 'Шаг 3. Заключение и запрос'], ['q/4', 'Шаг 4. Общение'], ['q/5', 'Шаг 5. Здоровье'], ['q/6', 'Шаг 6. Что любит'], ['q/7', 'Шаг 7. Что тяжело']]],
    ['Голос', [['q/4?voice=intro', 'Зачем микрофон'], ['q/4?voice=rec', 'Запись'], ['q/4?voice=proc&hold=1', 'Распознаём…'], ['q/4?voice=result', 'Проверка услышанного'], ['q/4?voice=err', 'Не расслышали'], ['q/4?voice=denied', 'Нет доступа к микрофону']]],
    ['Отправка', [['publish', 'Перед отправкой: «Осталось…»'], ['home?done=1', 'Анкета готова', 'published'], ['qr', 'QR на весь экран', 'published'], ['home?s=opened', 'Моя анкета: её открывали', 'published'], ['access', 'Кто что видит', 'published'], ['access?confirm=delete', 'Удаление: подтверждение', 'published']]],
    ['Разделы по желанию', [['more', 'Список разделов'], ['more/selfcare', 'Самообслуживание'], ['more/senses', 'Ощущения и движение'], ['more/behavior', 'Если случилось…'], ['more/study', 'Учёба и внимание']]],
    ['Специалист', [['p/demo', 'Анкета Миши'], ['p/demo-core', 'Только ядро: «Уточнить на приёме»'], ['p/demo?s=loading', 'Загружается'], ['p/demo?s=deleted', 'Анкета удалена'], ['p/demo?s=revoked', 'Ссылка перевыпущена'], ['preview?back=start', 'Так увидит специалист', 'core']]]
  ];
  function mapHTML(big) {
    return `<div class="protomap__inner">
      <div class="protomap__head"><span class="brand">${MARK}<span class="brand__word">рядом</span></span><p class="small">Прототип MVP «Паспорт ребёнка». Все экраны и состояния — нажмите, чтобы открыть.</p></div>
      ${MAP.map(([t, links]) => `<section><h2>${t}</h2><ul>${links.map(([h, l, need]) => `<li><a class="pm" href="#/${h}"${need ? ` data-need="${need}"` : ''}>${l}</a></li>`).join('')}</ul></section>`).join('')}
      <section class="stack"><h2>Данные прототипа</h2>
        <button class="btn btn--secondary" type="button" data-action="demo-core">Заполнить ядро примером</button>
        <button class="btn btn--secondary" type="button" data-action="demo-full">Пример: анкета готова</button>
        <button class="btn btn--secondary" type="button" data-action="reset">Очистить всё</button>
        <p class="small">Ответы хранятся только в этом браузере.${big ? '' : ' Пример ребёнка вымышленный.'}</p></section>
    </div>`;
  }
  function MapScreen() {
    return { title: 'Карта прототипа', html: `${topbar({ back: '#/start', label: 'Карта прототипа' })}<main class="screen mapscreen protomap-inline" id="main"><h1 class="h1">Экраны прототипа</h1>${mapHTML(true)}</main>` };
  }
  function markMap() {
    const cur = location.hash || '#/start';
    $$('a.pm').forEach(a => { if (a.getAttribute('href') === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function fillDemo(level) {
    S = blank(); S.core = clone(RY.DEMO.core); RY.CORE.forEach(st => touch(st.id)); S.last = 'q/7';
    if (level >= 2) {
      ['selfcare', 'senses', 'behavior'].forEach(id => { S.sec[id] = clone(RY.DEMO.sec[id]); touch(id); });
      S.email = 'anna@example.com'; S.consent = true; S.published = { at: new Date().toISOString(), lv: 1 };
    }
    persist();
  }
  function ensureNeed(n) {
    if (n === 'published' && !S.published) fillDemo(2);
    if (n === 'core' && missing().length) fillDemo(1);
  }

  /* ================= События ================= */
  document.addEventListener('click', e => {
    const skip = e.target.closest('.skip-link');
    if (skip) { e.preventDefault(); const m = $('#main'); if (m) { m.tabIndex = -1; m.focus(); } return; }
    const need = e.target.closest('[data-need]');
    if (need) { ensureNeed(need.dataset.need); if (need.getAttribute('href') === location.hash) { e.preventDefault(); render(); } }
    const a = e.target.closest('[data-action]'); if (!a) return;
    const act = a.dataset.action; const i = +a.dataset.i;
    switch (act) {
      case 'dismiss': a.closest('.notice').remove(); break;
      case 'photo-remove': S.photo = null; touch('child'); persist(); render({ keep: true, focus: '#f-photo-file' }); break;
      case 'up-remove': UP.files.splice(i, 1); UP.errs = []; render({ keep: true, focus: '#up' }); break;
      case 'up-clear': UP.files = []; UP.errs = []; break;
      case 'up-start':
        if (!UP.files.length) { UP.errs = ['Сначала выберите файл анкеты: Word или PDF.']; render({ keep: true, focus: '#up-status' }); break; }
        location.hash = '#/upload?s=loading'; break;
      case 'rv-ok': S.review.items[i].st = 'ok'; rvReplace(i, rvNextNew(i)); break;
      case 'rv-remove': S.review.items[i].st = 'removed'; rvReplace(i, `#rv-${i} [data-action="rv-undo"]`); break;
      case 'rv-undo': S.review.items[i].st = 'new'; rvReplace(i, `#rv-${i} [data-action="rv-ok"]`); break;
      case 'rv-edit': S.review.items[i].prev = S.review.items[i].st; S.review.items[i].st = 'edit'; rvReplace(i, `#rv-${i} input, #rv-${i} select`); break;
      case 'rv-cancel': S.review.items[i].st = S.review.items[i].prev === 'ok' ? 'ok' : 'new'; rvReplace(i, `#rv-${i} button`); break;
      case 'rv-save': {
        const f = RY.FOUND[i]; const card = $('#rv-' + i);
        if (f.q) S.review.items[i].value = readQ(CORE_Q[f.q], $(`[data-q="${f.q}"]`, card));
        else { const v = {}; Object.keys(f.value).forEach(k => { v[k] = readQ(SEC[f.sec].items.find(x => x.id === k), $(`[data-q="${k}"]`, card)); }); S.review.items[i].value = v; }
        S.review.items[i].st = 'ok'; rvReplace(i, rvNextNew(i)); break;
      }
      case 'rv-all': rvGroups()[+a.dataset.g].idx.forEach(j => { if (S.review.items[j].st === 'new') { S.review.items[j].st = 'ok'; rvReplace(j); } }); { const n = $('#rv-next'); if (n) n.focus({ preventScroll: true }); } break;
      case 'rv-next': rvApply(); break;
      case 'voice-allow': S.voiceOk = true; persist(); location.replace(a.dataset.href); break;
      case 'voice-stop': location.replace(a.dataset.href); break;
      case 'voice-commit': {
        const form = $('form[data-pending]');
        $$('[data-scope="core"]', form).forEach(root => { const q = CORE_Q[root.dataset.q]; if (!q) return; S.core[q.id] = readQ(q, root); touch(q.stepId); });
        persist(); location.hash = a.dataset.next; break;
      }
      case 'min-step': { const inp = $('#' + a.dataset.for); const v = Math.max(0, Math.min(120, (+inp.value || 0) + +a.dataset.d)); inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); break; }
      case 'publish': doPublish(a); break;
      case 'copy': doCopy(a); break;
      case 'share': doShare(); break;
      case 'print': window.print(); break;
      case 'reissue': S.published.lv = (S.published.lv || 1) + 1; S.opens = []; S.notice = 'Новая ссылка готова. Отправьте её специалистам заново: старая останется доступной.'; persist(); location.hash = '#/home'; break;
      case 'delete': { const g = { name: S.core.name, at: new Date().toISOString() }; S = blank(); S.gone = g; S.notice = 'Анкета удалена из браузера. Старые ссылки и QR-коды работают.'; persist(); location.hash = '#/start'; break; }
      case 'signin': {
        const inp = $('#si-email'); const v = inp.value.trim(); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        setErr(inp, $('#si-err'), !v ? 'Введите почту, которую указывали в анкете' : ok ? '' : 'Проверьте адрес: в нём должны быть знак @ и точка');
        if (!ok) { inp.focus(); break; }
        SIGNIN_EMAIL = v; location.hash = '#/signin?s=sent'; break;
      }
      case 'resend': { const st = $('#resend-status'); a.disabled = true; st.textContent = 'Отправили ещё раз. Следующее письмо — через минуту.'; later(() => { a.disabled = false; }, 60000); break; }
      case 'demo-core': fillDemo(1); location.hash = '#/q/1'; render(); break;
      case 'demo-full': fillDemo(2); location.hash = '#/home'; render(); break;
      case 'reset': S = blank(); persist(); UP.files = []; location.hash = '#/start'; render(); break;
    }
  });

  /* Нажатие на уже выбранный вариант снимает выбор */
  document.addEventListener('pointerdown', e => {
    const l = e.target.closest('label'); if (!l) return;
    const inp = l.querySelector('input[type="radio"]'); if (inp) inp.dataset.was = inp.checked ? '1' : '';
  });
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.matches && t.matches('input[type="radio"]') && t.dataset.was === '1') { t.dataset.was = ''; t.checked = false; t.dispatchEvent(new Event('change', { bubbles: true })); }
  }, true);

  function onEdit(e) {
    const t = e.target;
    if (t.matches('[data-photo]')) { if (e.type === 'change') onPhoto(t); return; }
    if (t.matches('[data-upload]')) { if (e.type === 'change') onFiles(t); return; }
    if (t.matches('[data-hidediag]')) { S.hidden.diagnosis = t.checked; persist(); saved(); return; }
    if (t.matches('[data-show]')) { S.hidden[t.dataset.show] = !t.checked; persist(); saved(); return; }
    if (t.matches('textarea[maxlength]')) { const c = t.closest('.field'); const s = c && c.querySelector('.counter span'); if (s) s.textContent = t.value.length; }
    if (t.matches('[data-part="phone"]')) { const err = $('#' + t.id + '-err'); if (err && !err.hidden && phoneOk(t.value)) { err.hidden = true; t.setAttribute('aria-invalid', 'false'); } }
    const root = t.closest('[data-q]'); if (!root || !root.dataset.scope) return;
    const q = findQ(root); if (!q) return;
    const val = readQ(q, root);
    updateQ(q, root, val);
    const sc = root.dataset.scope;
    if (root.closest('[data-pending]') || sc.startsWith('rv:')) return;
    if (sc === 'core') { S.core[q.id] = val; touch(q.stepId); }
    else if (sc.startsWith('sec:')) { const sid = sc.slice(4); (S.sec[sid] = S.sec[sid] || {})[q.id] = val; touch(sid); const m = $('#sec-count'); if (m) m.textContent = secMeta(SEC[sid]); }
    persist(); saved();
  }
  app.addEventListener('input', onEdit);
  app.addEventListener('change', onEdit);
  app.addEventListener('focusout', e => {
    const t = e.target;
    if (!(t.matches && t.matches('[data-part="phone"]'))) return;
    const ok = !t.value.trim() || phoneOk(t.value);
    if (ok && t.value.trim()) t.value = fmtPhone(t.value);
    const err = $('#' + t.id + '-err'); if (err) err.hidden = ok;
    t.setAttribute('aria-invalid', ok ? 'false' : 'true');
  });

  function onPhoto(inp) {
    const f = inp.files && inp.files[0]; if (!f) return;
    const err = $('#f-photo-err');
    if (!/^image\//.test(f.type)) { if (err) { err.hidden = false; err.innerHTML = `${I.info}<span>Нужна картинка: фото или скриншот.</span>`; } return; }
    const url = URL.createObjectURL(f); const img = new Image();
    img.onload = () => {
      /* Перерисовка через canvas убирает метаданные, в том числе геолокацию (NFR-07) */
      const k = Math.min(1, 320 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.photo = c.toDataURL('image/jpeg', 0.82); URL.revokeObjectURL(url); touch('child'); persist();
      render({ keep: true, focus: '#f-photo-file' }); saved();
    };
    img.onerror = () => { if (err) { err.hidden = false; err.innerHTML = `${I.info}<span>Не получилось открыть фото. Попробуйте другое.</span>`; } };
    img.src = url;
  }

  /* ---------- Запуск ---------- */
  $('#protomap').innerHTML = mapHTML(false);
  if (!location.hash) history.replaceState(null, '', '#/start');
  render();
})();