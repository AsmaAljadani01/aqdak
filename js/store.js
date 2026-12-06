/* الحالة المحفوظة في المتصفح (localStorage). الدخول شكلي في هذي المرحلة.
   لما نربط Supabase أو Lovable Cloud، تتبدل هذي الدوال فقط والشاشات تبقى مثل ما هي. */
(function (AQ) {
  const KEY = 'aqdak:v1';
  let state = { welcomeSeen: false, email: null, users: {} };

  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(state, JSON.parse(raw));
  } catch (e) { /* التخزين ممكن يكون معطّل، عادي نكمل بدونه */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* تجاهل */ }
  }

  const list = () => (state.email ? state.users[state.email] || [] : []);

  AQ.store = {
    get email() { return state.email; },
    get welcomeSeen() { return state.welcomeSeen; },
    get contracts() { return list(); },
    contract: (id) => list().find((c) => c.id === id),

    markWelcomeSeen() { state.welcomeSeen = true; save(); },

    login(email) {
      const key = email.trim().toLowerCase();
      state.email = key;
      if (!state.users[key]) state.users[key] = AQ.seedContracts();
      save();
    },
    logout() { state.email = null; save(); },
    deleteAccount() {
      if (state.email) delete state.users[state.email];
      state.email = null;
      save();
    },

    addContract(c) { list().unshift(c); save(); },
    deleteContract(id) {
      if (!state.email) return;
      state.users[state.email] = list().filter((c) => c.id !== id);
      save();
    },
    toggleAction(id, actionId) {
      const c = AQ.store.contract(id);
      if (!c) return;
      const i = c.doneActions.indexOf(actionId);
      if (i === -1) c.doneActions.push(actionId); else c.doneActions.splice(i, 1);
      save();
    },
    setAlert(id, dateId, lead) {
      const c = AQ.store.contract(id);
      if (!c) return;
      if (lead) c.alerts[dateId] = lead; else delete c.alerts[dateId];
      save();
    },
  };
})(window.AQ);
