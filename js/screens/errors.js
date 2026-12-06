/* 11 الملف مو PDF  ·  12 النص مو واضح أو مو عربي  ·  13 فشل التحليل  (مطابقة لرسومات الدليل) */
(function (AQ) {
  const { h } = AQ;

  function errorScreen({ icon, title, text, extra, primary, secondary }) {
    return AQ.screen(
      { header: AQ.backButton(() => AQ.nav.back()), footer: [primary, secondary] },
      h('div', { class: 'stack-md' },
        AQ.iconTile(icon, 'warning', true),
        h('div', { class: 'stack-sm' }, AQ.heading(title), h('p', { class: 'lead' }, text))),
      extra);
  }

  const toHome = () => AQ.textBtn('رجوع لعقودي', () => AQ.nav.reset([{ name: 'home' }]));

  AQ.screens['not-pdf'] = ({ fileName }) =>
    errorScreen({
      icon: 'fileX',
      title: 'هذا الملف مو PDF',
      text: `اخترت ملف «${fileName || 'الملف'}». النسخة الأولى تقرأ ملفات PDF فقط.`,
      extra: h('div', { class: 'card tip' },
        h('h2', { class: 'h3' }, 'وش تسوي؟'),
        h('p', { class: 'item-text' }, 'إذا العقد عندك صورة، احفظه PDF من تطبيق الملفات أو الكاميرا، وبعدها ارفعه من جديد.')),
      primary: AQ.primary('اختر ملف PDF ثاني', () => AQ.nav.back()),
      secondary: toHome(),
    });

  AQ.screens.unreadable = () =>
    errorScreen({
      icon: 'search',
      title: 'ما قدرنا نقرأ العقد بوضوح',
      text: 'النص في الملف مو واضح، أو العقد مو بالعربي. النسخة الأولى تدعم العقود العربية النصية فقط.',
      extra: h('div', { class: 'card tip' },
        h('h2', { class: 'h3' }, 'جرّب كذا'),
        h('ol', { class: 'tip-list' }, [
          'تأكد إن الملف PDF نصي، مو صورة ممسوحة بالكاميرا.',
          'اطلب من المؤجر أو جهة العمل نسخة أصلية.',
          'تأكد إن العقد مكتوب بالعربي.',
        ].map((t) => h('li', {}, t)))),
      primary: AQ.primary('ارفع ملف ثاني', () => AQ.nav.back()),
      secondary: toHome(),
    });

  AQ.screens.failed = (params) =>
    errorScreen({
      icon: 'alert',
      title: 'ما قدرنا نكمل التحليل',
      text: 'صار خلل أثناء فحص العقد. ملفك ما تأثر، وتقدر تحاول مرة ثانية.',
      extra: h('div', { class: 'card file-card' },
        h('span', { class: 'pdf-badge' }, 'PDF'),
        h('span', { class: 'file-card-text' },
          h('span', { class: 'card-title', dir: 'ltr' }, params.fileName),
          h('span', { class: 'muted-sm' }, 'محفوظ'))),
      primary: AQ.primary('حاول مرة ثانية', () => AQ.nav.replace('analyzing', Object.assign({}, params, { retry: true })), { icon: 'refresh' }),
      secondary: toHome(),
    });
})(window.AQ);
