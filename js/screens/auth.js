/* 03 الدخول بالإيميل + شاشة رمز التحقق (مع حالة «الرمز غلط أو انتهى»)
   شكلي: أي رمز من 6 أرقام يمشي، إلا 000000 يطلع خطأ عشان تجربين الحالة. */
(function (AQ) {
  const { h } = AQ;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  AQ.screens.login = function ({ next }) {
    const input = h('input', {
      type: 'email', id: 'email', class: 'field', dir: 'ltr', inputmode: 'email', autocomplete: 'email',
      placeholder: 'name@example.com', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': 'email-err',
    });
    const err = h('p', { id: 'email-err', class: 'field-err', role: 'alert', hidden: true }, 'اكتب إيميل صحيح، مثل name@example.com');

    function submit() {
      const v = input.value.trim();
      if (!EMAIL_RE.test(v)) {
        err.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      AQ.nav.push('otp', { email: v, next });
    }
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    input.addEventListener('input', () => { err.hidden = true; input.removeAttribute('aria-invalid'); });
    setTimeout(() => input.focus(), 0);

    return AQ.screen(
      {
        header: AQ.backButton(() => AQ.nav.back()),
        footer: [AQ.primary('أرسل لي الرمز', submit), h('p', { class: 'muted-c' }, 'نستخدم بريدك للدخول والتنبيهات فقط.')],
      },
      h('div', { class: 'stack-md' },
        AQ.iconTile('mail', 'brand'),
        h('div', { class: 'stack-sm' },
          AQ.heading('سجّل دخولك عشان نحفظ عقودك'),
          h('p', { class: 'lead' }, 'نرسل لك رمز على بريدك. ما فيه كلمة مرور تحفظها.'))),
      h('div', { class: 'stack-xs' },
        h('label', { for: 'email', class: 'label' }, 'البريد الإلكتروني'), input, err),
      AQ.checkList(['عقودك تنحفظ وتفتحها من أي جهاز', 'تنبيهات مواعيدك توصلك على نفس البريد']));
  };

  AQ.screens.otp = function ({ email, next }) {
    const N = 6;
    const boxes = [];
    let failed = false;

    const msg = h('div', { class: 'note note-warn', role: 'alert', hidden: true },
      AQ.icon('alert', 18),
      h('div', { class: 'stack-xs' },
        h('strong', {}, 'الرمز غلط أو انتهى'),
        h('span', {}, 'جرّب مرة ثانية، أو اطلب رمز جديد.')));
    const sent = h('p', { class: 'ok-msg', role: 'status', hidden: true }, 'أرسلنا لك رمز جديد.');

    const verify = AQ.primary('تحقق', () => submit(), { disabled: true });

    const value = () => boxes.map((b) => b.value).join('');
    function sync() {
      verify.disabled = value().length < N;
      if (failed) { failed = false; msg.hidden = true; boxes.forEach((b) => b.classList.remove('bad')); }
    }
    function fill(str) {
      const d = str.replace(/\D/g, '').slice(0, N);
      boxes.forEach((b, i) => { b.value = d[i] || ''; });
      boxes[Math.min(d.length, N - 1)].focus();
      sync();
    }

    for (let i = 0; i < N; i++) {
      const b = h('input', {
        class: 'otp-box', type: 'text', inputmode: 'numeric', maxlength: '1',
        autocomplete: i === 0 ? 'one-time-code' : 'off', 'aria-label': `الرقم ${i + 1} من ${N}`,
      });
      b.addEventListener('input', () => {
        if (b.value.length > 1) { fill(b.value); return; }
        b.value = b.value.replace(/\D/g, '');
        if (b.value && i < N - 1) boxes[i + 1].focus();
        sync();
      });
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !b.value && i > 0) boxes[i - 1].focus();
        if (e.key === 'Enter' && !verify.disabled) submit();
      });
      b.addEventListener('paste', (e) => { e.preventDefault(); fill((e.clipboardData || window.clipboardData).getData('text')); });
      boxes.push(b);
    }

    function submit() {
      const code = value();
      if (code.length < N) return;
      if (code === '000000') {
        failed = true;
        msg.hidden = false;
        boxes.forEach((b) => b.classList.add('bad'));
        boxes[0].focus();
        boxes[0].select();
        return;
      }
      AQ.store.login(email);
      AQ.toast('تم تسجيل دخولك');
      // نرجّعه للصفحة اللي كان رايحها قبل تسجيل الدخول (عقد جديد / المقارنة)
      const dest = { new: [{ name: 'home' }, { name: 'new' }], compare: [{ name: 'home' }, { name: 'compare' }] };
      AQ.nav.reset(dest[next] || [{ name: 'home' }]);
    }

    function resend() {
      boxes.forEach((b) => { b.value = ''; b.classList.remove('bad'); });
      msg.hidden = true; failed = false; verify.disabled = true;
      sent.hidden = false;
      boxes[0].focus();
    }

    setTimeout(() => boxes[0].focus(), 0); // بعد ما الراوتر ينقل التركيز للعنوان

    return AQ.screen(
      {
        header: AQ.backButton(() => AQ.nav.back()),
        footer: [verify, AQ.textBtn('أرسل رمز جديد', resend)],
      },
      h('div', { class: 'stack-sm' },
        AQ.heading('اكتب رمز التحقق'),
        h('p', { class: 'lead' }, 'أرسلنا رمز من 6 أرقام على'),
        h('p', { class: 'email-ltr', dir: 'ltr' }, email)),
      h('div', { class: 'otp', dir: 'ltr' }, boxes),
      msg, sent);
  };
})(window.AQ);
