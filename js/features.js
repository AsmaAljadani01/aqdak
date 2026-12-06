/* ميزات مشتركة: الوضع الداكن، مؤشر المخاطر، الخط الزمني، عرض العقد جنب الشرح،
   صيغة السؤال الجاهزة، وتصدير الملخص PDF */
(function (AQ) {
  const { h } = AQ;
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== الوضع الداكن ===== */
  const TKEY = 'aqdak:theme';
  const read = () => { try { return localStorage.getItem(TKEY); } catch (e) { return null; } };
  function apply(t) {
    document.documentElement.dataset.theme = t;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#0F1413' : '#F6F5F0');
  }
  AQ.theme = {
    get: () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
    // الافتراضي دائمًا فاتح، والداكن فقط لو المستخدم اختاره بنفسه
    init() { apply(read() === 'dark' ? 'dark' : 'light'); },
    toggle() {
      const n = AQ.theme.get() === 'dark' ? 'light' : 'dark';
      apply(n);
      try { localStorage.setItem(TKEY, n); } catch (e) { /* عادي */ }
      document.querySelectorAll('[data-theme-btn]').forEach(paint);
    },
  };
  function paint(b) {
    const dark = AQ.theme.get() === 'dark';
    b.setAttribute('aria-label', dark ? 'الوضع الفاتح' : 'الوضع الداكن');
    b.title = dark ? 'الوضع الفاتح' : 'الوضع الداكن';
    b.replaceChildren(AQ.icon(dark ? 'sun' : 'moon', 20));
  }
  AQ.themeButton = (cls) => {
    const b = h('button', { type: 'button', class: cls, 'data-theme-btn': '', onclick: () => AQ.theme.toggle() });
    paint(b);
    return b;
  };

  /* ===== عدّاد يزيد من صفر ===== */
  AQ.countUp = (el, to) => {
    if (reduced() || !to) { el.textContent = to; return; }
    let t0;
    el.textContent = 0;
    const step = (t) => {
      t0 = t0 || t;
      const p = Math.min(1, (t - t0) / 700);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ===== مؤشر المخاطر =====
     تقدير بسيط مبني على عدد البنود اللي علّمناها «انتبه»، مو حكم قانوني. */
  AQ.risk = (c) => {
    const a = c.analysis;
    const total = a.clauses.length;
    const flagged = a.clauses.filter((x) => x.caution);
    const n = flagged.length;
    const level = n === 0 ? 0 : n <= 3 ? 1 : 2;
    const unsigned = c.status === 'unsigned';
    const label = [
      'ما لقينا بنود تستاهل سؤال',
      'فيه نقاط تستاهل سؤال',
      unsigned ? 'راجع قبل التوقيع' : 'راجع بنودك المهمة',
    ][level];
    return { n, total, level, label, flagged };
  };

  AQ.riskCard = (c) => {
    const r = AQ.risk(c);
    const next = AQ.nextDate(c);
    const unsigned = c.status === 'unsigned';
    const num = h('span', { class: 'stat-num' }, String(r.n));
    AQ.countUp(num, r.n);

    const stat = (value, label) => h('div', { class: 'stat' }, value, h('span', { class: 'stat-label' }, label));
    const stats = [
      stat(h('span', { class: 'stat-main' }, num, h('small', {}, ` من ${r.total}`)), 'بنود تحتاج انتباه'),
      unsigned
        ? stat(h('span', { class: 'stat-main' }, String(AQ.remainingActions(c)), h('small', {}, ` من ${c.analysis.actions.length}`)), 'إجراءات متبقية')
        : stat(h('span', { class: 'stat-main' }, String(c.analysis.obligations.me.length)), 'التزامات عليك'),
      stat(h('span', { class: 'stat-main stat-date' }, next ? AQ.formatDate(next.iso) : 'ما فيه موعد جاي'), next ? 'أقرب موعد · ' + AQ.relativeLabel(next.iso) : 'أقرب موعد'),
    ];

    return h('section', { class: 'risk lv' + r.level, 'aria-label': 'مؤشر العقد' },
      h('div', { class: 'risk-main' },
        h('span', { class: 'risk-kicker' }, 'نظرة سريعة على العقد'),
        h('h2', { class: 'risk-label' }, r.label),
        h('div', { class: 'meter', role: 'img', 'aria-label': `مستوى الانتباه ${r.level + 1} من 3` },
          [0, 1, 2].map((i) => h('span', { class: 'meter-bit' + (i <= r.level ? ' on' : '') }))),
        r.flagged.length ? h('p', { class: 'risk-flags' }, 'ركّز على: ' + r.flagged.map((x) => x.title).join('، ')) : null,
        h('p', { class: 'risk-note' }, 'تقدير مبني على عدد البنود اللي تحتاج سؤال، وهو مو حكم قانوني.')),
      h('div', { class: 'risk-stats' }, stats));
  };

  /* ===== الخط الزمني للمواعيد ===== */
  AQ.timeline = (dates) => {
    const ds = [...dates].sort((a, b) => (a.iso < b.iso ? -1 : 1));
    const n = ds.length;
    const days = ds.map((d) => AQ.daysUntil(d.iso));
    let pos = 0;
    if (days[n - 1] <= 0) pos = 1;
    else if (days[0] <= 0) {
      for (let i = 0; i < n - 1; i++) {
        if (days[i] <= 0 && days[i + 1] > 0) { pos = (i + (-days[i]) / (days[i + 1] - days[i])) / (n - 1); break; }
      }
    }
    const nextIdx = days.findIndex((d) => d >= 0);
    const items = ds.map((d, i) => h('li', { class: 'tl-item' + (days[i] < 0 ? ' past' : '') + (i === nextIdx ? ' next' : '') },
      h('span', { class: 'tl-dot', 'aria-hidden': 'true' }),
      h('div', { class: 'tl-body' },
        h('span', { class: 'tl-date' }, AQ.formatDate(d.iso)),
        h('span', { class: 'tl-text' }, d.text),
        h('span', { class: 'tl-rel' }, days[i] < 0 ? 'مضى' : AQ.relativeLabel(d.iso)))));
    const today = days[n - 1] < 0 ? null : h('span', { class: 'tl-today', 'aria-hidden': 'true' }, 'اليوم');
    return h('div', { class: 'tl', role: 'group', 'aria-label': 'الخط الزمني للمواعيد' },
      h('ol', { class: 'tl-list', style: `--n:${n};--p:${pos.toFixed(4)}` }, today, items));
  };

  /* ===== عرض العقد الأصلي جنب الشرح (اللابتوب) ===== */
  AQ.viewer = null;
  AQ.docPane = (c) => {
    const a = c.analysis;
    const refs = [
      ...a.clauses.map((x) => x.src), ...a.obligations.me.map((x) => x.src),
      ...a.obligations.other.map((x) => x.src), ...a.dates.map((x) => x.src),
    ];
    const pages = {};
    refs.forEach((r) => {
      const list = (pages[r.page] = pages[r.page] || []);
      if (!list.includes(r.quote)) list.push(r.quote);
    });
    const nums = Object.keys(pages).map(Number).sort((x, y) => x - y);
    const last = nums[nums.length - 1];
    const title = c.type === 'rental' ? 'عقد إيجار' : 'عقد عمل';

    const scroll = h('div', { class: 'docscroll', tabindex: '0', 'aria-label': 'مقاطع النص الأصلي' },
      nums.map((pn) => h('section', { class: 'docpage' },
        h('div', { class: 'docpage-head' }, h('span', {}, title), h('span', {}, `ص ${pn} من ${last}`)),
        pages[pn].map((q) => h('p', { class: 'docp', 'data-q': q }, q)))));
    const pill = h('span', { class: 'docpill' }, 'ص ' + nums[0]);

    const el = h('aside', { class: 'docpane', 'aria-label': 'النص الأصلي للعقد' },
      h('div', { class: 'dochead' }, h('strong', {}, 'النص الأصلي'), pill),
      h('p', { class: 'dochint' }, 'اضغط «عرض النص الأصلي» تحت أي بند وننقلك لمكانه هنا ونظلّله.'),
      scroll,
      h('p', { class: 'docnote' }, `المقاطع المستخرجة من «${c.fileName || 'العقد'}»`));

    AQ.viewer = {
      el,
      active: () => window.matchMedia('(min-width: 1100px)').matches && el.isConnected,
      show(ref) {
        const p = [...scroll.querySelectorAll('.docp')].find((x) => x.dataset.q === ref.quote);
        if (!p) return;
        scroll.querySelectorAll('.docp.on').forEach((x) => x.classList.remove('on'));
        p.classList.add('on');
        pill.textContent = 'ص ' + ref.page;
        scroll.scrollTo({ top: Math.max(0, p.offsetTop - 70), behavior: reduced() ? 'auto' : 'smooth' });
      },
    };
    return el;
  };

  /* ===== صيغة جاهزة للسؤال ===== */
  AQ.askDialog = (c, cl, text) => {
    let close;
    const area = h('textarea', { class: 'ask-text', rows: '7', 'aria-label': 'نص الرسالة' });
    area.value = text;
    const wa = h('a', { class: 'btn btn-secondary', target: '_blank', rel: 'noopener', href: 'https://wa.me/?text=' + encodeURIComponent(text) }, 'افتحها في واتساب');
    area.addEventListener('input', () => { wa.href = 'https://wa.me/?text=' + encodeURIComponent(area.value); });
    const copy = AQ.primary('انسخ الرسالة', async () => {
      try { await navigator.clipboard.writeText(area.value); }
      catch (e) { area.select(); try { document.execCommand('copy'); } catch (e2) { /* ما انسخت */ } }
      AQ.toast('نسخنا الرسالة');
    }, { icon: 'copy' });
    close = AQ.openDialog({
      sheet: true,
      title: 'اسأل عن «' + cl.title + '»',
      body: h('div', { class: 'stack-sm' },
        h('p', { class: 'dialog-text' }, `صيغة مهذبة جاهزة ترسلها لـ${c.analysis ? c.analysis.otherParty : 'الطرف الثاني'}. عدّلها على كيفك قبل ما ترسلها.`),
        area),
      actions: [copy, wa, AQ.textBtn('إغلاق', () => close())],
    });
  };

  /* ===== تصدير الملخص PDF (طباعة المتصفح ← حفظ كـ PDF) ===== */
  AQ.exportPdf = (c) => {
    let el = document.getElementById('print-sheet');
    if (!el) { el = h('div', { id: 'print-sheet', dir: 'rtl' }); document.body.append(el); }
    const a = c.analysis;
    const r = AQ.risk(c);
    // replaceChildren ما تفرد المصفوفات (تطلع [object HTMLDivElement])، فنفردها بأنفسنا
    el.replaceChildren(...[
      h('header', { class: 'ps-head' }, h('strong', { class: 'ps-brand' }, 'عَقْدَك'), h('span', {}, 'ملخص العقد · ' + AQ.formatDate(AQ.todayISO()))),
      h('h1', {}, c.title),
      h('p', { class: 'ps-meta' }, `${AQ.TYPE_LABEL[c.type]} · ${c.status === 'signed' ? 'موقّع' : 'قبل التوقيع'} · الملف: ${c.fileName || '—'}`),
      h('p', { class: 'ps-risk' }, `التقييم العام: ${r.label} · ${r.n} من ${r.total} بنود تحتاج انتباه`),
      h('h2', {}, 'البنود'),
      a.clauses.map((cl) => h('div', { class: 'ps-item' },
        h('h3', {}, cl.title + (cl.caution ? ' · انتبه' : '')),
        h('p', {}, cl.text),
        h('p', { class: 'ps-q' }, `«${cl.src.quote}» (ص ${cl.src.page})`))),
      h('h2', {}, 'المواعيد'),
      h('ul', {}, [...a.dates].sort((x, y) => (x.iso < y.iso ? -1 : 1)).map((d) => h('li', {}, `${AQ.formatDate(d.iso)} — ${d.text}`))),
      c.status === 'unsigned' ? [h('h2', {}, 'قبل التوقيع'),
        h('ul', { class: 'ps-todo' }, a.actions.map((x) => h('li', {}, (c.doneActions.includes(x.id) ? '☑ ' : '☐ ') + x.text)))] : null,
      h('p', { class: 'ps-disc' }, AQ.DISCLAIMER),
    ].flat(Infinity).filter(Boolean));
    const old = document.title;
    document.title = c.title + ' · ملخص';
    window.addEventListener('afterprint', () => { document.title = old; }, { once: true });
    setTimeout(() => window.print(), 60);
  };
})(window.AQ);
