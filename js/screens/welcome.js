/* 01 ترحيب (أول مرة)  ·  05 ترحيب (من أيقونة i) */
(function (AQ) {
  const { h } = AQ;
  AQ.screens = AQ.screens || {};

  function heroPreview() {
    return h('figure', { class: 'hero-card', 'aria-hidden': 'true' },
      h('div', { class: 'bars' }, h('span', { class: 'bar w80' }), h('span', { class: 'bar w60' })),
      h('div', { class: 'hl' },
        h('div', { class: 'bars grow' }, h('span', { class: 'bar bar-g' }), h('span', { class: 'bar bar-g w66' })),
        h('span', { class: 'page-pill' }, 'ص 2')),
      h('figcaption', {}, 'تدفع 18,000 ريال كل ستة أشهر، والدفعة الأولى عند التوقيع.'));
  }

  /* أقسام صفحة الترحيب تحت الشاشة الأولى: كيف يشتغل · مثال حي · ليش تثق · دعوة للتجربة */
  function landing(go) {
    const rental = AQ.TEMPLATES.rental;
    const ctx = { type: 'rental', fileName: 'عقد-إيجار.pdf', analysis: rental };
    const step = (n, icon, title, text) => h('li', { class: 'how-step card' },
      h('span', { class: 'how-n' }, n), AQ.iconTile(icon), h('h3', { class: 'h3' }, title), h('p', { class: 'muted-p' }, text));
    const trust = (icon, title, text) => h('li', { class: 'trust-item' }, AQ.iconTile(icon), h('div', {}, h('h3', { class: 'h3' }, title), h('p', { class: 'muted-p' }, text)));

    return h('div', { class: 'landing' },
      h('section', { class: 'lp-sec', 'aria-labelledby': 'how-h' },
        h('h2', { class: 'lp-h', id: 'how-h' }, 'كيف يشتغل؟'),
        h('p', { class: 'lead' }, 'ثلاث خطوات، وفي أقل من دقيقة تعرف وين تقف.'),
        h('ol', { class: 'how' },
          step('١', 'upload', 'ارفع عقدك', 'اختر نوع العقد (إيجار أو وظيفة) وارفع ملف PDF من جهازك.'),
          step('٢', 'search', 'نقرأه ونشرحه', 'نستخرج البنود المهمة ونشرحها لك بلغة بسيطة، وكل بند معه نصه الأصلي ورقم صفحته.'),
          step('٣', 'fileCheck', 'تتجهّز قبل التوقيع', 'تعرف التزاماتك ومواعيدك، وتاخذ أسئلة جاهزة ترسلها للطرف الثاني.'))),
      h('section', { class: 'lp-sec lp-demo', 'aria-labelledby': 'demo-h' },
        h('div', { class: 'lp-demo-text' },
          h('h2', { class: 'lp-h', id: 'demo-h' }, 'جرّب بنفسك على بنود حقيقية'),
          h('p', { class: 'lead' }, 'اضغط «عرض النص الأصلي» تحت أي بند، وشوف وين كتب العقد كذا بالضبط. وفي البنود اللي فيها «انتبه» تلقى صيغة جاهزة تسأل بها.'),
          h('p', { class: 'muted-sm' }, 'مثال مأخوذ من عقد إيجار تجريبي.')),
        h('ul', { class: 'lp-demo-cards' }, [rental.clauses[2], rental.clauses[5]].map((cl) => AQ.clauseCard(cl, ctx)))),
      h('section', { class: 'lp-sec', 'aria-labelledby': 'trust-h' },
        h('h2', { class: 'lp-h', id: 'trust-h' }, 'ليش تعتمد عليه؟'),
        h('ul', { class: 'trust' },
          trust('link', 'كل شي له مصدر', 'ما نعطيك حكم من عندنا. كل بند مربوط بنصه الأصلي وصفحته عشان تتحقق بنفسك.'),
          trust('scale', 'نبيّن لك وش يستاهل سؤال', 'نعلّم البنود اللي تحتاج انتباه، ونعطيك مؤشر سريع للعقد كامل.'),
          trust('shield', 'عقودك عندك', 'في هذي النسخة التجريبية عقودك تنحفظ على جهازك فقط.'))),
      h('section', { class: 'lp-cta' },
        h('h2', { class: 'lp-h' }, 'جاهز تفهم عقدك؟'),
        h('p', {}, 'ابدأ الحين، وما تحتاج تكتب شي.'),
        h('button', { type: 'button', class: 'btn btn-light', onclick: go }, AQ.store.email ? 'رجوع لعقودي' : 'ابدأ')),
      h('p', { class: 'muted-c lp-disc' }, AQ.DISCLAIMER));
  }

  AQ.screens.welcome = function () {
    const go = () => {
      AQ.store.markWelcomeSeen();
      AQ.nav.reset([{ name: 'home' }]);
    };
    const hero = AQ.screen(
      {
        header: h('button', { type: 'button', class: 'logo-btn', 'aria-label': 'عَقْدَك', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, AQ.logo()),
        cls: 'gap-lg welcome-body',
        footer: [AQ.disclaimer(), AQ.primary(AQ.store.email ? 'ارجع لعقودك' : 'ابدأ', go)],
      },
      heroPreview(),
      h('div', { class: 'stack-sm' },
        AQ.heading('افهم عقدك قبل ما توقّع', 'h1-xl'),
        h('p', { class: 'lead' }, 'ارفع عقد الإيجار أو الوظيفة PDF، ونشرح لك بنوده بلغة بسيطة، مع التزاماتك ومواعيدك المهمة.')),
      AQ.checkList([
        'كل نتيجة مربوطة بنص العقد ورقم الصفحة',
        'التزامات كل طرف ومواعيدك المهمة',
        'قائمة أشياء تسويها قبل التوقيع',
      ]));
    return h('div', { class: 'welcome-page' }, hero, landing(go));
  };
})(window.AQ);
