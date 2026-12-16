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
    return { core: {}, sec: {}, photo: null, updated: {}, hidden: {}, consent: false, published: null, last: null, review: null, notice: null };
  }
  let storageError = '', current = '', library = {}, initial;
  function load() {
    try {
      initial = localStorage.getItem(KEY);
      const data = JSON.parse(initial || '{}');
      if (data.forms) {
        library = data.forms;
        current = data.current;
        return Object.assign(blank(), library[current]);
      }
      delete data.review;
      return Object.assign(blank(), data);
    } catch {
      storageError = 'Не удалось прочитать анкеты. Проверьте доступ к памяти браузера.';
      return blank();
    }
  }
  let S = load();
  const unreadable = !!storageError;
  function persist() {
    try {
      if (unreadable) return false;
      if (localStorage.getItem(KEY) !== initial) {
        storageError = 'Анкеты изменились в другой вкладке. Скачайте копию правок и обновите страницу.';
        return false;
      }
      if (!current) current = toB64u(crypto.getRandomValues(new Uint8Array(16)));
      library[current] = S;
      const json = JSON.stringify({current, forms: library});
      localStorage.setItem(KEY, json);
      initial = json;
      storageError = '';
      return true;
    } catch {
      storageError = 'Не удалось сохранить. Проверьте свободное место. Скачайте копию перед выходом.';
      return false;
    } finally { showStorage(); }
  }
  function showStorage() {
    const alert = $('#storage-error');
    alert.hidden = !storageError;
    $('span', alert).textContent = storageError;
    const el = $('#savestate');
    if (el && storageError) {
      el.dataset.state = 'error';
      el.lastElementChild.textContent = 'Не сохранено';
    }
  }
  function switchForm(id) {
    if (storageError || (hasDraft() && !persist())) return;
    current = id;
    S = library[id] || blank();
    if (id) persist();
    location.hash = id ? (S.published ? '#/home' : '#/' + (S.last || 'q/1')) : '#/q/1';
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
    if (v.note?.trim() && !['contact','monthyear'].includes(q.type)) return true;
    switch (q.type) {
      case 'text': return !!String(v).trim();
      case 'monthyear': return !!(v.m && v.y && ageText(v));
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
  const hasDraft = () => !!(S.updated._any || S.photo || S.review || Object.keys(S.core).length || Object.keys(S.sec).length);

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
  const DIAG = { ras: 'РАС', zpr: 'ЗПР', zrr: 'ЗРР' };
  function diagText(v) { const id = sv(v); if (!id || id === 'skip') return ''; if (id === 'none') return 'пока нет'; if (id === 'other') return (v.d || '').trim() || 'другое'; return DIAG[id] || ''; }

  function fmtAnswer(q, v) {
    return [...formatted(q, v).filter(Boolean), v?.note?.trim()].filter(Boolean);
  }
  function formatted(q, v) {
    if (!answered(q, v)) return [];
    switch (q.type) {
      case 'text': return [String(v).trim()];
      case 'monthyear': return [monthYear(v)];
      case 'contact': return [`${cap(v.name.trim())}, ${roleLabel(v.role)}`, fmtPhone(v.phone)];
      case 'single': { const l = olabel(q, sv(v)); return [v.d && v.d.trim() ? `${l}: ${v.d.trim()}` : l]; }
      case 'scale': return [olabel(q, sv(v))];
      case 'multi': { const a = (v.v || []).map(id => olabel(q, id)).filter(Boolean); if (v.cOn && v.c && v.c.trim()) a.push(v.c.trim()); return a; }
      case 'minutes': v = sv(v); if (v == null) return []; return [`около ${v} ${plural(v, ['минуты', 'минут', 'минут'])}`];
      case 'situation': return v.r?.length || v.h?.length ? [sitMeta(v)] : [];
    }
    return [];
  }
  function sitMeta(v) {
    if (!v?.r?.length && !v?.h?.length) return v?.note || 'Можно добавить';
    const r = (v.r || []).map(id => plabel(RY.REACT, id)); const h = (v.h || []).map(id => plabel(RY.HELP, id));
    return r.length ? fmtList(r) : 'Помогает: ' + lc1(fmtList(h));
  }

  /* ---------- Ссылка: упаковка ответов ---------- */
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
  let pendingLink;
  function shareLink() {
    return pendingLink ??= pack(JSON.stringify(linkPayload())).then(key => BASE() + '#/p/' + key);
  }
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

  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }

  let first = true;
  function route(r) {
    const [a, b] = r.parts;
    switch (a) {
      case undefined: case 'start': return Start(r);
      case 'upload': return Upload(r);
      case 'review': return Review(r);
      case 'q': return Question(r, Math.min(7, Math.max(1, Math.floor(+b) || 1)));
      case 'publish': return Publish(r);
      case 'home': return Home(r);
      case 'qr': return QRScreen(r);
      case 'more': return b ? Section(r, b) : More(r);
      case 'access': return Access(r);
      case 'preview': return Preview(r);
      case 'p': return Spec(r, b || 'demo');
      default: return Start(r);
    }
  }
  function render(opts = {}) {
    window.cancelSpeech?.(); clearTimers();
    const r = parseHash();
    const out = route(r);
    app.className = 'app' + (out.wide ? ' app--wide' : '');
    app.innerHTML = out.html;
    document.title = (out.title ? out.title + ' · ' : '') + 'Рядом';
    pendingLink = null; showStorage();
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
      ${back ? `<a class="iconbtn" href="${esc(back)}" aria-label="${backLabel}">${icon || I.back}</a>` : ''}
      <div class="topbar__text"><span class="topbar__label">${label}</span>
      ${save ? `<span class="savestate" id="savestate" data-state="${has ? 'saved' : 'idle'}" role="status">${I.check}<span>${has ? 'Сохранено' : 'Автосохранение'}</span></span>` : ''}</div>
      ${preview ? `<a class="tbtn tbtn--icon" href="${u('preview', { back: location.hash.replace(/^#\//, '') })}">${I.eye}<span>Просмотр</span></a>` : ''}
    </div>${step ? `<div class="steps" aria-hidden="true">${RY.CORE.map((_, i) => `<i class="${i + 1 < step ? 'is-done' : i + 1 === step ? 'is-now' : ''}"></i>`).join('')}</div>` : ''}</header>`;
  }
  function saved() {
    const el = $('#savestate');
    if (el && !storageError) {
      el.dataset.state = 'saved';
      el.lastElementChild.textContent = 'Сохранено';
    }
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

  function renderQ(q, val, p, o = {}) {
    const html = controls(q, val, p, o);
    const id = p + q.id;
    const text = q.type === 'text';
    const note = val?.note ?? (val?.cOn ? val.c : '');
    const input = text ? id : id + '-note';
    const label = ['contact','monthyear'].includes(q.type) ? 'Комментарий' : 'Своими словами';
    const field = `<div class="own-answer">
      ${text ? '' : `<label class="sublabel" for="${input}">${label}</label>
      <textarea class="input textarea" id="${input}" rows="2" maxlength="1500" data-note aria-label="${label}. ${esc(nm(q.label || q.short, o.core))}">${esc(note)}</textarea>`}
      <button type="button" class="tbtn dictate" data-dictate="${input}" aria-label="Продиктовать. ${esc(nm(q.label || q.short, o.core))}">${I.mic}<span>Продиктовать</span></button>
      <span class="small" role="status"></span></div>`;
    return html.replace(/<\/(div|fieldset|details)>$/, end => field + end);
  }
  function controls(q, val, p, o) {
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
          const v = String(val || '');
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
        return `<div class="q" ${attrs}><p class="${titleCls}">${esc(label)}${tag}</p>${hint}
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
        const showHide = q.hideToggle;
        const hideToggle = q.hideToggle ? `<div class="detail" data-hidetoggle${showHide ? '' : ' hidden'}><label class="chip chip--checkbox"><input type="checkbox" data-hidediag${S.hidden.diagnosis ? ' checked' : ''}><span>Не показывать заключение по ссылке</span></label></div>` : '';
        return `<fieldset class="q" ${attrs}><legend class="${titleCls}">${esc(label)}${tag}</legend>${hint}<div class="chips">${list.map(x => chip('radio', id, x[0], x[1], cur === x[0], { voice: vs.has(x[0]) })).join('')}</div>${details}${hideToggle}</fieldset>`;
      }
      case 'multi': {
        const v = val || {}; const sel = new Set(v.v || []); const n = sel.size; const full = q.max && n >= q.max;
        const c = x => chip('checkbox', id, x[0], x[1], sel.has(x[0]), { voice: vs.has(x[0]), disabled: full && !sel.has(x[0]) });
        const list = q.groups
          ? q.groups.map(g => `<div class="group"><p class="group__label">${esc(g.label)}</p><div class="chips">${g.options.map(c).join('')}</div></div>`).join('')
          : `<div class="chips">${q.options.map(c).join('')}</div>`;
        const max = q.max ? `<p class="hint maxnote">Выбрано <b data-count>${n}</b> из ${q.max}</p>` : '';
        const fullNote = q.max ? `<p class="note detail" data-full${full ? '' : ' hidden'}>${I.info}<span>Можно выбрать до трёх. Чтобы выбрать другое, снимите один из вариантов.</span></p>` : '';
        return `<fieldset class="q" ${attrs}><legend class="${titleCls}">${esc(label)}${tag}</legend>${hint}${max}${list}${fullNote}</fieldset>`;
      }
      case 'minutes': {
        const v = sv(val) ?? '';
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
    const value = readControls(q, root);
    const note = $('[data-note]', root)?.value;
    if (!note?.trim()) return value;
    return typeof value === 'object' ? { ...value, note } : {v: value, note};
  }
  function readControls(q, root) {
    const g = s => root.querySelector(s);
    switch (q.type) {
      case 'text': { const el = g('input,textarea'); return el ? el.value : ''; }
      case 'monthyear': return { m: +g('[data-part="m"]').value || null, y: +g('[data-part="y"]').value || null };
      case 'contact': { const r = g('input[type="radio"]:checked'); return { name: g('[data-part="name"]').value, role: r ? r.value : null, phone: g('[data-part="phone"]').value }; }
      case 'scale': { const c = g('input[type="radio"]:checked'); return c ? c.value : null; }
      case 'single': { const c = g('input[type="radio"]:checked'); if (!c) return null; const d = g(`[data-detail="${c.value}"] input`); return d ? { v: c.value, d: d.value } : { v: c.value }; }
      case 'multi': {
        const vals = $$('.chips input[type="checkbox"]:checked', root).map(i => i.value);
        return { v: vals };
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
      const ht = $('[data-hidetoggle]', root); if (ht) ht.hidden = false;
    }
    if (q.type === 'multi') {
      if (q.max) {
        const n = val.v.length, full = n >= q.max;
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
      for (const s of RY.SECTIONS) { const it = s.items.find(x => x.id === id); if (it && sc.startsWith('rv:')) { const f = S.review.found[+sc.slice(3)]; if (f && f.sec === s.id) return it; } }
    }
    if (sc.startsWith('sec:')) { const s = SEC[sc.slice(4)]; return s && s.items.find(x => x.id === id); }
    return null;
  }

  /* ================= Экраны ================= */

  function Start() {
    const forms = Object.entries(library).filter(([,f]) => f.updated?._any || f.review || f.photo || Object.keys(f.core).length);
    if (!current && hasDraft() && persist()) forms.push([current,S]);
    const list = forms.map(([id,f]) => `<li><button type="button" class="row" style="width:100%;text-align:left" data-action="open-form" data-id="${esc(id)}">
      <span class="row__main"><span class="row__title">${esc(kidName(f.core) || 'Без имени')}</span>
      <span class="row__meta">${f.published && !missing(f.core).length ? 'Готовая анкета' : 'Черновик'}${f.updated._any ? ', ' + fmtWhen(f.updated._any) : ''}</span></span>${I.chev}</button>
      <div class="form-tools"><button type="button" class="tbtn" data-action="backup" data-id="${esc(id)}">Скачать копию</button>
      <button type="button" class="tbtn" data-action="remove-form" data-id="${esc(id)}">Удалить</button></div></li>`).join('');
    return {title: 'Анкеты семьи',html: `<main class="screen start" id="main">
      <div class="start-head">${brand()}<a class="tbtn tbtn--plain" href="#/p/demo">Пример анкеты</a></div>
      ${noticeHTML()}
      ${list ? '' : '<div class="art" aria-hidden="true"><span class="emboss">рядом</span></div>'}
      <div class="stack intro"><h1 class="h1 h1--xl">${list ? 'Ваши анкеты' : 'Одна анкета о&nbsp;ребёнке — для всех специалистов'}</h1>
      <p class="lead">${list ? 'Откройте анкету, чтобы продолжить или отправить её специалисту.' : 'Что радует, что пугает и как помочь. Заполните анкету один раз и поделитесь ею перед встречей.'}</p></div>
      <div class="stack choices">
        ${list ? `<ul class="rows">${list}</ul>` : ''}
        ${choice('#/q/1',list ? I.plus : I.pencil,list ? 'Новая анкета' : 'Заполнить анкету','7 шагов. Можно прерваться и вернуться',true,' data-action="new-form"')}
        ${choice('#/upload',I.file,'Загрузить анкету','Из документа центра или резервной копии')}
      </div>
      <ul class="assure"><li>${I.lock}<span>Анкеты сохраняются в этом браузере. При очистке данных они удалятся.</span></li></ul>
    </main>`};
  }

  /* ----- Загрузка готовой анкеты ----- */
  const UP = { files: [], errs: [], name: '' };
  const OK_EXT = /\.(docx|pdf|json)$/i;
  function Upload(r) {
    const files = UP.files.map((f, i) => `<li class="file">${I.file}<span class="file__name">${esc(f.name)}</span><span class="file__size">${(f.size / 1048576).toFixed(1).replace('.', ',')} МБ</span><button type="button" class="iconbtn" data-action="up-remove" data-i="${i}" aria-label="Убрать файл ${esc(f.name)}">${I.close}</button></li>`).join('');
    return {
      title: 'Загрузка анкеты',
      html: `${topbar({ back: '#/start', label: 'Загрузка анкеты' })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">Загрузите анкету из центра</h1>
        <p class="lead">Выберите до трёх документов с текстом, до 10 МБ каждый. Проверьте найденные ответы. Для восстановления выберите одну копию «Рядом».</p></div>
        <div class="stack">
          <input type="file" id="up" class="sr-only" multiple data-upload accept=".json,.docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
          <label for="up" class="drop">${I.file}<span class="drop__title">${UP.files.length ? 'Добавить ещё файл' : 'Выбрать файл'}</span><span class="drop__text">DOCX, PDF или копия JSON</span></label>
          ${files ? `<ul class="files" aria-label="Выбранные файлы">${files}</ul>` : ''}
          <div id="up-status" role="status">${UP.errs.map(e => `<p class="err">${I.info}<span>${esc(e)}</span></p>`).join('')}</div>
        </div>
        <p class="note">${I.lock}<span>Документы читаются на устройстве. Подтверждённые ответы попадут в отдельную анкету.</span></p>
                <a class="tbtn" href="#/q/1" data-action="new-form">Нет файла под рукой? Заполнить с нуля</a>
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
      else UP.files.push(f);
    });
    render({ keep: true, focus: UP.errs.length ? '#up-status' : '.files' });
  }
  async function importFiles(btn) {
    const files = UP.files.slice();
    btn.disabled = true;
    btn.textContent = 'Читаем документ…';
    try {
      const backup = files.some(f => /\.json$/i.test(f.name));
      const next = blank();
      if (backup) {
        if (files.length !== 1) throw Error('Выберите только одну резервную копию.');
        const data = JSON.parse(await files[0].text());
        if (data.format !== 'ryadom-1' || !data.core || !data.sec) throw Error('Выберите копию из «Рядом».');
        for (const key of ['core','sec','hidden','updated']) {
          if (data[key] == null) continue;
          if (typeof data[key] !== 'object' || Array.isArray(data[key])) throw Error();
          next[key] = data[key];
        }
        if (Object.values(next.updated).some(date => typeof date !== 'string' || !Number.isFinite(Date.parse(date)))) throw Error();
        if (Object.values(next.hidden).some(flag => typeof flag !== 'boolean')) throw Error();
        if (Object.values(next.sec).some(values => !values || typeof values !== 'object' || Array.isArray(values))) throw Error();
        const contact = next.core.contact;
        if (contact && [contact.name,contact.phone,contact.role].some(v => v != null && typeof v !== 'string')) throw Error();
        if (typeof data.photo === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.photo)) next.photo = data.photo;
        for (const step of RY.CORE) for (const q of step.questions) {
          const value = next.core[q.id];
          if (q.type === 'text' && value != null && typeof value !== 'string') throw Error();
          controls(q,value,'check-',{}); fmtAnswer(q,value);
        }
        for (const section of RY.SECTIONS) for (const q of section.items) {
          const value = next.sec[section.id]?.[q.id];
          if (q.type === 'text' && value != null && typeof value !== 'string') throw Error();
          controls(q,value,'check-',{}); fmtAnswer(q,value);
        }
        next.published = null;
      } else {
        const found = await window.readForms(files);
        if (!found.length) throw Error('Не нашли подписанных ответов. Проверьте, что документ содержит текст, а не скан.');
        next.review = {found, items:found.map(f => ({st:'new', value:clone(f.value)}))};
        next.last = 'review';
      }
      if (!btn.isConnected || storageError || (hasDraft() && !persist())) return;
      current = ''; S = next; touch('import'); UP.files = [];
      persist();
      location.hash = backup ? (missing().length ? '#/q/1' : '#/publish') : '#/review';
    } catch (err) {
      if (!btn.isConnected) return;
      UP.errs = [/^[А-ЯЁ]/.test(err.message) ? err.message : 'Не удалось прочитать документ. Нужен текстовый PDF, DOCX или копия «Рядом».'];
      render({keep:true});
    } finally { btn.disabled = false; }
  }
  function reviewCore() {
    return rvConfirmedCore();
  }
  function answerHTML(f, v) {
    if (f.q) return `<ul class="answer">${fmtAnswer(CORE_Q[f.q], v).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const s = SEC[f.sec];
    return `<ul class="answer answer--rows">${Object.keys(v).map(k => { const it = s.items.find(x => x.id === k); return `<li><span>${esc(it.label)}</span><span>${esc(olabel(it, v[k]))}</span></li>`; }).join('')}</ul>`;
  }
  function rvCard(i) {
    const f = S.review.found[i], it = S.review.items[i];
    const qd = f.q ? CORE_Q[f.q] : null;
    const core = reviewCore();
    const qlabel = qd ? nm(qd.label || qd.short, core) : 'Что делает сам, а с чем нужна помощь';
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
    S.review.found.forEach((f, i) => { let g = groups.find(x => x.name === f.section); if (!g) groups.push(g = { name: f.section, idx: [] }); g.idx.push(i); });
    return groups;
  }
  function rvConfirmedCore() {
    const core = clone(S.core);
    S.review.found.forEach((f, i) => { if (f.q && S.review.items[i].st === 'ok') core[f.q] = S.review.items[i].value; });
    return core;
  }
  function Review() {
    if (!S.review?.found?.length) return Upload();
    const total = S.review.found.reduce((a, f) => a + (f.count || 1), 0);
    const groups = rvGroups();
    return {
      title: 'Проверка ответов',
      html: `${topbar({ back: '#/upload', label: 'Проверка ответов' })}
      <main class="screen" id="main">
        <div class="stack"><h1 class="h1">Нашли ответы на ${nQ(total)}</h1>
          <p class="lead">Проверьте их — это быстрее, чем заполнять заново.</p>
          <div class="rv-progress"><p class="small" id="rv-count"></p><div class="meter" aria-hidden="true"><i id="rv-meter"></i></div></div></div>
        ${groups.map((g, gi) => `<section class="rv-group" aria-labelledby="rvg-${gi}"><div class="rv-group__head"><h2 class="h3" id="rvg-${gi}">${esc(g.name)}</h2><button type="button" class="tbtn" data-action="rv-all" data-g="${gi}">Подтвердить раздел</button></div>${g.idx.map(rvCard).join('')}</section>`).join('')}
      </main>
      <div class="bar"><p class="bar__note" id="rv-note" role="status"></p><button class="btn btn--primary" type="button" data-action="rv-next" id="rv-next">Дальше</button></div>`,
      after: rvMeta
    };
  }
  function rvMeta() {
    let total = 0, done = 0, left = 0;
    S.review.found.forEach((f, i) => { const c = f.count || 1; total += c; if (S.review.items[i].st === 'new' || S.review.items[i].st === 'edit') left += c; else done += c; });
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
    S.review.found.forEach((f, i) => {
      const it = S.review.items[i]; if (it.st !== 'ok') return;
      if (f.q) { S.core[f.q] = clone(it.value); touch(CORE_Q[f.q].stepId); }
      else { S.sec[f.sec] = Object.assign(S.sec[f.sec] || {}, clone(it.value)); touch(f.sec); }
    });
    S.review = null; S.last = 'q/1'; persist();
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
    const st = RY.CORE[n - 1], p = r.params;
    if (!['home','publish'].includes(p.back)) delete p.back;
    S.last = 'q/' + n;
    persist();
    const next = nextHref(n, p);
    const nextLabel = p.back === 'publish' ? 'Вернуться к отправке' : p.back ? 'Готово' : (next === '#/publish' ? 'Перейти к отправке' : 'Дальше');
    const prev = p.back ? '#/' + p.back : (n > 1 ? u('q/' + (n - 1), { fill: p.fill }) : '#/start');
    const qs = st.questions.map(q => renderQ(q, S.core[q.id], 'f-', { scope:'core' })).join('');
    const fillNote = p.fill ? `<p class="note">${I.info}<span>Этого ответа не нашлось в загруженной анкете.</span></p>` : '';
    return {
      title: `Шаг ${n} из 7. ${nm(st.title)}`,
      html: `${topbar({ back: prev, label: `Шаг ${n} из 7`, save: true, preview: true, step: n })}
      <main class="screen" id="main">
        <div class="stack">
          <h1 class="h1">${esc(nm(st.title))}</h1>
          ${st.lead ? `<p class="lead">${esc(nm(st.lead))}</p>` : ''}
          ${fillNote}
        </div>
        <form class="qs" novalidate>${qs}</form>
      </main>
      <div class="bar"><a class="btn btn--primary" href="${next}">${nextLabel}</a><a class="tbtn" href="#/start">К анкетам</a></div>`
    };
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


          <div class="field"><label class="chip chip--checkbox consent"><input type="checkbox" id="consent"${S.consent ? ' checked' : ''} aria-describedby="consent-err"><span>Понимаю, что каждый, у кого есть ссылка, сможет прочитать ответы</span></label>
            <details class="more"><summary class="tbtn">Что это значит</summary><p class="small">Ответы записаны в самой ссылке без шифрования. Фото доступно только в PDF и резервной копии. После правок отправьте новую ссылку. По старой останется доступна прежняя версия.</p></details>
            <p class="err" id="consent-err" hidden></p></div>
        </form>
      </main>
      <div class="bar"><p class="bar__note" id="pub-status" role="status"></p><button class="btn btn--primary" type="button" data-action="publish">Сохранить анкету</button></div>`
    };
  }
  function setErr(input, el, msg) {
    el.hidden = !msg; el.innerHTML = msg ? `${I.info}<span>${esc(msg)}</span>` : '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function doPublish(btn) {
    const consent = $('#consent').checked;
    S.consent = consent; persist();


    setErr($('#consent'), $('#consent-err'), consent ? '' : 'Подтвердите условия доступа к анкете');
    const status = $('#pub-status'); const miss = missing();
    if (miss.length) { status.textContent = `Сначала ответьте на ${nQ(miss.length)} выше`; const l = $('#left'); l.tabIndex = -1; l.focus(); l.scrollIntoView({ block: 'start' }); return; }

    if (!consent) { status.textContent = ''; $('#consent').focus(); return; }
    const prev = S.published;
    S.published = {at:new Date().toISOString(), lv:prev?.lv || 1};
    touch('published');
    if (!persist()) { S.published = prev; status.textContent = storageError; return; }
    location.hash = '#/home?done=1';
  }

  function Home(r) {
    if (!S.published) return Start(r);
    if (missing().length) return Publish();
    const done = r.params.done; const name = kidName() || 'Ребёнок';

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
          <div class="linkbox">${I.link}<input class="input" readonly data-linktext aria-label="Ссылка на анкету" placeholder="Готовим ссылку…"></div>
          <button class="btn btn--primary" type="button" data-action="copy">${I.link}<span>Скопировать ссылку</span></button>
          <div class="btn-grid">
            <button class="btn btn--secondary" type="button" data-action="share">${I.share}<span>Отправить</span></button>
            <a class="btn btn--secondary" href="#/qr">${I.qr}<span>Показать QR</span></a>
            <a class="btn btn--secondary" href="${u('preview', { back: 'home', print: 1 })}">${I.download}<span>Печать или PDF</span></a>
          </div>
          <p class="small" id="copy-status" role="status"></p>
          <p class="small">Фото не включается в ссылку и QR. Чтобы передать его, сохраните PDF.</p>
        </section>
        <section class="stack" aria-labelledby="add-h"><h2 class="h3" id="add-h">Дополнить</h2>
          <ul class="rows">${row('#/more', 'Разделы по желанию', `Заполнено ${filled} из 9 — можно дополнить позже`, I.plus)}</ul></section>
        <section class="stack" aria-labelledby="core-h"><h2 class="h3" id="core-h">Основные ответы</h2>
          <ul class="rows">${RY.CORE.map((st, i) => row(u('q/' + (i + 1), { back: 'home' }), esc(st.nav || nm(st.title)), S.updated[st.id] ? `Обновлено ${fmtDay(S.updated[st.id])}` : '')).join('')}</ul></section>
        <section class="stack" aria-labelledby="acc-h"><h2 class="h3" id="acc-h">Доступ</h2>
          <button class="btn btn--secondary" data-action="backup">${I.download}Скачать резервную копию</button>
          <p class="small">Копия содержит все ответы, включая скрытые. Храните её у себя.</p>
          <ul class="rows">${row('#/access', 'Кто что видит', 'Скрыть разделы, перевыпустить ссылку, удалить анкету', I.shield)}</ul></section>
        <p class="small">После изменений отправьте новую ссылку. Старая сохранит прежние ответы.</p>
      </main>`,
      after() {
        const el = $('[data-linktext]');
        el.addEventListener('click', () => el.select());
        shareLink().then(link => { el.value = link; });
      }
    };
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((res, rej) => { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } t.remove(); });
  }
  async function doCopy(btn) {
    const link = await shareLink();
    const st = $('#copy-status');
    copyText(link).then(() => {
      const span = btn.querySelector('span'); span.textContent = 'Ссылка скопирована';
      if (st) st.textContent = 'Вставьте её в сообщение специалисту.';
      later(() => { span.textContent = 'Скопировать ссылку'; }, 2500);
    }).catch(() => { if (st) st.textContent = 'Не получилось скопировать. Нажмите на ссылку выше и скопируйте её вручную.'; });
  }
  async function doShare() {
    const link = await shareLink();
    if (navigator.share) {
      try { await navigator.share({ title: 'Анкета ребёнка для специалиста', url: link }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    const button = $('[data-action="copy"]');
    if (button) doCopy(button);
  }

  function QRScreen(r) {
    if (!S.published) return Start(r);
    if (missing().length) return Publish();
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
          else { c.hidden = true; $('#qr-dl').hidden = true; $('#qr-status').textContent = 'QR-код не получился. Отправьте ссылку или скачайте PDF.'; }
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
      <div class="bar"><a class="btn btn--primary" href="${esc(back)}">Готово</a></div>`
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
    const dg = diagText(S.core.diagnosis) || S.core.diagnosis?.note;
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
      if (S.published && c) shareLink().then(l => { if (!drawQR(c, l, 300)) c.closest('.print-qr').remove(); done(); }); else { if (c) c.closest('.print-qr').remove(); done(); }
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
    if (key === 'demo') return specPage(RY.DEMO, { demo: true });
    if (key === 'demo-core') return specPage({ core: RY.DEMO.core, sec: {} }, { demo: true });
    const out = specLoading();
    out.after = () => {
      unpack(key).then(json => {
        const d = JSON.parse(json);
        if (parseHash().path !== 'p/' + key) return;
        if (!d.c || typeof d.c !== 'object') throw Error();
        swap(specPage({ core: d.c, sec: d.s || {}, updated: d.u || {} }, {}));
      }).catch(() => { if (parseHash().path === 'p/' + key) swap(specGone('broken')); });
    };
    return out;
  }
  function swap(out) {
    app.className = 'app' + (out.wide ? ' app--wide' : '');
    app.innerHTML = out.html; document.title = out.title + ' · Рядом';
    if (out.after) out.after();
  }

  function secRows(s, data) {
    return s.items.map(it => {
      const v = data[it.id];
      if (!answered(it, v)) return '';
      const parts = fmtAnswer(it, v);
      if (it.type === 'situation' && v.r?.length && v.h?.length) {
        parts.push('Помогает: ' + fmtList(v.h.map(id => plabel(RY.HELP, id))));
      }
      return `<dt>${esc(it.label)}</dt><dd>${parts.map(esc).join('<br>')}</dd>`;
    }).join('');
  }

  function specPage(d, o) {
    const c = d.core || {}, sec = d.sec || {}, hid = d.hidden || {}, upd = d.updated || {};
    const first = kidName(c);
    const full = [first, cap((c.surname || '').trim())].filter(Boolean).join(' ') || 'Имя не указано';
    const age = ageText(c.birth);
    const dg = hid.diagnosis ? '' : [diagText(c.diagnosis),c.diagnosis?.note].filter(Boolean).join('. ');
    const ct = c.contact || {};
    const any = upd._any || (o.demo ? new Date().toISOString() : '');
    const L = (q) => fmtAnswer(CORE_Q[q], c[q]);
    const brief = [];
    const add = (k, v) => { if (v) brief.push(`<dt>${k}</dt><dd>${v}</dd>`); };
    const goals = L('goals');
    add('Запрос семьи', goals.length > 1 ? `<ul>${goals.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : esc(goals[0] || ''));
    add('Дата рождения', esc(c.birth?.note));
    add('О фотографии', esc(c.photo?.note));
    add('Комментарий семьи', esc(ct.note));
    add('Как общается', esc(L('wants').join(', ')));
    add('Простые просьбы', esc(L('understands').join('. ')));
    add('Что мотивирует', esc(L('likes').join(', ')));
    add('Что помогает успокоиться', esc(L('calm').join(', ')));
    add('Что тяжело', esc(L('hard').join(', ')));
    const health = [];
    const al = c.allergy, md = c.meds;
    if (sv(al) === 'yes') health.push(`<span class="important">Важно</span>Аллергия: ${esc(lc1((al.d || '').trim()) || 'есть, уточнить')}`);
    else if (sv(al) === 'no') health.push('Аллергии нет');
    else if (sv(al) === 'dk') health.push('Об аллергии семья не знает');
    if (sv(md) === 'yes') health.push(`<span class="important">Важно</span>Лекарства и состояния: ${esc(lc1((md.d || '').trim()) || 'есть, уточнить')}`);
    else if (sv(md) === 'no') health.push('Лекарства не принимает, приступов нет');
    if (al?.note) health.push('Аллергия: ' + esc(al.note));
    if (md?.note) health.push('Лекарства и состояния: ' + esc(md.note));
    add('Здоровье', health.join('<br>'));

    const order = RY.SPEC_ORDER.map(id => SEC[id]).filter(s => !hid[s.id]);
    const filled = order.filter(s => secCount(s, sec[s.id] || {}) > 0);
    const empty = order.filter(s => !filled.includes(s));
    const ask = empty.map(s => [s.specTitle || s.title, s.ask]);
    if (!answered(CORE_Q.calm, c.calm)) ask.unshift(['Что помогает успокоиться', 'Что делать, если ребёнок волнуется']);
    if (!answered(CORE_Q.understands, c.understands) || sv(c.understands) === 'dk') ask.unshift(['Понимание просьб', 'Понимает ли простые просьбы: «дай», «иди сюда»']);

    const top = o.preview
      ? `<div class="spec-top spec-top--preview noprint"><span class="topbar__label">Так увидит специалист</span><a class="btn btn--secondary btn--sm btn--auto" href="${esc(o.back)}">Вернуться</a></div>`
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
          <div class="print-only print-qr"><canvas id="print-qr" width="10" height="10"></canvas><div><b>Копия анкеты</b><br>Наведите камеру телефона на код.</div></div>
        </header>
        ${brief.length ? `<section class="spec-sec" aria-labelledby="brief-h"><h2 class="h2" id="brief-h">Кратко</h2><dl class="kv">${brief.join('')}</dl></section>` : ''}
        ${filled.map(s => `<section class="spec-sec" aria-labelledby="sh-${s.id}"><h2 class="h2" id="sh-${s.id}">${esc(s.specTitle || s.title)}</h2>${upd[s.id] ? `<p class="small">Обновлено ${fmtDay(upd[s.id], true)}</p>` : ''}<dl class="kv">${secRows(s, sec[s.id] || {})}</dl></section>`).join('')}
        ${ask.length ? `<section class="ask" aria-labelledby="ask-h"><h2 class="h2" id="ask-h">Уточнить на приёме</h2><p>Об этом в анкете пока нет ответов — можно обсудить на встрече.</p><ul>${ask.map(([t, a]) => `<li><b>${esc(t)}:</b> ${esc(lc1(a))}</li>`).join('')}</ul></section>` : ''}
        <p class="spec-foot noprint"><a class="link" href="#/start">Сделать такую анкету для своего ребёнка</a></p>
      </main>`,
      after() { if (!o.preview) { const cv = $('#print-qr'); if (cv && !drawQR(cv, location.href, 300)) cv.closest('.print-qr').remove(); } }
    };
  }

  /* ================= События ================= */
  document.addEventListener('click', e => {
    const skip = e.target.closest('.skip-link');
    if (skip) { e.preventDefault(); const m = $('#main'); if (m) { m.tabIndex = -1; m.focus(); } return; }
    const a = e.target.closest('[data-action]'); if (!a) return;
    const act = a.dataset.action; const i = +a.dataset.i;
    switch (act) {
      case 'dismiss': a.closest('.notice').remove(); break;
      case 'photo-remove': S.photo = null; touch('child'); persist(); render({ keep: true, focus: '#f-photo-file' }); break;
      case 'up-remove': UP.files.splice(i, 1); UP.errs = []; render({ keep: true, focus: '#up' }); break;
      case 'up-clear': UP.files = []; UP.errs = []; break;
      case 'up-start':
        if (!UP.files.length) { UP.errs = ['Сначала выберите файл анкеты: Word или PDF.']; render({ keep: true, focus: '#up-status' }); break; }
        importFiles(a); break;
      case 'rv-ok': S.review.items[i].st = 'ok'; rvReplace(i, rvNextNew(i)); break;
      case 'rv-remove': S.review.items[i].st = 'removed'; rvReplace(i, `#rv-${i} [data-action="rv-undo"]`); break;
      case 'rv-undo': S.review.items[i].st = 'new'; rvReplace(i, `#rv-${i} [data-action="rv-ok"]`); break;
      case 'rv-edit': S.review.items[i].prev = S.review.items[i].st; S.review.items[i].st = 'edit'; rvReplace(i, `#rv-${i} input, #rv-${i} select`); break;
      case 'rv-cancel': S.review.items[i].st = S.review.items[i].prev === 'ok' ? 'ok' : 'new'; rvReplace(i, `#rv-${i} button`); break;
      case 'rv-save': {
        const f = S.review.found[i]; const card = $('#rv-' + i);
        if (f.q) S.review.items[i].value = readQ(CORE_Q[f.q], $(`[data-q="${f.q}"]`, card));
        else { const v = {}; Object.keys(f.value).forEach(k => { v[k] = readQ(SEC[f.sec].items.find(x => x.id === k), $(`[data-q="${k}"]`, card)); }); S.review.items[i].value = v; }
        S.review.items[i].st = 'ok'; rvReplace(i, rvNextNew(i)); break;
      }
      case 'rv-all': rvGroups()[+a.dataset.g].idx.forEach(j => { if (S.review.items[j].st === 'new') { S.review.items[j].st = 'ok'; rvReplace(j); } }); { const n = $('#rv-next'); if (n) n.focus({ preventScroll: true }); } break;
      case 'rv-next': rvApply(); break;
      case 'new-form': e.preventDefault(); switchForm(''); break;
      case 'open-form': switchForm(a.dataset.id); break;
      case 'backup': {
        const {core,sec,updated,hidden,photo,published} = library[a.dataset.id] || S;
        const file = new Blob([JSON.stringify({format:'ryadom-1', core,sec,updated,hidden,photo,published})], {type:'application/json'});
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file); link.download = 'ryadom.json'; link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        break;
      }
      case 'min-step': { const inp = $('#' + a.dataset.for); const v = Math.max(0, Math.min(120, (+inp.value || 0) + +a.dataset.d)); inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); break; }
      case 'publish': doPublish(a); break;
      case 'copy': doCopy(a); break;
      case 'share': doShare(); break;
      case 'print': window.print(); break;
      case 'reissue': S.published.lv = (S.published.lv || 1) + 1; S.opens = []; S.notice = 'Новая ссылка готова. Отправьте её специалистам заново: старая останется доступной.'; persist(); location.hash = '#/home'; break;
      case 'remove-form':
        if (!confirm('Удалить анкету из этого браузера? Вернуть ответы без резервной копии будет нельзя.')) break;
        if (current !== a.dataset.id) {
          const item = library[a.dataset.id];
          delete library[a.dataset.id];
          if (!persist()) library[a.dataset.id] = item;
          render();
          break;
        }
        // Для активной анкеты также сбрасываем открытые ответы.
      case 'delete': {
        const previous = S, id = current;
        delete library[id];
        current = ''; S = blank();
        if (!persist()) { delete library[current]; current = id; library[id] = S = previous; break; }
        S.notice = 'Анкета удалена из браузера. Уже отправленные копии останутся доступны.';
        if (location.hash === '#/start') render(); else location.hash = '#/start';
        break;
      }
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
    if (sc.startsWith('rv:')) return;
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
    const owner = S;
    const url = URL.createObjectURL(f); const img = new Image();
    img.onload = () => {
      if (owner !== S) { URL.revokeObjectURL(url); return; }
      /* Перерисовка через canvas убирает метаданные, в том числе геолокацию (NFR-07) */
      const k = Math.min(1, 320 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.photo = c.toDataURL('image/jpeg', 0.82); URL.revokeObjectURL(url); touch('child'); persist();
      render({ keep: true, focus: '#f-photo-file' }); saved();
    };
    img.onerror = () => { URL.revokeObjectURL(url); if (err) { err.hidden = false; err.innerHTML = `${I.info}<span>Не получилось открыть фото. Попробуйте другое.</span>`; } };
    img.src = url;
  }

  /* ---------- Запуск ---------- */
  app.addEventListener('submit', e => e.preventDefault());
  if (!location.hash) history.replaceState(null, '', '#/start');
  render();
})();
