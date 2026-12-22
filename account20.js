/* Windillion V20 — account controls; redesigned pilot dialog with smooth open/close transitions. */
(() => {
  'use strict';
  const base = 'https://glidillion-api.lalithahettipathira.workers.dev/api/account';
  let user = null, token = '', activeQuestion = null, currentDesign = '', img = null, seq = 0, dialog, status, closeTimer = 0;
  try { token = localStorage.getItem('windillion-account20') || ''; } catch {}

  const tr = (de, en) => window.gameLanguage?.() === 'en' ? en : de;
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  const ICON_BACK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M15 5l-7 7 7 7"/></svg>';
  const ICON_PILOT = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter" stroke-linecap="square"><circle cx="12" cy="7.5" r="3.5"/><path d="M4 20v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1"/></svg>';

  const el = (tag, text, parent, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    if (parent) parent.append(e);
    return e;
  };

  const btn = (t, fn, p, cls = '') => {
    const b = el('button', t, p, cls);
    b.type = 'button';
    b.onclick = async () => {
      b.disabled = true;
      try { await fn(); } catch (e) { msg(e.message, true); } finally { b.disabled = false; }
    };
    return b;
  };

  const field = (p, labelText, opts = {}) => {
    const wrap = el('label', null, p, 'w20-field');
    const head = el('span', null, wrap, 'w20-field-head');
    el('span', labelText, head, 'w20-field-label');
    if (opts.hint) el('span', opts.hint, head, 'w20-field-hint');
    const inp = el('input', null, wrap);
    inp.type = opts.type || 'text';
    inp.autocomplete = opts.autocomplete || (inp.type === 'password' ? 'current-password' : inp.type === 'email' ? 'email' : 'off');
    if (opts.placeholder) inp.placeholder = opts.placeholder;
    if (opts.required) inp.required = true;
    return { wrap, input: inp };
  };

  const msg = (t, isError = false) => {
    if (!status) return;
    status.textContent = t || '';
    status.dataset.tone = t ? (isError ? 'error' : 'info') : '';
  };

  function openDialog() {
    clearTimeout(closeTimer);
    dialog.classList.remove('w20-closing');
    if (!dialog.open) dialog.showModal();
  }

  function closeDialog(immediate = false) {
    if (!dialog?.open) return;
    clearTimeout(closeTimer);
    if (immediate || reducedMotion()) {
      dialog.classList.remove('w20-closing');
      dialog.close();
      return;
    }
    if (dialog.classList.contains('w20-closing')) return;
    dialog.classList.add('w20-closing');
    closeTimer = setTimeout(() => {
      dialog.classList.remove('w20-closing');
      if (dialog.open) dialog.close();
    }, 150);
  }

  async function api(op, data = {}) {
    const auth = await ensureGameSession();
    const r = await fetch(base, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + auth,
        'X-Windillion-Account': token
      },
      body: JSON.stringify({ op, ...data }),
      signal: AbortSignal.timeout(100000)
    });
    let d;
    try { d = await r.json(); } catch { d = { error: 'HTTP ' + r.status }; }
    if (!r.ok) {
      throw Object.assign(
        Error((d.error || 'HTTP ' + r.status) + (d.rejected ? ' ' + JSON.stringify(d.rejected) : '')),
        { status: r.status, retryAfterMs: Number(d.retryAfterMs) || ((Number(r.headers.get('Retry-After')) || 0) * 1000) || 60000 }
      );
    }
    return d;
  }

  function saved(d) {
    user = d.user;
    token = d.token || token;
    try { localStorage.setItem('windillion-account20', token); } catch {}
    setDesign(user.design);
    update();
  }

  function logout() {
    user = null;
    token = '';
    try { localStorage.removeItem('windillion-account20'); } catch {}
    setDesign('');
    update();
  }

  function update() {
    const b = document.getElementById('w20Account');
    if (b) {
      const label = user
        ? 'Pilot · ' + user.name + (user.role === 'admin' ? ' · Admin' : '')
        : tr('Pilotenkonto / Anmelden', 'Pilot account / Sign in');
      b.title = label;
      b.setAttribute('aria-label', label);
      b.dataset.role = user?.role || 'guest';
    }
    window.dispatchEvent(new Event('w20profile'));
    const a = document.getElementById('w20Trash');
    if (a) a.hidden = !(user?.role === 'admin' && activeQuestion);
  }

  function setDesign(d) {
    currentDesign = d || '';
    img = null;
    const id = ++seq;
    if (!d) return;
    if (d.startsWith('flag:')) {
      const x = new Image();
      x.onload = () => { if (id === seq) img = x; };
      x.src = 'flags/' + d.slice(5) + '.png';
    } else if (d.startsWith('pixels:')) {
      const c = document.createElement('canvas');
      c.width = c.height = 16;
      const z = c.getContext('2d');
      const bytes = new Uint8ClampedArray(d.slice(7).match(/../g).map(a => parseInt(a, 16)));
      z.putImageData(new ImageData(bytes, 16, 16), 0, 0);
      img = c;
    } else if (d.startsWith('icon:')) {
      const c = document.createElement('canvas');
      c.width = c.height = 24;
      const z = c.getContext('2d');
      z.fillStyle = '#fff';
      z.font = 'bold 19px sans-serif';
      z.textAlign = 'center';
      z.textBaseline = 'middle';
      z.fillText(({ star: '★', mountain: '▲', bird: '✦', heart: '♥', moon: '☾', sun: '☀', bolt: 'ϟ', tree: '♠' })[d.slice(5)] || '★', 12, 12);
      img = c;
    }
  }

  function decal(ctx, project) {
    if (!img) return;
    const points = [[0, -27, 1], [0, -34, 12], [0, -40, 13], [0, -38, 1]].map(p => project(...p));
    const a = project(0, -38.5, 7.7), b = project(0, -30.9, 7.7), c = project(0, -38.5, 2.9);
    const w = img.width, h = img.height, ratio = Math.min(1, (7.6 / 4.8) / (w / h)), vr = Math.min(1, (w / h) / (7.6 / 4.8));
    ctx.save();
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]);
    ctx.drawImage(img, w * (1 - ratio) / 2, h * (1 - vr) / 2, w * ratio, h * vr);
    ctx.restore();
  }

  function page(title, opts = {}) {
    dialog.dataset.size = opts.size || 'compact';
    dialog.replaceChildren();

    const head = el('header', null, dialog, 'w20-head');
    const left = el('div', null, head, 'w20-head-left');
    if (opts.onBack) {
      const backBtn = el('button', null, left, 'w20-icon-btn');
      backBtn.type = 'button';
      backBtn.innerHTML = ICON_BACK;
      const backLabel = tr('Zurück', 'Back');
      backBtn.title = backLabel;
      backBtn.setAttribute('aria-label', backLabel);
      backBtn.onclick = () => opts.onBack();
    }
    const titleWrap = el('div', null, left, 'w20-title-wrap');
    if (opts.eyebrow) el('span', opts.eyebrow, titleWrap, 'w20-eyebrow');
    el('h2', title, titleWrap);

    const closeBtn = el('button', null, head, 'w20-icon-btn w20-close-btn');
    closeBtn.type = 'button';
    closeBtn.innerHTML = ICON_CLOSE;
    const closeLabel = tr('Schliessen', 'Close');
    closeBtn.title = closeLabel;
    closeBtn.setAttribute('aria-label', closeLabel);
    closeBtn.onclick = () => closeDialog();

    const body = el('section', null, dialog, 'w20-body');
    status = el('p', '', body, 'w20-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    return body;
  }

  function login(initialMode = 'login') {
    const p = page(tr('Pilotenkonto', 'Pilot Account'), { eyebrow: 'WINDILLION', size: 'compact' });

    let mode = initialMode;
    const tabs = el('div', null, p, 'w20-tabs');
    tabs.setAttribute('role', 'tablist');
    const tabLogin = el('button', tr('Anmelden', 'Sign in'), tabs, 'w20-tab');
    const tabReg = el('button', tr('Registrieren', 'Register'), tabs, 'w20-tab');
    tabLogin.type = tabReg.type = 'button';
    tabLogin.setAttribute('role', 'tab');
    tabReg.setAttribute('role', 'tab');

    const form = el('form', null, p, 'w20-form');
    const nameField = field(form, tr('Benutzername', 'Username'), {
      placeholder: tr('Dein Pilotenname', 'Your pilot name'),
      autocomplete: 'username'
    });
    const emailField = field(form, 'E-Mail', {
      type: 'email',
      placeholder: 'pilot@example.com',
      autocomplete: 'email',
      required: true
    });
    const passField = field(form, tr('Passwort', 'Password'), {
      type: 'password',
      placeholder: tr('Mindestens 12 Zeichen', 'At least 12 characters'),
      hint: tr('mind. 12 Zeichen', 'min. 12 chars'),
      autocomplete: 'current-password',
      required: true
    });

    const submitBtn = el('button', '', form, 'w20-btn w20-primary');
    submitBtn.type = 'submit';

    function setMode(next) {
      mode = next;
      const isReg = mode === 'register';
      tabLogin.classList.toggle('active', !isReg);
      tabReg.classList.toggle('active', isReg);
      tabLogin.setAttribute('aria-selected', String(!isReg));
      tabReg.setAttribute('aria-selected', String(isReg));
      nameField.wrap.hidden = !isReg;
      nameField.input.required = isReg;
      passField.input.autocomplete = isReg ? 'new-password' : 'current-password';
      submitBtn.textContent = isReg ? tr('Konto erstellen', 'Create account') : tr('Anmelden', 'Sign in');
      msg('');
    }

    tabLogin.onclick = () => setMode('login');
    tabReg.onclick = () => setMode('register');

    form.onsubmit = async (e) => {
      e.preventDefault();
      submitBtn.disabled = true;
      msg('');
      try {
        if (mode === 'register') {
          saved(await api('register', {
            name: nameField.input.value.trim(),
            email: emailField.input.value.trim(),
            password: passField.input.value
          }));
        } else {
          saved(await api('login', {
            email: emailField.input.value.trim(),
            password: passField.input.value
          }));
        }
        home();
      } catch (err) {
        msg(err.message, true);
      } finally {
        submitBtn.disabled = false;
      }
    };

    const footer = el('div', null, p, 'w20-footer');
    btn(tr('Leaderboard ansehen', 'View leaderboard'), leaderboard, footer, 'w20-btn w20-secondary w20-full');

    const adminDetails = el('details', null, footer, 'w20-details');
    el('summary', tr('Ersteinrichtung Administrator', 'Administrator initial setup'), adminDetails);
    const adminBody = el('div', null, adminDetails, 'w20-details-body');
    const keyField = field(adminBody, tr('Ground-Control-Admin-Schlüssel', 'Ground Control admin key'), {
      type: 'password',
      placeholder: '••••••••••••'
    });
    btn(tr('Admin einmalig einrichten', 'Set up admin once'), async () => {
      saved(await api('bootstrap', {
        name: nameField.input.value.trim(),
        email: emailField.input.value.trim(),
        password: passField.input.value,
        adminKey: keyField.input.value
      }));
      home();
    }, adminBody, 'w20-btn w20-secondary w20-full');

    adminDetails.addEventListener('toggle', () => {
      if (adminDetails.open && mode !== 'register') setMode('register');
    });

    setMode(initialMode);
  }

  function home() {
    if (!user) return login();
    const p = page(user.name, { eyebrow: tr('PILOTENKONTO', 'PILOT ACCOUNT'), size: 'compact' });

    const profileCard = el('div', null, p, 'w20-profile-card');
    const badge = el('div', null, profileCard, 'w20-avatar');
    if (user.design) {
      decorate(badge, user.design);
    } else {
      badge.innerHTML = ICON_PILOT;
    }
    const meta = el('div', null, profileCard, 'w20-profile-meta');
    el('strong', user.name, meta);
    el('span', user.role === 'admin' ? tr('Administrator', 'Administrator') : tr('Spielerkonto', 'Player account'), meta, 'w20-muted');

    const grid = el('div', null, p, 'w20-action-grid');
    btn(tr('Flugzeugdesign', 'Aircraft livery'), design, grid, 'w20-btn w20-tile');
    btn(tr('Fragenfortschritt', 'Question progress'), history, grid, 'w20-btn w20-tile');
    btn(tr('Leaderboard', 'Leaderboard'), leaderboard, grid, 'w20-btn w20-tile');
    btn(tr('Passwort ändern', 'Change password'), changePassword, grid, 'w20-btn w20-tile');

    if (user.role === 'admin') {
      const adminSec = el('div', null, p, 'w20-section');
      el('div', tr('ADMINISTRATION', 'ADMINISTRATION'), adminSec, 'w20-section-label');
      const adminGrid = el('div', null, adminSec, 'w20-action-grid');
      if (activeQuestion) btn(tr('Aktuelle Frage', 'Current question'), questionDetail, adminGrid, 'w20-btn w20-tile');
      btn(tr('Papierkorb', 'Trash'), trashList, adminGrid, 'w20-btn w20-tile');
      btn(tr('Benutzerverwaltung', 'User management'), users, adminGrid, 'w20-btn w20-tile');
      const a = el('a', tr('Ground Control ↗', 'Ground Control ↗'), adminGrid, 'w20-btn w20-tile w20-link-tile');
      a.href = base.replace('/api/account', '/admin');
      a.target = '_blank';
      a.rel = 'noopener';
    }

    const footer = el('div', null, p, 'w20-footer');
    btn(tr('Abmelden', 'Sign out'), async () => {
      await api('logout');
      logout();
      login();
    }, footer, 'w20-btn w20-danger w20-full');
  }

  function changePassword() {
    const p = page(tr('Passwort ändern', 'Change password'), { onBack: home, size: 'compact' });
    const form = el('form', null, p, 'w20-form');
    const oldF = field(form, tr('Altes Passwort', 'Current password'), { type: 'password', autocomplete: 'current-password', required: true });
    const newF = field(form, tr('Neues Passwort', 'New password'), {
      type: 'password',
      autocomplete: 'new-password',
      hint: tr('mind. 12 Zeichen', 'min. 12 chars'),
      required: true
    });
    const saveBtn = el('button', tr('Passwort speichern', 'Save password'), form, 'w20-btn w20-primary');
    saveBtn.type = 'submit';
    form.onsubmit = async (e) => {
      e.preventDefault();
      saveBtn.disabled = true;
      msg('');
      try {
        saved(await api('changePassword', { oldPassword: oldF.input.value, password: newF.input.value }));
        home();
      } catch (err) {
        msg(err.message, true);
      } finally {
        saveBtn.disabled = false;
      }
    };
  }

  async function design() {
    const p = page(tr('Flugzeugdesign', 'Aircraft livery'), { onBack: () => { setDesign(user.design); home(); }, size: 'medium' });

    const stage = el('div', null, p, 'w20-canvas-stage');
    const canvas = el('canvas', null, stage);
    canvas.width = 220;
    canvas.height = 100;
    canvas.style.imageRendering = 'pixelated';
    const g = canvas.getContext('2d');
    function preview() {
      g.clearRect(0, 0, 220, 100);
      g.fillStyle = '#dce4e9';
      g.beginPath(); g.moveTo(10, 79); g.lineTo(200, 72); g.lineTo(197, 85); g.lineTo(20, 88); g.fill();
      g.beginPath(); g.moveTo(20, 78); g.lineTo(25, 10); g.lineTo(70, 13); g.lineTo(95, 78); g.fill();
      if (img) {
        g.imageSmoothingEnabled = false;
        const k = Math.min(43 / img.width, 43 / img.height);
        g.drawImage(img, 30 + (43 - img.width * k) / 2, 23 + (43 - img.height * k) / 2, img.width * k, img.height * k);
      }
    }
    const interval = setInterval(() => {
      if (!canvas.isConnected || !dialog.open) { clearInterval(interval); return; }
      preview();
    }, 150);

    const selWrap = el('label', null, p, 'w20-field');
    el('span', tr('Symbol oder Flagge', 'Symbol or flag'), el('span', null, selWrap, 'w20-field-head'), 'w20-field-label');
    const sel = el('select', null, selWrap);
    sel.add(new Option(tr('Kein Symbol', 'No symbol'), ''));
    const locale = window.gameLanguage?.() === 'en' ? 'en' : 'de';
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    for (const f of [...(window.W20_FLAGS || [])].sort((a, b) => names.of(a.toUpperCase()).localeCompare(names.of(b.toUpperCase()), locale))) {
      sel.add(new Option(names.of(f.toUpperCase()), 'flag:' + f));
    }
    const icons = locale === 'en'
      ? { star: 'Star', mountain: 'Mountain', bird: 'Bird', heart: 'Heart', moon: 'Moon', sun: 'Sun', bolt: 'Bolt', tree: 'Tree' }
      : { star: 'Stern', mountain: 'Berg', bird: 'Vogel', heart: 'Herz', moon: 'Mond', sun: 'Sonne', bolt: 'Blitz', tree: 'Baum' };
    for (const [v, n] of Object.entries(icons)) sel.add(new Option(n, 'icon:' + v));
    sel.value = currentDesign.startsWith('pixels:') ? '' : currentDesign;
    sel.onchange = () => { setDesign(sel.value); preview(); };

    const fileF = field(p, tr('Eigenes Bild hochladen', 'Upload custom image'), {
      type: 'file',
      hint: 'PNG / JPEG / WebP · max. 2 MB'
    });
    fileF.input.accept = 'image/png,image/jpeg,image/webp';
    fileF.input.onchange = async () => {
      try {
        const f = fileF.input.files[0];
        if (!f || f.size > 2e6 || !['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) {
          throw Error(tr('Datei ungültig', 'Invalid file'));
        }
        const bitmap = await createImageBitmap(f);
        if (bitmap.width * bitmap.height > 16e6) {
          bitmap.close();
          throw Error(tr('Bild zu gross', 'Image too large'));
        }
        const c = document.createElement('canvas');
        c.width = c.height = 16;
        const x = c.getContext('2d'), k = Math.min(16 / bitmap.width, 16 / bitmap.height);
        x.drawImage(bitmap, (16 - bitmap.width * k) / 2, (16 - bitmap.height * k) / 2, bitmap.width * k, bitmap.height * k);
        bitmap.close();
        const a = x.getImageData(0, 0, 16, 16).data;
        setDesign('pixels:' + Array.from(a, v => v.toString(16).padStart(2, '0')).join(''));
        preview();
      } catch (e) {
        msg(e.message, true);
      }
    };

    const actions = el('div', null, p, 'w20-row');
    btn(tr('Abbrechen', 'Cancel'), () => { setDesign(user.design); home(); }, actions, 'w20-btn w20-secondary');
    btn(tr('Speichern', 'Save'), async () => {
      const d = await api('design', { design: currentDesign });
      user = d.user;
      msg(tr('Design gespeichert.', 'Design saved.'));
    }, actions, 'w20-btn w20-primary');
    preview();
  }

  function table(p, heads, rows) {
    const wrap = el('div', null, p, 'w20-table-wrap');
    const t = el('table', null, wrap);
    const h = el('tr', null, el('thead', null, t));
    heads.forEach(x => el('th', x, h));
    const b = el('tbody', null, t);
    if (!rows.length) {
      const trEl = el('tr', null, b);
      const td = el('td', tr('Keine Einträge vorhanden.', 'No entries yet.'), trEl, 'w20-empty');
      td.colSpan = heads.length;
      return t;
    }
    for (const r of rows) {
      const trEl = el('tr', null, b);
      for (const x of r) {
        const c = el('td', null, trEl);
        if (x instanceof Node) c.append(x);
        else c.textContent = String(x ?? '');
      }
    }
    return t;
  }

  async function history() {
    const p = page(tr('Fragenfortschritt', 'Question progress'), { onBack: home, size: 'wide' });
    const loading = el('p', tr('Lade Statistik …', 'Loading statistics …'), p, 'w20-muted');
    const d = await api('history');
    loading.remove();
    const stats = el('div', null, p, 'w20-stats-strip');
    stats.innerHTML = `<span>${tr('Partien', 'Games')}: <strong>${d.stats.games}</strong></span><span aria-hidden="true">·</span><span>${tr('Rekord', 'Best')}: <strong>${d.stats.best}</strong></span><span aria-hidden="true">·</span><span>Gold: <strong>${d.stats.gold}</strong></span>`;
    table(p, [tr('Thema', 'Topic'), tr('Gesehen', 'Seen'), tr('Zyklus', 'Cycle')], d.topics.map(r => {
      const b = btn('Reset', async () => {
        if (confirm(r.topic + ' ' + tr('zurücksetzen?', 'reset?'))) {
          await api('reset', { topic: r.topic });
          history();
        }
      }, null, 'w20-btn w20-secondary w20-btn-sm');
      return [r.topic, `${r.seen}/${r.total}`, b];
    }));
  }

  async function leaderboard() {
    const p = page(tr('Leaderboard', 'Leaderboard'), {
      eyebrow: tr('NORMALE SPIELE', 'STANDARD GAMES'),
      onBack: user ? home : () => login(),
      size: 'wide'
    });
    el('p', tr('Normale Spielresultate, nicht manipulationssicher. Keine separate Wettbewerbsart.', 'Standard game results, not tamper-proof. Not a separate competition mode.'), p, 'w20-note');

    const toolbar = el('div', null, p, 'w20-toolbar');
    const n = el('select', null, toolbar);
    const period = el('select', null, toolbar);
    [5, 10, 15, 20].forEach(x => n.add(new Option(x + ' ' + tr('Runden', 'Rounds'), x)));
    n.value = '10';
    const periods = window.gameLanguage?.() === 'en'
      ? { day: '24 Hours', week: '7 Days', month: '30 Days', all: 'All time' }
      : { day: '24 Stunden', week: '7 Tage', month: '30 Tage', all: 'Gesamt' };
    for (const [v, l] of Object.entries(periods)) period.add(new Option(l, v));
    period.value = 'all';

    const out = el('div', null, p);
    async function load() {
      out.replaceChildren(el('p', tr('Lade Rangliste …', 'Loading leaderboard …'), null, 'w20-muted'));
      const d = await api('leaderboard', { rounds: +n.value, period: period.value });
      out.replaceChildren();
      table(out, [tr('Rang', 'Rank'), tr('Pilot', 'Pilot'), tr('Punkte', 'Points'), 'Gold'], d.items.map((r, i) => {
        const x = el('span', null, null, 'w20-pilot-cell');
        if (r.design && r.design.startsWith('flag:')) {
          const im = el('img', null, x);
          im.src = 'flags/' + r.design.slice(5) + '.png';
          im.width = 22;
          im.alt = '';
        }
        el('span', r.name, x);
        return [i + 1, x, r.total, r.gold];
      }));
    }
    n.onchange = period.onchange = () => load().catch(e => msg(e.message, true));
    await load();
  }

  async function trashList() {
    const p = page(tr('Papierkorb', 'Trash'), { onBack: home, size: 'wide' });
    const d = await api('trashList');
    table(p, ['ID', tr('Frage', 'Question'), tr('Aktion', 'Action')], d.items.map(q => [q.id, q.de, tr('Wiederherstellung in Ground Control', 'Restore in Ground Control')]));
  }

  async function users() {
    const p = page(tr('Benutzerverwaltung', 'User management'), { onBack: home, size: 'wide' });
    const d = await api('users');
    table(p, ['Name', 'E-Mail', 'Status', tr('Aktionen', 'Actions')], d.users.map(u => {
      const b = el('div', null, null, 'w20-inline-actions');
      if (u.role !== 'admin') {
        btn(u.disabled ? tr('Entsperren', 'Unblock') : tr('Sperren', 'Block'), async () => {
          await api('userControl', { id: u.id, action: u.disabled ? 'enable' : 'disable' });
          users();
        }, b, 'w20-btn w20-secondary w20-btn-sm');
        btn(tr('Symbol entfernen', 'Clear symbol'), () => api('userControl', { id: u.id, action: 'clearDesign' }), b, 'w20-btn w20-secondary w20-btn-sm');
        btn(tr('Passwort', 'Password'), async () => {
          const pass = prompt(tr('Neues temporäres Passwort (min. 12 Zeichen)', 'New temporary password (min. 12 chars)'));
          if (pass) await api('userControl', { id: u.id, action: 'password', password: pass });
        }, b, 'w20-btn w20-secondary w20-btn-sm');
      }
      return [u.name, u.email, u.disabled ? tr('gesperrt', 'blocked') : u.role, b];
    }));
  }

  async function questionDetail() {
    const qid = activeQuestion;
    const p = page(tr('Frage #', 'Question #') + qid, { onBack: home, size: 'wide' });
    const data = await api('question', { q: qid });
    const de = field(p, tr('Deutsch', 'German'));
    const en = field(p, tr('Englisch', 'English'));
    de.input.value = data.question.de;
    en.input.value = data.question.en;
    de.input.readOnly = en.input.readOnly = true;
    el('p', tr('Bearbeitung in Ground Control.', 'Edit in Ground Control.'), p, 'w20-note');
    table(p, [tr('Deutsch', 'German'), tr('Englisch', 'English'), tr('Synonyme', 'Aliases'), tr('Anteil (%)', 'Share (%)'), tr('Punkte', 'Points')],
      data.prepared.map(a => [a.de, a.en, a.aliases.join(', '), a.choice_pct, a.score]));
  }

  function decorate(node, d) {
    if (!node || typeof d !== 'string') return;
    if (/^flag:[a-z]{2}$/.test(d)) {
      const im = document.createElement('img');
      im.src = 'flags/' + d.slice(5) + '.png';
      im.alt = '';
      im.width = 21;
      im.style.cssText = 'vertical-align:middle;image-rendering:pixelated;margin-right:5px';
      node.prepend(im);
    } else if (/^pixels:(?:[0-9a-f]{8}){256}$/.test(d)) {
      const c = document.createElement('canvas');
      c.width = c.height = 16;
      c.style.cssText = 'width:21px;height:21px;vertical-align:middle;image-rendering:pixelated;margin-right:5px';
      c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.slice(7).match(/../g).map(a => parseInt(a, 16))), 16, 16), 0, 0);
      node.prepend(c);
    } else if (d.startsWith('icon:')) {
      const n = document.createElement('span');
      n.textContent = ({ star: '★', mountain: '▲', bird: '✦', heart: '♥', moon: '☾', sun: '☀', bolt: 'ϟ', tree: '♠' })[d.slice(5)] || '';
      node.prepend(n);
    }
  }

  function question(q) { activeQuestion = q?.id || null; update(); }

  window.W20 = {
    api,
    openHistory: async () => {
      if (token && !user) {
        const p = page(tr('Fragenfortschritt', 'Question progress'), { size: 'wide' });
        el('p', tr('Konto wird geladen …', 'Loading account …'), p, 'w20-muted');
        openDialog();
        try { saved(await api('me')); } catch (e) { login(); msg(e.message, true); return; }
      }
      if (user) {
        openDialog();
        try { await history(); } catch (e) { msg(e.message, true); }
      } else {
        login();
        openDialog();
      }
    },
    profile: () => user,
    token: () => token,
    question,
    decal,
    decorate,
    design: () => currentDesign,
    seen: q => { if (user && q?.id) api('seen', { q: q.id }).catch(() => {}); }
  };

  function init() {
    const css = el('style', null, document.head);
    css.textContent = `
#w20Trash{position:fixed;z-index:74;right:112px;top:10px;padding:8px 12px;font:13px var(--pixel,monospace);background:#662e39;color:#e3f4ff;border:1px solid #55778e;border-radius:0;max-width:calc(100vw - 124px)}
#w20Trash[hidden]{display:none!important}
#w20Account{position:relative}
#w20Account svg{width:24px;height:24px;display:block}
#w20Account[data-role=player]::after,#w20Account[data-role=admin]::after{content:"";position:absolute;bottom:3px;right:3px;width:5px;height:5px;background:#74d6a2;box-shadow:0 0 0 1px #102a3c}
#w20Account[data-role=admin]::after{background:#f2c66c}
@keyframes w20DialogIn{from{opacity:0;transform:translateY(-8px) scale(.975)}to{opacity:1;transform:none}}
@keyframes w20DialogOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-6px) scale(.98)}}
@keyframes w20BackdropIn{from{opacity:0}to{opacity:1}}
@keyframes w20BackdropOut{from{opacity:1}to{opacity:0}}
@keyframes w20BodyIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
#w20Dialog{z-index:10002;margin:auto;padding:0;width:min(440px,92vw);max-height:86dvh;overflow:auto;background:#102437;color:#eef5fa;border:1px solid rgba(202,226,240,.44);border-top:2px solid #b8d6e6;border-radius:0;font:14px/1.5 var(--pixel,KrillionPixel,monospace);box-sizing:border-box}
#w20Dialog[data-size=medium]{width:min(500px,92vw)}
#w20Dialog[data-size=wide]{width:min(720px,94vw)}
#w20Dialog[open]{animation:w20DialogIn .22s cubic-bezier(.16,1,.3,1)}
#w20Dialog.w20-closing{animation:w20DialogOut .15s ease-in forwards;pointer-events:none}
#w20Dialog::backdrop{background:rgba(6,15,24,.68);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
#w20Dialog[open]::backdrop{animation:w20BackdropIn .2s ease-out}
#w20Dialog.w20-closing::backdrop{animation:w20BackdropOut .15s ease-in forwards}
#w20Dialog *,#w20Dialog *::before,#w20Dialog *::after{box-sizing:border-box}
#w20Dialog .w20-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid rgba(186,214,232,.24)}
#w20Dialog .w20-head-left{display:flex;align-items:center;gap:10px;min-width:0}
#w20Dialog .w20-title-wrap{min-width:0}
#w20Dialog .w20-eyebrow{display:block;font-size:10px;letter-spacing:.14em;color:#b8d6e6;margin-bottom:2px}
#w20Dialog .w20-head h2{margin:0;font-size:16px;line-height:1.25;letter-spacing:.04em;color:#f8fcff;overflow-wrap:anywhere}
#w20Dialog .w20-icon-btn{width:34px;height:34px;min-height:34px;padding:0;margin:0;flex:none;display:grid;place-items:center;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
#w20Dialog .w20-body{padding:20px;display:flex;flex-direction:column;gap:16px;animation:w20BodyIn .18s ease-out}
#w20Dialog .w20-status{margin:0;padding:10px 12px;font-size:12px;line-height:1.45;border:1px solid rgba(186,214,232,.32);background:rgba(18,32,45,.78)}
#w20Dialog .w20-status:empty{display:none}
#w20Dialog .w20-status[data-tone=error]{border-color:rgba(240,132,146,.55);color:#ffd5db;background:rgba(92,34,44,.45)}
#w20Dialog .w20-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:rgba(18,32,45,.72);border:1px solid rgba(186,214,232,.26)}
#w20Dialog .w20-tab{margin:0;min-height:36px;padding:7px 12px;font-size:12px;letter-spacing:.05em;border:1px solid transparent;background:transparent;color:#bdd2e0;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
#w20Dialog .w20-tab.active{background:rgba(56,92,118,.82);border-color:#b8d6e6;color:#f8fcff}
#w20Dialog .w20-form{display:flex;flex-direction:column;gap:14px;margin:0}
#w20Dialog .w20-field{display:flex;flex-direction:column;gap:6px;margin:0;width:100%}
#w20Dialog .w20-field[hidden]{display:none!important}
#w20Dialog .w20-field-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
#w20Dialog .w20-field-label{font-size:11px;letter-spacing:.06em;color:#bdd2e0}
#w20Dialog .w20-field-hint{font-size:10px;color:#9dbcca;opacity:.85}
#w20Dialog input,#w20Dialog select{display:block;width:100%;min-height:42px;margin:0;padding:9px 12px;font:inherit;font-size:13px;transition:border-color .15s ease,background .15s ease}
#w20Dialog input[type=file]{padding:8px 10px;min-height:40px;font-size:12px}
#w20Dialog .w20-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin:0;min-height:42px;padding:10px 16px;font:inherit;font-size:12px;letter-spacing:.06em;text-decoration:none;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
#w20Dialog .w20-btn:disabled{opacity:.5;cursor:default}
#w20Dialog .w20-btn-sm{min-height:32px;padding:5px 10px;font-size:11px}
#w20Dialog .w20-full{width:100%}
#w20Dialog .w20-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#w20Dialog .w20-footer{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid rgba(186,214,232,.22)}
#w20Dialog .w20-details{border:1px solid rgba(186,214,232,.2);background:rgba(18,32,45,.45)}
#w20Dialog .w20-details summary{padding:10px 12px;font-size:11px;letter-spacing:.04em;color:#bdd2e0;cursor:pointer;user-select:none;list-style:none;display:flex;align-items:center;justify-content:space-between;transition:background .15s ease,color .15s ease}
#w20Dialog .w20-details summary:hover{background:rgba(44,69,90,.35);color:#f8fcff}
#w20Dialog .w20-details summary::-webkit-details-marker{display:none}
#w20Dialog .w20-details summary::after{content:"+";font-size:14px;opacity:.75}
#w20Dialog .w20-details[open] summary::after{content:"−"}
#w20Dialog .w20-details-body{padding:0 12px 12px;display:flex;flex-direction:column;gap:10px;border-top:1px solid rgba(186,214,232,.16);padding-top:12px}
#w20Dialog .w20-profile-card{display:flex;align-items:center;gap:14px;padding:14px;background:rgba(18,32,45,.64);border:1px solid rgba(186,214,232,.24)}
#w20Dialog .w20-avatar{width:44px;height:44px;flex:none;display:grid;place-items:center;background:rgba(44,69,90,.65);border:1px solid rgba(186,214,232,.32)}
#w20Dialog .w20-avatar img,#w20Dialog .w20-avatar canvas{margin:0!important}
#w20Dialog .w20-profile-meta{display:flex;flex-direction:column;gap:2px;min-width:0}
#w20Dialog .w20-profile-meta strong{font-size:15px;color:#f8fcff;overflow-wrap:anywhere}
#w20Dialog .w20-muted{font-size:12px;color:#bdd2e0;margin:0}
#w20Dialog .w20-note{font-size:12px;line-height:1.5;color:#bdd2e0;margin:0}
#w20Dialog .w20-action-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#w20Dialog .w20-tile{min-height:46px;padding:10px 12px;text-align:center}
#w20Dialog .w20-section{display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid rgba(186,214,232,.2)}
#w20Dialog .w20-section-label{font-size:10px;letter-spacing:.12em;color:#b8d6e6}
#w20Dialog .w20-canvas-stage{display:grid;place-items:center;padding:14px;background:rgba(18,32,45,.72);border:1px solid rgba(186,214,232,.24)}
#w20Dialog canvas{display:block;background:transparent;margin:0}
#w20Dialog .w20-toolbar{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#w20Dialog .w20-stats-strip{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:#bdd2e0;font-variant-numeric:tabular-nums}
#w20Dialog .w20-stats-strip strong{color:#f8fcff}
#w20Dialog .w20-table-wrap{overflow-x:auto;border:1px solid rgba(186,214,232,.22)}
#w20Dialog table{width:100%;border-collapse:collapse;margin:0;font-size:12px;font-variant-numeric:tabular-nums}
#w20Dialog th{padding:9px 10px;text-align:left;font-size:11px;letter-spacing:.06em;color:#b8d6e6;background:rgba(18,32,45,.78);border-bottom:1px solid rgba(186,214,232,.26)}
#w20Dialog td{padding:8px 10px;text-align:left;border-bottom:1px solid rgba(186,214,232,.16);vertical-align:middle}
#w20Dialog tbody tr:last-child td{border-bottom:0}
#w20Dialog tbody tr:hover td{background:rgba(44,69,90,.35)}
#w20Dialog .w20-empty{text-align:center;padding:18px 12px;color:#bdd2e0}
#w20Dialog .w20-pilot-cell{display:inline-flex;align-items:center;gap:7px}
#w20Dialog .w20-pilot-cell img{image-rendering:pixelated;display:block}
#w20Dialog .w20-inline-actions{display:flex;flex-wrap:wrap;gap:6px}
@media(max-width:480px){#w20Dialog .w20-action-grid,#w20Dialog .w20-toolbar{grid-template-columns:1fr}#w20Dialog .w20-body{padding:16px}#w20Dialog .w20-head{padding:14px 16px}}
@media(prefers-reduced-motion:reduce){#w20Dialog[open],#w20Dialog.w20-closing,#w20Dialog[open]::backdrop,#w20Dialog.w20-closing::backdrop,#w20Dialog .w20-body{animation:none!important}}
`;

    dialog = el('dialog', null, document.body);
    dialog.id = 'w20Dialog';
    dialog.addEventListener('close', () => {
      dialog.classList.remove('w20-closing');
      setDesign(user?.design || '');
    });
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDialog();
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDialog();
    });

    const menu = document.getElementById('v17-menu');
    const b = btn('Pilot / Login', async () => {
      if (token && !user) {
        const p = page(tr('Pilotenkonto', 'Pilot Account'), { eyebrow: 'WINDILLION', size: 'compact' });
        el('p', tr('Konto wird geladen …', 'Loading account …'), p, 'w20-muted');
        openDialog();
        try { saved(await api('me')); } catch (e) { login(); msg(e.message, true); return; }
        home();
      } else {
        home();
        openDialog();
      }
    }, menu || document.body);
    if (menu && document.getElementById('exit-toggle')) menu.insertBefore(b, document.getElementById('exit-toggle'));
    b.id = 'w20Account';
    b.className = 'icon-btn';
    b.innerHTML = ICON_PILOT;
    update();

    const t = btn(tr('Frage in Papierkorb', 'Move question to trash'), async () => {
      if (!activeQuestion || !confirm(tr('Frage #', 'Move question #') + activeQuestion + tr(' in Papierkorb verschieben?', ' to trash?'))) return;
      await api('trash', { q: activeQuestion });
      t.textContent = tr('Entfernt', 'Removed');
      setTimeout(() => { t.textContent = tr('Frage in Papierkorb', 'Move question to trash'); }, 1800);
    }, document.body);
    t.id = 'w20Trash';
    t.hidden = true;
    if (token) api('me').then(saved).catch(() => {});
  }

  if (!new URLSearchParams(location.search).has('viewer')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
