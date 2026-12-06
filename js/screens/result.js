/* 09 نتيجة «ما وقّعت»: الملخص · أهم المواعيد · الإجراءات
   10 نتيجة «وقّعت»: الملخص · الالتزامات · التواريخ (مع زر تنبيه) */
(function (AQ) {
  const { h } = AQ;

  /* بطاقة بند: الشرح + النص الأصلي + صيغة السؤال لو البند فيه «انتبه» (تُستخدم هنا وفي صفحة الترحيب) */
  AQ.clauseCard = function (cl, ctx) {
    const ask = cl.caution ? AQ.askFor(ctx, cl.id) : null;
    return h('li', { class: 'card item' },
      h('div', { class: 'item-head' }, h('h3', { class: 'h3' }, cl.title), cl.caution ? AQ.chip('انتبه', 'warning') : null),
      h('p', { class: 'item-text' }, cl.text),
      h('div', { class: 'item-foot' },
        AQ.sourceRow(cl.src, ctx.fileName),
        ask ? h('button', { type: 'button', class: 'ask-btn', onclick: () => AQ.askDialog(ctx, cl, ask) }, AQ.icon('message', 16), 'صيغة جاهزة للسؤال') : null));
  };

  AQ.screens.result = function ({ id }) {
    const c = AQ.store.contract(id);
    if (!c) { setTimeout(() => AQ.nav.reset([{ name: 'home' }]), 0); return h('div'); }

    const unsigned = c.status === 'unsigned';
    const a = c.analysis;
    const tabs = unsigned
      ? [{ id: 'summary', label: 'الملخص' }, { id: 'key-dates', label: 'أهم المواعيد' }, { id: 'actions', label: 'الإجراءات' }]
      : [{ id: 'summary', label: 'الملخص' }, { id: 'obligations', label: 'الالتزامات' }, { id: 'dates', label: 'التواريخ' }];
    let tab = 'summary';
    let party = 'me';
    let onlyCaution = false;

    const panel = h('div', { id: 'tab-panel', role: 'tabpanel', tabindex: '0' });
    const tabEls = [];

    /* ---------- أقسام ---------- */
    function summary() {
      const cautions = a.clauses.filter((cl) => cl.caution).length;
      const shown = onlyCaution ? a.clauses.filter((cl) => cl.caution) : a.clauses;
      return h('div', { class: 'stack-md' },
        h('p', { class: 'muted-p' }, `${a.clauses.length} بنود شرحناها لك، منها ${cautions} تستاهل سؤال. اضغط «عرض النص الأصلي» تحت أي بند عشان تتأكد بنفسك.`),
        cautions ? h('button', {
          type: 'button', class: 'toggle', 'aria-pressed': String(onlyCaution),
          onclick: () => { onlyCaution = !onlyCaution; render(); },
        }, AQ.icon('alert', 16), onlyCaution ? 'عرض كل البنود' : `بنود «انتبه» فقط (${cautions})`) : null,
        h('ul', { class: 'list' }, shown.map((cl) => AQ.clauseCard(cl, c))),
        AQ.disclaimer());
    }

    function dateRow(d, withAlert) {
      const left = AQ.daysUntil(d.iso);
      const past = left < 0;
      const rel = AQ.relativeLabel(d.iso);
      const lead = c.alerts[d.id];
      const leadObj = AQ.LEADS.find((l) => l.id === lead);

      const head = h('div', { class: 'item-head' },
        h('div', { class: 'date-block' },
          h('span', { class: 'date-main' }, AQ.icon('calendar', 16), AQ.formatDate(d.iso)),
          h('span', { class: 'muted-sm' }, rel)),
        past ? AQ.chip('مضى', 'neutral') : null);

      let alertBtn = null;
      if (withAlert && !past) {
        alertBtn = h('button', {
          type: 'button', class: 'alert-btn' + (leadObj ? ' on' : ''),
          'aria-label': `${leadObj ? 'تعديل' : 'ضبط'} تنبيه «${d.text}»`,
          onclick: () => openAlert(d),
        }, AQ.icon(leadObj ? 'bellRing' : 'bell', 18), leadObj ? `تنبيه ${leadObj.short}` : 'نبّهني');
      }
      return h('li', { class: 'card item' }, head, h('p', { class: 'item-text' }, d.text),
        h('div', { class: 'item-foot' }, AQ.sourceRow(d.src, c.fileName), alertBtn));
    }

    function keyDates() {
      return h('div', { class: 'stack-md' },
        h('p', { class: 'muted-p' }, 'أهم التواريخ في العقد. بعد ما توقّع تقدر تضبط عليها تنبيهات.'),
        AQ.timeline(a.dates),
        h('ul', { class: 'list' }, a.dates.map((d) => dateRow(d, false))),
        AQ.disclaimer());
    }

    function dates() {
      return h('div', { class: 'stack-md' },
        h('p', { class: 'muted-p' }, 'اضغط «نبّهني» وحدد متى نذكّرك. التنبيه يوصلك على ' + (AQ.store.email || 'إيميلك') + '.'),
        AQ.timeline(a.dates),
        h('ul', { class: 'list' }, a.dates.map((d) => dateRow(d, true))),
        AQ.disclaimer());
    }

    function obligations() {
      const labels = { me: 'التزاماتي', other: 'التزامات ' + a.otherParty };
      const seg = h('div', { class: 'seg', role: 'tablist', 'aria-label': 'الطرف' },
        ['me', 'other'].map((k) => h('button', {
          type: 'button', role: 'tab', class: 'seg-btn', 'aria-selected': String(party === k),
          onclick: () => { party = k; render(); },
        }, labels[k])));
      return h('div', { class: 'stack-md' }, seg,
        h('ul', { class: 'list' }, a.obligations[party].map((o) =>
          h('li', { class: 'card item' }, h('p', { class: 'item-text' }, o.text), AQ.sourceRow(o.src, c.fileName)))),
        AQ.disclaimer());
    }

    function actions() {
      return h('div', { class: 'stack-md' },
        h('p', { class: 'muted-p' }, 'أشياء تتأكد منها أو تسأل عنها قبل ما توقّع. علّم صح على اللي خلّصته.'),
        h('ul', { class: 'list' }, a.actions.map((ac) => {
          const done = c.doneActions.includes(ac.id);
          const cb = h('input', { type: 'checkbox', class: 'cb', checked: done });
          cb.checked = done;
          cb.addEventListener('change', () => {
            AQ.store.toggleAction(c.id, ac.id);
            const fresh = AQ.store.contract(c.id);
            c.doneActions = fresh.doneActions;
            updateTabLabels();
            label.classList.toggle('done', cb.checked);
          });
          const label = h('label', { class: 'card todo' + (done ? ' done' : '') }, cb, h('span', {}, ac.text));
          return h('li', {}, label);
        })),
        AQ.disclaimer());
    }

    const sections = { summary, 'key-dates': keyDates, actions, obligations, dates };

    /* ---------- التنبيه ---------- */
    function openAlert(d) {
      let lead = c.alerts[d.id] || null;
      const radios = AQ.LEADS.map((l) => {
        const b = h('button', { type: 'button', class: 'choice choice-row', role: 'radio', 'aria-checked': String(lead === l.id), onclick: () => {
          lead = l.id; radios.forEach((r) => r.setAttribute('aria-checked', String(r.dataset.id === l.id))); save.disabled = false;
        } }, h('span', { class: 'choice-label' }, l.label), h('span', { class: 'radio-dot', 'aria-hidden': 'true' }));
        b.dataset.id = l.id;
        return b;
      });
      let close;
      const save = AQ.primary('احفظ التنبيه', () => {
        AQ.store.setAlert(c.id, d.id, lead);
        c.alerts = AQ.store.contract(c.id).alerts;
        close(); render(); AQ.toast('ضبطنا التنبيه');
      }, { disabled: !lead });
      const actionsEls = [save];
      if (c.alerts[d.id]) {
        actionsEls.push(AQ.textBtn('إلغاء التنبيه', () => {
          AQ.store.setAlert(c.id, d.id, null);
          c.alerts = AQ.store.contract(c.id).alerts;
          close(); render(); AQ.toast('ألغينا التنبيه');
        }, 'danger-text'));
      } else {
        actionsEls.push(AQ.textBtn('إلغاء', () => close()));
      }
      close = AQ.openDialog({
        sheet: true,
        title: 'متى ننبّهك؟',
        body: h('div', { class: 'stack-sm' },
          h('p', { class: 'dialog-text' }, `${d.text} · ${AQ.formatDate(d.iso)}`),
          h('div', { class: 'choices col', role: 'radiogroup', 'aria-label': 'وقت التنبيه' }, radios),
          h('p', { class: 'note note-mint' }, AQ.icon('mail', 18), h('span', {}, 'نرسل لك رسالة على ' + (AQ.store.email || 'إيميلك') + '، فيها اسم العقد ووصف الموعد وتاريخه فقط.'))),
        actions: actionsEls,
      });
    }

    /* ---------- التبويبات ---------- */
    function tabLabel(t) {
      if (t.id === 'actions') return `الإجراءات ${c.doneActions.length}/${a.actions.length}`;
      return t.label;
    }
    function updateTabLabels() { tabs.forEach((t, i) => { tabEls[i].textContent = tabLabel(t); }); }

    function selectTab(id, focus) {
      const changed = id !== tab;
      tab = id;
      tabEls.forEach((el, i) => {
        const on = tabs[i].id === id;
        el.setAttribute('aria-selected', String(on));
        el.tabIndex = on ? 0 : -1;
        if (on && focus) el.focus();
      });
      panel.setAttribute('aria-labelledby', 'tab-' + id);
      render();
      // لو كان المستخدم نازل بعيد، نرجّعه لأول القسم الجديد بدل ما يلقى نص من النص
      if (changed && window.scrollY > tabBar.offsetTop) window.scrollTo(0, Math.max(0, tabBar.offsetTop - 90));
    }
    function render() { panel.replaceChildren(sections[tab]()); }

    const tabList = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'أقسام العقد',
      onkeydown: (e) => {
        const i = tabs.findIndex((t) => t.id === tab);
        // الاتجاه من اليمين لليسار: السهم اليسار يروح للتبويب التالي
        if (e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i + 1) % tabs.length].id, true); }
        if (e.key === 'ArrowRight') { e.preventDefault(); selectTab(tabs[(i - 1 + tabs.length) % tabs.length].id, true); }
      } },
      tabs.map((t) => {
        const el = h('button', { type: 'button', role: 'tab', id: 'tab-' + t.id, class: 'tab', 'aria-controls': 'tab-panel', onclick: () => selectTab(t.id) }, tabLabel(t));
        tabEls.push(el);
        return el;
      }));

    // الشريط الثابت: حاوية بخلفية صلبة بدل الهالة (box-shadow) اللي كانت تطلع كشريحة عائمة فوق المحتوى
    const tabBar = h('div', { class: 'tabs-sticky' }, tabList);

    const status = AQ.isEnded(c) ? AQ.chip('منتهي', 'neutral') : unsigned ? AQ.chip('قبل التوقيع', 'brand') : AQ.chip('موقّع', 'solid');

    const view = AQ.screen(
      {
        header: [
          h('div', { class: 'head-main' }, AQ.backButton(() => AQ.nav.reset([{ name: 'home' }]), 'رجوع لعقودي'),
            h('h1', { class: 'h1-sm', tabindex: '-1' }, c.title)),
          status,
        ],
        footer: [
          (() => { const b = AQ.primary('رجوع لعقودي', () => AQ.nav.reset([{ name: 'home' }])); b.classList.add('narrow-only'); return b; })(),
          AQ.secondary('تصدير ملخص PDF', () => AQ.exportPdf(c), { icon: 'download' }),
          AQ.textBtn('حذف العقد', () => AQ.confirm({
            title: 'تحذف العقد؟',
            message: `بنحذف «${c.title}» وملفه وتحليله وتنبيهاته. ما تقدر ترجعه بعدها.`,
            confirmLabel: 'احذف العقد',
            onConfirm: () => { AQ.store.deleteContract(c.id); AQ.toast('انحذف العقد'); AQ.nav.reset([{ name: 'home' }]); },
          }), 'danger-text'),
        ],
        cls: 'gap-md',
      },
      AQ.isEnded(c) ? h('p', { class: 'note note-mint' }, AQ.icon('info', 18), h('span', {}, 'انتهى هذا العقد. تقدر تحذفه لو ما تحتاجه.')) : null,
      AQ.riskCard(c),
      h('div', { class: 'split has-doc' }, h('div', { class: 'split-main stack-md' }, tabBar, panel), AQ.docPane(c)));

    selectTab('summary');
    return view;
  };
})(window.AQ);
