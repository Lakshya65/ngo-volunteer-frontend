const Events = (() => {

  /* ── save volunteer form ── */
  function saveForm(id) {
    const name   = document.getElementById('f-name')?.value.trim();
    const email  = document.getElementById('f-email')?.value.trim();
    const phone  = document.getElementById('f-phone')?.value.trim() || null;
    const joined = document.getElementById('f-joined')?.value || null;
    const roleId = document.getElementById('f-role')?.value || null;
    const status = document.getElementById('f-status')?.value || 'pending';
    const skills = document.getElementById('f-skills')?.value.trim() || null;
    const address = document.getElementById('f-address')?.value.trim() || null;

    Utils.clearFieldErrors(['f-name', 'f-email']);
    const alertEl = document.getElementById('form-alert');
    if (alertEl) alertEl.style.display = 'none';

    let valid = true;
    if (!name) {
      Utils.showFieldError('f-name', 'Name is required.');
      valid = false;
    }
    if (!email) {
      Utils.showFieldError('f-email', 'Email is required.');
      valid = false;
    }
    if (!valid) return;

    if (Store.emailExists(email, id || null)) {
      Utils.showFieldError('f-email', 'A volunteer with this email already exists.');
      return;
    }

    const data = { name, email, phone, joined, role_id: roleId ? +roleId : null, status, skills, address };

    if (id) {
      Store.updateVolunteer(id, data);
      Utils.showToast(`Volunteer "${name}" updated.`, 'ok');
      Router.go('view', { id });
    } else {
      const v = Store.addVolunteer(data);
      Utils.showToast(`Volunteer "${name}" added.`, 'ok');
      Router.go('volunteers');
    }
  }

  /* ── confirm delete ── */
  function confirmDelete(id) {
    Store.setDeleteId(id);
    Router.render();
    bindDeleteModal();
  }

  function bindDeleteModal() {
    document.getElementById('cancel-delete')?.addEventListener('click', () => {
      Store.setDeleteId(null);
      Router.render();
    });
    document.getElementById('confirm-delete')?.addEventListener('click', () => {
      const v = Store.deleteVolunteer(Store.deleteId);
      Store.setDeleteId(null);
      Utils.showToast(`Volunteer "${v?.name}" deleted.`, 'ok');
      Router.go('volunteers');
    });
    document.getElementById('delete-overlay')?.addEventListener('click', e => {
      if (e.target.id === 'delete-overlay') {
        Store.setDeleteId(null);
        Router.render();
      }
    });
  }

  /* ── bind events after each render ── */
  function bind() {
    const content = document.getElementById('content');

    /* navigation helpers */
    content.querySelector('#btn-add-vol')?.addEventListener('click', () => Router.go('add'));
    content.querySelector('#btn-back')?.addEventListener('click',    () => Router.go('volunteers'));
    content.querySelector('#btn-back-2')?.addEventListener('click',  () => Router.go('volunteers'));
    content.querySelector('#link-all-vols')?.addEventListener('click', () => Router.go('volunteers'));
    content.querySelector('#link-back-vols')?.addEventListener('click', () => Router.go('volunteers'));
    content.querySelector('#link-add-empty')?.addEventListener('click', () => Router.go('add'));

    /* volunteer links */
    content.querySelectorAll('.vol-link').forEach(a => {
      a.style.cursor = 'pointer';
      a.addEventListener('click', () => Router.go('view', { id: +a.dataset.id }));
    });

    /* edit buttons */
    content.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => Router.go('edit', { id: +btn.dataset.id }));
    });
    content.querySelector('#btn-edit-vol')?.addEventListener('click', e => {
      Router.go('edit', { id: +e.currentTarget.dataset.id });
    });

    /* delete buttons */
    content.querySelectorAll('.del-btn').forEach(btn => {
      btn.addEventListener('click', () => confirmDelete(+btn.dataset.id));
    });
    content.querySelector('#btn-del-vol')?.addEventListener('click', e => {
      confirmDelete(+e.currentTarget.dataset.id);
    });

    /* existing delete modal (if present) */
    if (Store.deleteId) bindDeleteModal();

    /* save form */
    content.querySelector('#btn-save')?.addEventListener('click', e => {
      const rawId = e.currentTarget.dataset.id;
      saveForm(rawId ? +rawId : null);
    });

    /* filters */
    const fsearch = content.querySelector('#f-search');
    const fstatus = content.querySelector('#f-status');
    const frole   = content.querySelector('#f-role');

    fsearch?.addEventListener('input', e => {
      Store.setFilters({ search: e.target.value });
      Router.render();
      bind();
    });
    fstatus?.addEventListener('change', e => {
      Store.setFilters({ status: e.target.value });
      Router.render();
      bind();
    });
    frole?.addEventListener('change', e => {
      Store.setFilters({ role: e.target.value });
      Router.render();
      bind();
    });
    content.querySelector('#btn-clear-filters')?.addEventListener('click', () => {
      Store.clearFilters();
      Router.render();
      bind();
    });
  }

  return { bind };
})();
