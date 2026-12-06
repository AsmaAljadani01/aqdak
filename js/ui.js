/* أدوات الواجهة المشتركة: بناء العناصر، الأيقونات، الأزرار، النوافذ */
(function (AQ) {
  /* ===== بناء عنصر: h('div', {class:'x', onclick: fn}, 'نص', child) ===== */
  function append(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      el.append(k.nodeType ? k : document.createTextNode(String(k)));
    }
  }
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    append(el, kids);
    return el;
  }
  AQ.h = h;

  /* ===== الأيقونات (شكل Lucide، مرسومة بخطوط) ===== */
  const PATHS = {
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    fileCheck: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m9 14.5 2 2 4-4.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M9.5 9.3a1.8 1.8 0 1 1 2.4 1.7c-.5.2-.9.6-.9 1.2"/><path d="M11 14.4h.01"/>',
    chevronRight: '<path d="m9 6 6 6-6 6" transform="matrix(-1 0 0 1 24 0)"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    bellRing: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>',
    alert: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
    fileX: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m10 12 4 4M14 12l-4 4"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3 3.5"/><path d="M6.6 6.6A15 15 0 0 0 3 12s4 6 9 6a9 9 0 0 0 3.4-.7"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    wifiOff: '<path d="M3 3l18 18"/><path d="M5 12.5a10 10 0 0 1 3-1.8"/><path d="M2 9a15 15 0 0 1 4-2.5"/><path d="M9 16a5 5 0 0 1 5-1.2"/><path d="M12 20h.01"/>',
    logout: '<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M9.6 9.4a1.6 1.6 0 1 1 2.3 1.5c-.5.3-.9.7-.9 1.2"/><path d="M11 14.6h.01"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
    download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>',
    scale: '<path d="M12 3v18M7 21h10"/><path d="M4 7h16"/><path d="m4 7-2.5 6a3 3 0 0 0 5 0z"/><path d="m20 7-2.5 6a3 3 0 0 0 5 0z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  };
  AQ.icon = function (name, size = 20, cls = '') {
    const s = document.createElement('span');
    s.className = 'ico ' + cls;
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${PATHS[name] || ''}</svg>`;
    return s;
  };

  /* ===== مكونات صغيرة ===== */
  AQ.logoMark = () => h('span', { class: 'logo-mark' }, AQ.icon('fileCheck', 18));
  AQ.logo = () => h('span', { class: 'logo' }, AQ.logoMark(), h('span', { class: 'logo-word' }, 'عَقْدَك'));

  AQ.chip = (text, tone = 'brand') => h('span', { class: 'chip chip-' + tone }, text);

  AQ.primary = (label, onclick, opts = {}) =>
    h('button', { type: 'button', class: 'btn btn-primary', onclick, disabled: opts.disabled }, opts.icon ? AQ.icon(opts.icon, 20) : null, label);
  AQ.secondary = (label, onclick, opts = {}) =>
    h('button', { type: 'button', class: 'btn btn-secondary', onclick, disabled: opts.disabled }, opts.icon ? AQ.icon(opts.icon, 20) : null, label);
  AQ.textBtn = (label, onclick, cls = '') =>
    h('button', { type: 'button', class: 'btn-text ' + cls, onclick }, label);

  AQ.backButton = (onclick, label = 'رجوع') =>
    h('button', { type: 'button', class: 'icon-btn back', onclick, 'aria-label': label }, AQ.icon('chevronRight', 22));

  AQ.disclaimer = (withLabel = true) =>
    h('p', { class: 'note' }, withLabel ? h('strong', {}, 'تنبيه: ') : null, AQ.DISCLAIMER);

  AQ.checkList = (items) =>
    h('ul', { class: 'checklist' },
      items.map((t) => h('li', {}, h('span', { class: 'tick' }, AQ.icon('check', 12)), h('span', {}, t))));

  AQ.iconTile = (name, tone = 'brand', big = false) =>
    h('span', { class: `tile tile-${tone}${big ? ' tile-big' : ''}` }, AQ.icon(name, big ? 28 : 22));

  /* هيكل الشاشة: رأس + محتوى + شريط أزرار سفلي ثابت */
  AQ.screen = ({ header, footer, cls = '' }, ...children) =>
    h('div', { class: 'screen' },
      header ? h('header', { class: 'screen-head' }, header) : null,
      h('main', { class: 'screen-body ' + cls }, children),
      footer ? h('footer', { class: 'screen-foot' }, footer) : null);

  AQ.heading = (text, cls = '') => h('h1', { class: 'h1 ' + cls, tabindex: '-1' }, text);

  /* ===== النص الأصلي ورقم الصفحة: «ص 2 · عرض النص الأصلي» ===== */
  let uid = 0;
  AQ.sourceRow = function (ref, fileName) {
    const id = 'src-' + ++uid;
    const label = h('span', {}, 'عرض النص الأصلي');
    const chev = AQ.icon('chevronDown', 16, 'src-chev');
    const btn = h('button', { type: 'button', class: 'src', 'aria-expanded': 'false', 'aria-controls': id },
      h('span', { class: 'src-page' }, `ص ${ref.page}`), '·', label, chev);
    const panel = h('blockquote', { class: 'orig', id, hidden: true },
      h('p', { class: 'quote' }, h('span', { class: 'hl-text' }, ref.quote)),
      h('span', { class: 'orig-meta' }, `من الملف${fileName ? ' «' + fileName + '»' : ''} · ص ${ref.page}`));
    btn.addEventListener('click', () => {
      // على اللابتوب مع عرض العقد جنب الشرح: ننقلك لمكان النص بدل ما نفتحه داخل البطاقة
      if (AQ.viewer && AQ.viewer.active()) { AQ.viewer.show(ref); return; }
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
      label.textContent = open ? 'عرض النص الأصلي' : 'إخفاء النص الأصلي';
    });
    return h('div', { class: 'src-wrap' }, btn, panel);
  };

  /* ===== التنبيه المؤقت ===== */
  let toastTimer;
  AQ.toast = function (msg) {
    let t = document.getElementById('toast');
    if (!t) {
      t = h('div', { id: 'toast', class: 'toast', role: 'status' });
      document.body.append(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* ===== النوافذ: dialog في النص، sheet من تحت ===== */
  AQ.openDialog = function ({ title, body, actions, sheet = false }) {
    const opener = document.activeElement;
    const titleId = 'dlg-' + ++uid;
    const overlay = h('div', { class: 'overlay' + (sheet ? ' is-sheet' : '') });
    const panel = h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('h2', { id: titleId, class: 'dialog-title' }, title),
      body, h('div', { class: 'dialog-actions' }, actions));
    overlay.append(panel);

    function close() {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      document.body.classList.remove('locked');
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const f = [...panel.querySelectorAll('button:not([disabled]),input,textarea,a[href]')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);
    document.body.classList.add('locked');
    document.body.append(overlay);
    (panel.querySelector('[data-autofocus]') || panel.querySelector('button,input'))?.focus();
    return close;
  };

  /* رسالة تأكيد بسيطة (حذف عقد، حذف حساب) */
  AQ.confirm = function ({ title, message, confirmLabel, onConfirm }) {
    let close;
    const ok = h('button', { type: 'button', class: 'btn btn-danger', onclick: () => { close(); onConfirm(); } }, confirmLabel);
    const cancel = h('button', { type: 'button', class: 'btn btn-secondary', 'data-autofocus': '', onclick: () => close() }, 'إلغاء');
    close = AQ.openDialog({ title, body: h('p', { class: 'dialog-text' }, message), actions: [ok, cancel] });
  };
})(window.AQ);

/* شعار «عَقْدَك» كزر: الأيقونة يمين الاسم. يرجّع للصفحة الرئيسية (الترحيب) */
(function (AQ) {
  const { h } = AQ;
  AQ.logoButton = function () {
    return h('button', {
      type: 'button', class: 'logo-btn', 'aria-label': 'عَقْدَك · الصفحة الرئيسية',
      onclick: () => {
        const s = AQ.nav.top();
        if (s.name === 'welcome' && s.params.mode === 'first') window.scrollTo({ top: 0, behavior: 'smooth' });
        else AQ.nav.reset([{ name: 'welcome', params: { mode: 'first' } }]);
      },
    }, AQ.logo());
  };
})(window.AQ);
