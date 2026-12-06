/* 02 عقودي (زائر فاضية)  ·  04 عقودي (مسجّل) مع الفلتر والحذف وتسجيل الخروج */
(function (AQ) {
  const { h } = AQ;

  function statusChip(c) {
    if (AQ.isEnded(c)) return AQ.chip('انتهى العقد · تقدر تحذفه', 'neutral');
    if (c.status === 'unsigned') {
      const left = AQ.remainingActions(c);
      return AQ.chip('قبل التوقيع · ' + (left === 0 ? 'خلّصت الإجراءات' : `${left} إجراءات`), 'warning');
    }
    const next = AQ.nextDate(c);
    return AQ.chip(next ? `موقّع · أقرب موعد ${AQ.formatDate(next.iso)}` : 'موقّع', 'brand');
  }

  function contractCard(c) {
    const open = h('button', { type: 'button', class: 'card-open', onclick: () => AQ.nav.push('result', { id: c.id }) },
      AQ.iconTile(c.type === 'rental' ? 'home' : 'briefcase'),
      h('span', { class: 'card-text' },
        h('span', { class: 'card-title' }, c.title),
        h('span', { class: 'muted-sm' }, 'رُفع ' + AQ.formatDate(c.uploadedAt)),
        statusChip(c)));
    const del = h('button', {
      type: 'button', class: 'icon-btn danger', 'aria-label': 'حذف ' + c.title,
      onclick: () => AQ.confirm({
        title: 'تحذف العقد؟',
        message: `بنحذف «${c.title}» وملفه وتحليله وتنبيهاته. ما تقدر ترجعه بعدها.`,
        confirmLabel: 'احذف العقد',
        onConfirm: () => { AQ.store.deleteContract(c.id); AQ.toast('انحذف العقد'); AQ.nav.refresh(); },
      }),
    }, AQ.icon('trash', 18));
    return h('li', { class: 'card contract' }, open, del);
  }

  function emptyState() {
    return h('div', { class: 'empty' },
      h('div', { class: 'empty-art', 'aria-hidden': 'true' },
        h('span', { class: 'sheet-back' }),
        h('span', { class: 'sheet-front' }, h('i', { class: 'bar w80' }), h('i', { class: 'bar' }), h('i', { class: 'bar w50' })),
        h('span', { class: 'empty-plus' }, AQ.icon('plus', 20))),
      h('h2', { class: 'h2' }, 'ما عندك عقود بعد'),
      h('p', { class: 'muted-p' }, 'ارفع أول عقد، وشوف التزاماتك وأهم مواعيدك في دقيقتين.'));
  }

  // فلتر عقودي: يبقى محفوظ لين تقفلين الصفحة
  let filter = 'all';
  const FILTERS = [
    { id: 'all', label: 'الكل', test: () => true },
    { id: 'active', label: 'ساري', test: (c) => !AQ.isEnded(c) },
    { id: 'ended', label: 'منتهي', test: (c) => AQ.isEnded(c) },
  ];

  function filterBar(contracts) {
    return h('div', { class: 'seg seg-3', role: 'tablist', 'aria-label': 'تصفية العقود' },
      FILTERS.map((f) => h('button', {
        type: 'button', role: 'tab', class: 'seg-btn', 'aria-selected': String(filter === f.id),
        onclick: () => { filter = f.id; AQ.nav.refresh(); },
      }, f.label + ' ', h('span', { class: 'count' }, contracts.filter(f.test).length))));
  }

  AQ.screens.home = function () {
    const email = AQ.store.email;
    const guest = !email;
    const contracts = AQ.store.contracts;

    const sessionBtn = guest
      ? AQ.textBtn('تسجيل الدخول', () => AQ.nav.push('login', { next: 'home' }), 'small')
      : AQ.textBtn('تسجيل الخروج', () => { AQ.store.logout(); AQ.toast('سجّلت خروجك'); AQ.nav.reset([{ name: 'home' }]); }, 'small');

    // الجوال: «عقودي» يمين والشعار يسار. اللابتوب: صف علوي (الشعار + الحساب) وتحته العنوان وزر «عقد جديد»
    const newContract = () => AQ.nav.push(guest ? 'login' : 'new', guest ? { next: 'new' } : {});
    const header = h('div', { class: 'home-head' },
      h('div', { class: 'home-row home-top' },
        AQ.heading('عقودي'),
        h('div', { class: 'logo-group' },
          AQ.themeButton('icon-btn'),
          h('button', { type: 'button', class: 'logo-btn', 'aria-label': 'عَقْدَك · الصفحة الرئيسية', onclick: () => AQ.nav.reset([{ name: 'welcome', params: { mode: 'first' } }]) }, AQ.logo()))),
      h('div', { class: 'home-row home-account' },
        h('p', { class: 'muted-sm', dir: guest ? null : 'ltr' }, guest ? 'أنت تتصفح كزائر' : email),
        sessionBtn),
      (() => { const b = AQ.primary('عقد جديد', newContract, { icon: 'plus' }); b.classList.add('home-cta', 'wide-only'); return b; })());

    const mainBtn = AQ.primary('عقد جديد', newContract, { icon: 'plus' });
    mainBtn.classList.add('narrow-only');
    const footer = [
      mainBtn,
      guest ? h('p', { class: 'muted-c' }, 'نطلب تسجيل الدخول عند رفع العقد، عشان نحفظه وننبهك على بريدك') : null,
      !guest ? AQ.textBtn('حذف حسابي', () => AQ.confirm({
        title: 'تحذف حسابك؟',
        message: 'بنحذف حسابك وكل عقودك وتحليلاتها وتنبيهاتها نهائيًا. ما تقدر ترجعها بعدها.',
        confirmLabel: 'احذف حسابي',
        onConfirm: () => { AQ.store.deleteAccount(); AQ.toast('انحذف حسابك'); AQ.nav.reset([{ name: 'home' }]); },
      }), 'small danger-text') : null,
    ];

    const test = FILTERS.find((f) => f.id === filter).test;
    const shown = contracts.filter(test);
    const body = contracts.length === 0
      ? emptyState()
      : [h('div', { class: 'filter-row' }, filterBar(contracts),
           AQ.comparable(contracts) ? h('button', { type: 'button', class: 'toggle', onclick: () => AQ.nav.push('compare', {}) }, AQ.icon('scale', 16), 'قارن بين عقدين') : null),
         shown.length
           ? h('ul', { class: 'list' }, shown.map(contractCard))
           : h('p', { class: 'muted-c pad-y' }, filter === 'ended' ? 'ما عندك عقود منتهية.' : 'ما عندك عقود سارية.')];
    return AQ.screen({ header, footer }, body);
  };
})(window.AQ);
