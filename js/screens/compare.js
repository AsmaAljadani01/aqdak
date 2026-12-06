/* مقارنة عقدين جنب بعض: ملخص سريع ثم جدول بنود متقابلة */
(function (AQ) {
  const { h } = AQ;

  function statusText(c) {
    if (AQ.isEnded(c)) return 'منتهي';
    return c.status === 'signed' ? 'موقّع' : 'قبل التوقيع';
  }

  // نقارن بس عقدين من نفس النوع (إيجار مع إيجار، وظيفة مع وظيفة)
  AQ.comparable = (list) => ['rental', 'job'].some((t) => list.filter((c) => c.type === t).length >= 2);

  AQ.screens.compare = function (params) {
    const list = AQ.store.contracts;
    const ofType = (t) => list.filter((c) => c.type === t);
    const TYPES = ['rental', 'job'];
    const state = { type: params.type || TYPES.find((t) => ofType(t).length >= 2) || 'rental', a: null, b: null, onlyDiff: false };
    const head = h('div', { class: 'stack-md' });
    const out = h('div', { class: 'stack-md cmp-out' });

    function resetPair() {
      const l = ofType(state.type);
      state.a = l[0] ? l[0].id : null;
      state.b = l[1] ? l[1].id : null;
    }
    resetPair();

    function typeTabs() {
      return h('div', { class: 'seg', role: 'tablist', 'aria-label': 'نوع العقد' },
        TYPES.map((t) => h('button', {
          type: 'button', role: 'tab', class: 'seg-btn', 'aria-selected': String(state.type === t),
          onclick: () => { state.type = t; resetPair(); drawHead(); draw(); },
        }, AQ.TYPE_LABEL[t] + ' ', h('span', { class: 'count' }, ofType(t).length))));
    }

    function select(key, label) {
      const l = ofType(state.type);
      const other = key === 'a' ? state.b : state.a;
      const sel = h('select', { class: 'field', id: 'cmp-' + key, 'aria-label': label },
        l.map((c) => h('option', { value: c.id, disabled: c.id === other }, c.title)));
      sel.value = state[key];
      sel.addEventListener('change', () => { state[key] = sel.value; drawHead(); draw(); });
      return h('label', { class: 'stack-xs cmp-pick' }, h('span', { class: 'label' }, label), sel);
    }

    function drawHead() {
      const l = ofType(state.type);
      const name = AQ.TYPE_LABEL[state.type];
      head.replaceChildren(
        h('div', { class: 'stack-xs' }, h('span', { class: 'label' }, 'نوع العقد'), typeTabs()),
        l.length >= 2
          ? h('div', { class: 'cmp-pickers' }, select('a', 'العقد الأول'), select('b', 'العقد الثاني'))
          : h('div', { class: 'card tip' },
              h('h2', { class: 'h3' }, l.length === 0 ? `ما عندك عقود ${name}` : `عندك عقد ${name} واحد بس`),
              h('p', { class: 'item-text' }, `نقارن بين عقدين من نفس النوع. ارفع عقد ${name} ثاني وترجع تقارن.`),
              h('div', { class: 'row-end' }, AQ.primary(`ارفع عقد ${name} ثاني`, () => AQ.nav.push('new', {}), { icon: 'plus' }))));
    }

    // اسم العقد فوق كل خانة (يظهر على الجوال بس، عشان تعرف أي خانة لأي عقد)
    const who = (c) => h('span', { class: 'cmp-who' }, c.title);
    function cell(c, text, caution) {
      if (text == null) return h('div', { class: 'cmp-cell cmp-empty' }, who(c), h('span', {}, 'غير مذكور في هذا العقد'));
      return h('div', { class: 'cmp-cell' + (caution ? ' caution' : '') }, who(c), caution ? AQ.chip('انتبه', 'warning') : null, h('p', {}, text));
    }
    const row = (title, ca, cb, same) => h('li', { class: 'cmp-row' + (same ? ' cmp-same' : '') }, h('h3', { class: 'cmp-title' }, title, same ? h('span', { class: 'cmp-same-tag' }, 'نفس الشرط') : null), ca, cb);

    function draw() {
      const A = AQ.store.contract(state.a), B = AQ.store.contract(state.b);
      if (ofType(state.type).length < 2 || !A || !B) { out.replaceChildren(); return; }
      const ra = AQ.risk(A), rb = AQ.risk(B);
      const verdict = ra.n === rb.n
        ? `العقدين متقاربين في عدد البنود اللي تحتاج انتباه (${ra.n} لكل واحد).`
        : `«${(ra.n < rb.n ? A : B).title}» أقل بنودًا تحتاج انتباه (${Math.min(ra.n, rb.n)} مقابل ${Math.max(ra.n, rb.n)}).`;

      const facts = (c, r) => {
        const nx = AQ.nextDate(c);
        return h('div', { class: 'cmp-cell cmp-facts risk-mini lv' + r.level },
          who(c),
          h('strong', {}, r.label),
          h('span', {}, `${AQ.TYPE_LABEL[c.type]} · ${statusText(c)}`),
          h('span', {}, `${r.n} من ${r.total} بنود تحتاج انتباه`),
          h('span', {}, nx ? `أقرب موعد: ${AQ.formatDate(nx.iso)}` : 'ما فيه موعد جاي'),
          c.status === 'unsigned' ? h('span', {}, `إجراءات متبقية: ${AQ.remainingActions(c)}`) : null);
      };

      const norm = (t) => t.replace(/\s*قبل وقته\s*/, '').trim();
      const titles = [];
      [A, B].forEach((c) => c.analysis.clauses.forEach((cl) => { const t = norm(cl.title); if (!titles.includes(t)) titles.push(t); }));
      const find = (c, t) => c.analysis.clauses.find((cl) => norm(cl.title) === t);

      const rows = titles.map((t) => {
        const x = find(A, t), y = find(B, t);
        const same = !!x && !!y && x.text === y.text && !!x.caution === !!y.caution;
        return { t, x, y, same };
      });
      const diffs = rows.filter((r) => !r.same).length;
      const shown = state.onlyDiff ? rows.filter((r) => !r.same) : rows;

      out.replaceChildren(
        h('p', { class: 'note note-mint' }, AQ.icon('scale', 18), h('span', {}, verdict)),
        h('button', { type: 'button', class: 'toggle', 'aria-pressed': String(state.onlyDiff), onclick: () => { state.onlyDiff = !state.onlyDiff; draw(); } },
          AQ.icon('search', 16), state.onlyDiff ? 'عرض كل البنود' : `الفروقات فقط (${diffs} من ${rows.length})`),
        h('ul', { class: 'cmp-table' },
          h('li', { class: 'cmp-row cmp-head' }, h('div', { class: 'cmp-colname', 'aria-hidden': 'true' }), h('div', { class: 'cmp-colname' }, A.title), h('div', { class: 'cmp-colname' }, B.title)),
          row('نظرة عامة', facts(A, ra), facts(B, rb)),
          shown.map(({ t, x, y, same }) => row(t, cell(A, x && x.text, x && x.caution), cell(B, y && y.text, y && y.caution), same))),
        AQ.disclaimer());
    }

    drawHead();
    draw();
    return AQ.screen(
      { header: h('div', { class: 'head-main' }, AQ.backButton(() => AQ.nav.back()), h('h1', { class: 'h1-sm', tabindex: '-1' }, 'مقارنة عقدين')), cls: 'gap-md cmp-body' },
      h('p', { class: 'muted-p' }, 'اختر نوع العقد، وبعدها عقدين منه، ونرتب لك بنودهم جنب بعض عشان تشوف الفرق بسرعة.'),
      head, out);
  };
})(window.AQ);
