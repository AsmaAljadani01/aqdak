/* الراوتر البسيط: مصفوفة شاشات (stack) + زر الرجوع في المتصفح/الجوال */
(function (AQ) {
  const { h } = AQ;
  const appEl = document.getElementById('app');
  AQ.theme.init(); // يزامن لون شريط المتصفح مع الوضع المحفوظ
  
  const TITLES = { welcome: 'افهم عقدك قبل ما توقّع', home: 'عقودي', login: 'تسجيل الدخول', otp: 'رمز التحقق', new: 'عقد جديد', analyzing: 'نفحص عقدك', signed: 'وقّعت العقد؟', result: 'نتيجة العقد', 'not-pdf': 'الملف مو PDF', unreadable: 'النص مو واضح', failed: 'فشل التحليل', compare: 'مقارنة عقدين' };
  let stack = [];
  const top = () => stack[stack.length - 1];

  /* شريط التنقل العلوي: يظهر على اللابتوب فقط (CSS يخفيه بالجوال) */
  const navEl = document.getElementById('site-nav');
  function renderNav(name) {
    const guest = !AQ.store.email;
    const busy = name === 'analyzing'; // أثناء الفحص ما نسمح بالتنقل
    const isHome = name === 'welcome';
    const isMine = ['home', 'result', 'signed'].includes(name);
    const isNew = ['new', 'login', 'otp'].includes(name);
    const link = (label, active, fn) => h('button', { type: 'button', class: 'nav-link' + (active ? ' active' : ''), 'aria-current': active ? 'page' : null, disabled: busy, onclick: fn }, label);
    // للزائر نحط «عقودي» تحت شاشة الدخول عشان زر الرجوع يشتغل
    const toLogin = (next) => AQ.nav.reset([{ name: 'home' }, { name: 'login', params: { next } }]);
    const toNew = () => (guest ? toLogin('new') : AQ.nav.reset([{ name: 'home' }, { name: 'new' }]));
    navEl.replaceChildren(h('div', { class: 'site-nav-in' },
      h('button', { type: 'button', class: 'logo-btn', 'aria-label': 'عَقْدَك · الرئيسية', disabled: busy, onclick: () => AQ.nav.reset([{ name: 'welcome', params: { mode: 'first' } }]) }, AQ.logo()),
      h('nav', { class: 'nav-links', 'aria-label': 'التنقل الرئيسي' },
        link('الرئيسية', isHome, () => AQ.nav.reset([{ name: 'welcome', params: { mode: 'first' } }])),
        link('عقودي', isMine, () => AQ.nav.reset([{ name: 'home' }])),
        link('قارن عقدين', name === 'compare', () => (guest ? toLogin('compare') : AQ.nav.reset([{ name: 'home' }, { name: 'compare' }])))),
      h('div', { class: 'nav-end' },
        AQ.themeButton('nav-icon'),
        guest ? null : h('span', { class: 'nav-email', dir: 'ltr' }, AQ.store.email),
        guest
          ? h('button', { type: 'button', class: 'nav-link', disabled: busy, onclick: () => toLogin('home') }, 'تسجيل الدخول')
          : h('button', { type: 'button', class: 'nav-link', disabled: busy, onclick: () => { AQ.store.logout(); AQ.toast('سجّلت خروجك'); AQ.nav.reset([{ name: 'home' }]); } }, 'تسجيل الخروج'),
        h('button', { type: 'button', class: 'nav-cta' + (isNew ? ' active' : ''), disabled: busy, onclick: toNew }, AQ.icon('plus', 18), 'عقد جديد'))));
  }

  function render(animate = true) {
    const s = top();
    AQ.viewer = null;
    const view = AQ.screens[s.name](s.params || {});
    const wrap = h('div', { class: animate ? 'view' : '' }, view);
    appEl.replaceChildren(wrap);
    renderNav(s.name);
    document.body.dataset.screen = s.name; // يستخدمه CSS لتخطيط اللابتوب
    document.title = (TITLES[s.name] ? TITLES[s.name] + ' · ' : '') + 'عَقْدَك';
    if (animate) window.scrollTo(0, 0);
    // ننقل التركيز للعنوان عشان قارئ الشاشة يعرف إن الشاشة تغيّرت
    const hd = wrap.querySelector('h1');
    if (hd && animate) hd.focus({ preventScroll: true });
  }

  const entry = (name, params) => ({ name, params: params || {} });

  AQ.nav = {
    top,
    refresh: () => { const y = window.scrollY; render(false); window.scrollTo(0, y); },
    push(name, params) {
      stack.push(entry(name, params));
      history.pushState({ i: stack.length - 1 }, '');
      render();
    },
    replace(name, params) {
      stack[stack.length - 1] = entry(name, params);
      render();
    },
    reset(list) {
      stack = list.map((e) => entry(e.name, e.params));
      history.replaceState({ i: 0 }, '');
      for (let i = 1; i < stack.length; i++) history.pushState({ i }, '');
      render();
    },
    back() {
      if (stack.length > 1) history.back();
    },
  };

  window.addEventListener('popstate', (e) => {
    const i = e.state && typeof e.state.i === 'number' ? e.state.i : 0;
    if (i < stack.length - 1) {
      stack = stack.slice(0, i + 1);
      render();
    }
  });

  // الصفحة الرئيسية دائمًا هي الترحيب، ومنها يدخل المستخدم لعقوده
  AQ.nav.reset([{ name: 'welcome', params: { mode: 'first' } }]);
})(window.AQ);
