const Router = (() => {
  let currentPage = 'dashboard';

  const pageMap = {
    dashboard: () => Pages.dashboard(),
    volunteers: () => Pages.volunteers(),
    add:        () => Pages.form(null),
    edit:       () => Pages.form(Store.getVolunteer(Store.editId)),
    view:       () => Pages.view(Store.getVolunteer(Store.viewId)),
    reports:    () => Pages.reports(),
  };

  function setActiveNav(page) {
    document.querySelectorAll('.s-nav a').forEach(a => a.classList.remove('active'));
    const key = ['view', 'edit'].includes(page) ? 'volunteers' : page;
    const el = document.getElementById(`nav-${key}`);
    if (el) el.classList.add('active');
  }

  function go(page, opts = {}) {
    currentPage = page;
    if (opts.id !== undefined) {
      if (page === 'view') Store.setViewId(opts.id);
      if (page === 'edit') Store.setEditId(opts.id);
    }
    setActiveNav(page);
    render();
  }

  function render() {
    const c = document.getElementById('content');
    const fn = pageMap[currentPage];
    if (fn) c.innerHTML = fn();
  }

  function getCurrent() { return currentPage; }

  return { go, render, getCurrent };
})();
