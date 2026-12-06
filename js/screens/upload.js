/* 06 عقد جديد  ·  07 انتظار التحليل  ·  08 وقّعت العقد؟  (مطابقة لرسومات الدليل) */
(function (AQ) {
  const { h } = AQ;

  /* هل الملف PDF فعلًا؟ نقرأ أول 5 بايتات (%PDF-) بدل الاعتماد على الامتداد فقط */
  async function looksLikePdf(file) {
    try {
      const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      return String.fromCharCode(...head) === '%PDF-';
    } catch (e) {
      return /\.pdf$/i.test(file.name);
    }
  }

  function fmtSize(b) {
    return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  }

  function titleFrom(fileName, type) {
    const t = fileName.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim();
    const base = t || (type === 'rental' ? 'عقد إيجار' : 'عقد وظيفة');
    return base.length > 40 ? base.slice(0, 40) + '…' : base;
  }

  const FOCUS = {
    rental: 'نركّز على: الدفع، التأمين، والإنهاء.',
    job: 'نركّز على: الراتب، الإجازات، والإنهاء.',
  };
  const NOTE_FILE = 'النسخة الأولى تقرأ ملفات PDF النصية بالعربي.';

  /* ---------- 06 ---------- */
  AQ.screens.new = function () {
    let type = null;
    let file = null;

    const hint = h('p', { class: 'hint', role: 'status' }, 'اختر نوع العقد والملف عشان تكمّل');
    const fileInput = h('input', { type: 'file', accept: 'application/pdf,.pdf', class: 'sr-only', id: 'file', tabindex: '-1' });
    const go = AQ.primary('حلّل العقد', async () => {
      if (!(await looksLikePdf(file))) { AQ.nav.push('not-pdf', { fileName: file.name }); return; }
      AQ.nav.push('analyzing', { type, fileName: file.name });
    }, { disabled: true });

    const focusNote = h('p', { class: 'muted-sm', 'aria-live': 'polite' });
    const typeBtns = ['rental', 'job'].map((t) => {
      const b = h('button', { type: 'button', class: 'type-card', role: 'radio', 'aria-checked': 'false', onclick: () => pick(t) },
        AQ.icon(t === 'rental' ? 'home' : 'briefcase', 24),
        h('span', { class: 'choice-label' }, t === 'rental' ? 'إيجار' : 'وظيفة'));
      b.dataset.type = t;
      return b;
    });

    function pick(t) {
      type = t;
      typeBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.type === t)));
      focusNote.textContent = FOCUS[t];
      update();
    }

    const dropLabel = h('span', { class: 'drop-title', dir: 'auto' }, 'اختر ملف PDF من جوالك');
    const dropHint = h('span', { class: 'muted-sm' }, 'ما تحتاج تكتب شي');
    const drop = h('button', { type: 'button', class: 'drop', onclick: () => fileInput.click() },
      h('span', { class: 'drop-icon' }, AQ.icon('upload', 24)), dropLabel, dropHint);

    fileInput.addEventListener('change', () => {
      file = fileInput.files[0] || null;
      if (file) {
        dropLabel.textContent = file.name;
        dropHint.textContent = `\u2066${fmtSize(file.size)}\u2069 · اضغط لتغيير الملف`;
        drop.classList.add('has-file');
      }
      update();
    });

    function update() {
      go.disabled = !(type && file);
      hint.textContent = !type && !file ? NOTE_FILE : !type ? 'باقي تختار نوع العقد' : !file ? 'باقي ترفع ملف العقد' : NOTE_FILE;
    }
    update();

    return AQ.screen(
      { header: AQ.backButton(() => AQ.nav.back()), footer: [go, hint] },
      h('div', { class: 'stack-sm' },
        AQ.heading('عقد جديد'),
        h('p', { class: 'lead' }, 'اختر نوع العقد، وبعدها ارفع الملف.')),
      h('div', { class: 'stack-xs' },
        h('p', { class: 'label', id: 'type-label' }, '١. نوع العقد'),
        h('div', { class: 'choices', role: 'radiogroup', 'aria-labelledby': 'type-label' }, typeBtns),
        focusNote),
      h('div', { class: 'stack-xs' },
        h('p', { class: 'label' }, '٢. ملف العقد (PDF)'),
        drop, fileInput));
  };

  /* ---------- 07 ---------- */
  const STEPS = [
    { at: 0, text: 'قراءة الملف والصفحات' },
    { at: 28, text: 'استخراج البنود مع رقم الصفحة' },
    { at: 58, text: 'تحديد الالتزامات والتواريخ' },
    { at: 86, text: 'تجهيز الملخص' },
  ];

  AQ.screens.analyzing = function (params) {
    const me = AQ.nav.top();
    const fill = h('div', { class: 'progress-fill' });
    const bar = h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0', 'aria-label': 'تقدم التحليل' }, fill);
    const pct = h('span', { class: 'pct' }, '0%');
    const rows = STEPS.map((s) => {
      const state = h('span', { class: 'step-state' });
      const dot = h('span', { class: 'step-dot' }, AQ.icon('check', 14));
      return { s, state, dot, el: h('li', { class: 'step' }, dot, h('span', { class: 'step-label' }, s.text), state) };
    });
    function paint(p) {
      const cur = [...STEPS].reverse().findIndex((s) => p >= s.at);
      const idx = cur === -1 ? 0 : STEPS.length - 1 - cur;
      rows.forEach((r, i) => {
        const st = p >= 100 || i < idx ? 'done' : i === idx ? 'now' : 'wait';
        r.el.dataset.state = st;
        r.state.textContent = st === 'done' ? 'تم' : st === 'now' ? 'جاري' : 'بانتظار';
      });
    }
    paint(0);

    let p = 0;
    const timer = setInterval(() => {
      if (AQ.nav.top() !== me) { clearInterval(timer); return; }
      p = Math.min(100, p + 2);
      fill.style.width = p + '%';
      bar.setAttribute('aria-valuenow', String(Math.round(p)));
      pct.textContent = Math.round(p) + '%';
      paint(p);
      if (p >= 100) {
        clearInterval(timer);
        // هذي الكلمات في اسم الملف تحاكي حالات الخطأ للتجربة (12 و 13)
        const n = params.fileName || '';
        setTimeout(() => {
          if (AQ.nav.top() !== me) return;
          if (!params.retry && /fail|فشل/i.test(n)) AQ.nav.replace('failed', params);
          else if (/scan|ممسوح|english|انجليزي|إنجليزي/i.test(n)) AQ.nav.replace('unreadable', params);
          else AQ.nav.replace('signed', params);
        }, 350);
      }
    }, 100);

    return AQ.screen(
      { header: h('span', { class: 'file-name', dir: 'ltr' }, params.fileName), footer: [AQ.textBtn('إلغاء', () => { clearInterval(timer); AQ.nav.back(); })], cls: 'analyze-body' },
      h('div', { class: 'stack-sm' },
        AQ.heading('نفحص عقدك…'),
        h('p', { class: 'lead' }, 'غالبًا أقل من دقيقة. خلّك في التطبيق وننقلك للملخص تلقائيًا.')),
      h('div', { class: 'stack-xs' }, h('div', { class: 'row-between' }, h('span', { class: 'label' }, 'التقدم'), pct), bar),
      h('ul', { class: 'card steps' }, rows.map((r) => r.el)));
  };

  /* ---------- 08 ---------- */
  AQ.screens.signed = function (params) {
    const tpl = AQ.TEMPLATES[params.type];
    const pages = Math.max(...tpl.clauses.map((c) => c.src.page));
    const opts = [
      { id: 'unsigned', label: 'لا، لسه ما وقّعت', hint: 'ملخص لأهم الأشياء والمواعيد، وقائمة أسئلة وإجراءات قبل التوقيع.' },
      { id: 'signed', label: 'نعم، وقّعت', hint: 'تفصيل العقد: الملخص، التزامات كل طرف، والتواريخ مع تنبيهات.' },
    ];

    function choose(status) {
      const contract = {
        id: 'c' + Date.now(),
        type: params.type,
        title: titleFrom(params.fileName, params.type),
        fileName: params.fileName,
        uploadedAt: AQ.todayISO(),
        status,
        doneActions: [],
        alerts: {},
        analysis: AQ.analysisFor(params.type),
      };
      AQ.store.addContract(contract);
      AQ.nav.reset([{ name: 'home' }, { name: 'result', params: { id: contract.id } }]);
    }

    const cards = opts.map((o) =>
      h('button', { type: 'button', class: 'answer', onclick: () => choose(o.id) },
        h('span', { class: 'answer-text' }, h('span', { class: 'answer-title' }, o.label), h('span', { class: 'answer-hint' }, o.hint)),
        AQ.icon('chevronLeft', 22)));

    return AQ.screen(
      { header: h('span', { class: 'chip chip-brand done-pill' }, AQ.icon('check', 14), `تم تحليل عقد ${params.type === 'rental' ? 'الإيجار' : 'الوظيفة'} · ${pages} صفحات`),
        footer: [h('p', { class: 'note' }, 'التحليل ممكن يغلط. كل بند مربوط بنصه الأصلي وصفحته عشان تتحقق بنفسك.')] },
      h('div', { class: 'stack-sm' },
        AQ.heading('وقّعت العقد؟'),
        h('p', { class: 'lead' }, 'جوابك يحدد وش نعرضه لك من العقد.')),
      h('div', { class: 'stack-md', role: 'group', 'aria-label': 'هل وقّعت العقد؟' }, cards));
  };
})(window.AQ);
