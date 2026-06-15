const Pages = (() => {

  /* ── helpers ── */
  function roleOptions(selectedId) {
    return Store.roles.map(r =>
      `<option value="${r.id}" ${r.id == selectedId ? 'selected' : ''}>${r.name}</option>`
    ).join('');
  }

  function deleteModal() {
    const v = Store.getVolunteer(Store.deleteId);
    if (!v) return '';
    return `
      <div class="modal-overlay" id="delete-overlay">
        <div class="modal">
          <h3>Delete volunteer?</h3>
          <p>This will permanently remove <strong>${v.name}</strong> and cannot be undone.</p>
          <div class="modal-actions">
            <button class="btn btn-outline" id="cancel-delete">Cancel</button>
            <button class="btn btn-danger"  id="confirm-delete">Delete</button>
          </div>
        </div>
      </div>`;
  }

  /* ── dashboard ── */
  function dashboard() {
    const vs = Store.volunteers;
    const total    = vs.length;
    const active   = vs.filter(v => v.status === 'active').length;
    const pending  = vs.filter(v => v.status === 'pending').length;
    const inactive = vs.filter(v => v.status === 'inactive').length;
    const pct = total > 0 ? Math.round(active / total * 100) : 0;

    const recent = [...vs].sort((a, b) => b.id - a.id).slice(0, 5);
    const logs   = Store.logs.slice(0, 8);

    return `
<div class="page-head">
  <h2>Dashboard</h2>
  <button class="btn btn-primary" id="btn-add-vol">+ Add volunteer</button>
</div>

<div class="stats-grid">
  <div class="stat-card">
    <div class="stat-label">Total volunteers</div>
    <div class="stat-val">${total}</div>
    <div class="stat-sub">All time</div>
  </div>
  <div class="stat-card s-active">
    <div class="stat-label">Active</div>
    <div class="stat-val">${active}</div>
    <div class="stat-sub">${pct}% of total</div>
  </div>
  <div class="stat-card s-pending">
    <div class="stat-label">Pending</div>
    <div class="stat-val">${pending}</div>
    <div class="stat-sub">Awaiting approval</div>
  </div>
  <div class="stat-card s-inactive">
    <div class="stat-label">Inactive</div>
    <div class="stat-val">${inactive}</div>
    <div class="stat-sub">Not currently active</div>
  </div>
</div>

<div class="two-col">
  <div class="card">
    <div class="card-head">
      <h3>Recently added</h3>
      <span class="link-sm" id="link-all-vols">View all →</span>
    </div>
    ${recent.length === 0
      ? '<div class="empty">No volunteers yet.</div>'
      : `<table class="dt">
          <thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            ${recent.map(v => `
              <tr>
                <td><a class="vol-link" data-id="${v.id}">${v.name}</a></td>
                <td>${Store.roleName(v.role_id)}</td>
                <td><span class="badge b-${v.status}">${v.status}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`}
  </div>

  <div class="card">
    <div class="card-head"><h3>Activity log</h3></div>
    ${logs.length === 0
      ? '<div class="empty">No activity yet.</div>'
      : `<ul class="act-list">
          ${logs.map(l => `
            <li>
              <span class="act-tag act-${l.action.toLowerCase()}">${l.action}</span>
              <span class="act-detail">${l.detail}</span>
              <span class="act-time">${Utils.fmtTs(l.ts)}</span>
            </li>`).join('')}
        </ul>`}
  </div>
</div>`;
  }

  /* ── volunteer list ── */
  function volunteers() {
    const { search, status, role } = Store.filters;
    const vs = Store.getVolunteersFiltered();

    return `
<div class="page-head">
  <h2>Volunteers</h2>
  <button class="btn btn-primary" id="btn-add-vol">+ Add volunteer</button>
</div>

<div class="filters">
  <input type="text" id="f-search" placeholder="Search name, email, phone…" value="${search}" />
  <select id="f-status">
    <option value="">All statuses</option>
    <option value="active"   ${status === 'active'   ? 'selected' : ''}>Active</option>
    <option value="pending"  ${status === 'pending'  ? 'selected' : ''}>Pending</option>
    <option value="inactive" ${status === 'inactive' ? 'selected' : ''}>Inactive</option>
  </select>
  <select id="f-role">
    <option value="">All roles</option>
    ${Store.roles.map(r => `<option value="${r.id}" ${role == r.id ? 'selected' : ''}>${r.name}</option>`).join('')}
  </select>
  ${(search || status || role)
    ? '<button class="btn btn-ghost" id="btn-clear-filters">Clear</button>'
    : ''}
</div>

<div class="card">
  ${vs.length === 0
    ? '<div class="empty">No volunteers found. <a id="link-add-empty" style="cursor:pointer">Add one?</a></div>'
    : `<table class="dt">
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Phone</th>
            <th>Role</th><th>Status</th><th>Joined</th><th></th>
          </tr>
        </thead>
        <tbody>
          ${vs.map(v => `
            <tr>
              <td><a class="vol-link" data-id="${v.id}" style="font-weight:500">${Utils.highlight(v.name, search)}</a></td>
              <td style="color:var(--muted)">${Utils.highlight(v.email, search)}</td>
              <td style="color:var(--muted)">${Utils.highlight(v.phone || '—', search)}</td>
              <td>${Store.roleName(v.role_id)}</td>
              <td><span class="badge b-${v.status}">${v.status}</span></td>
              <td style="color:var(--muted)">${Utils.fmtDate(v.joined)}</td>
              <td style="white-space:nowrap">
                <button class="btn btn-xs btn-outline edit-btn" data-id="${v.id}">Edit</button>
                <button class="btn btn-xs btn-danger  del-btn"  data-id="${v.id}" style="margin-left:4px">Delete</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      <div class="tfoot">Showing ${vs.length} volunteer${vs.length !== 1 ? 's' : ''}</div>`}
</div>

${Store.deleteId ? deleteModal() : ''}`;
  }

  /* ── add / edit form ── */
  function form(v) {
    const isEdit = !!v;
    return `
<div class="page-head">
  <h2>${isEdit ? 'Edit volunteer' : 'Add volunteer'}</h2>
  <button class="btn btn-ghost" id="btn-back">← Back</button>
</div>

<div class="card card-body">
  <div id="form-alert" class="alert alert-err" style="display:none"></div>

  <div class="form-row">
    <div class="form-group">
      <label for="f-name">Full name <span class="req">*</span></label>
      <input type="text"  id="f-name"  value="${v ? v.name : ''}"         placeholder="Priya Sharma" />
    </div>
    <div class="form-group">
      <label for="f-email">Email address <span class="req">*</span></label>
      <input type="email" id="f-email" value="${v ? v.email : ''}"        placeholder="priya@example.com" />
    </div>
  </div>

  <div class="form-row">
    <div class="form-group">
      <label for="f-phone">Phone number</label>
      <input type="tel"  id="f-phone"  value="${v ? (v.phone  || '') : ''}" placeholder="9876543210" />
    </div>
    <div class="form-group">
      <label for="f-joined">Joined date</label>
      <input type="date" id="f-joined" value="${v ? (v.joined || '') : ''}" />
    </div>
  </div>

  <div class="form-row">
    <div class="form-group">
      <label for="f-role">Role</label>
      <select id="f-role">
        <option value="">Select role</option>
        ${roleOptions(v ? v.role_id : null)}
      </select>
    </div>
    <div class="form-group">
      <label for="f-status">Status</label>
      <select id="f-status">
        <option value="pending"  ${!v || v.status === 'pending'  ? 'selected' : ''}>Pending</option>
        <option value="active"   ${v && v.status === 'active'   ? 'selected' : ''}>Active</option>
        <option value="inactive" ${v && v.status === 'inactive' ? 'selected' : ''}>Inactive</option>
      </select>
    </div>
  </div>

  <div class="form-group">
    <label for="f-skills">Skills</label>
    <input type="text" id="f-skills" value="${v ? (v.skills  || '') : ''}" placeholder="Teaching, Communication, Driving…" />
  </div>

  <div class="form-group">
    <label for="f-address">Address</label>
    <textarea id="f-address" rows="2" placeholder="City, State">${v ? (v.address || '') : ''}</textarea>
  </div>

  <div class="form-actions">
    <button class="btn btn-primary" id="btn-save" data-id="${v ? v.id : ''}">
      ${isEdit ? 'Save changes' : 'Add volunteer'}
    </button>
    <button class="btn btn-ghost" id="btn-back-2">Cancel</button>
  </div>
</div>`;
  }

  /* ── volunteer detail view ── */
  function view(v) {
    if (!v) {
      return `<div class="empty">Volunteer not found.
        <a id="link-back-vols" style="cursor:pointer">Back to list</a>
      </div>`;
    }
    const vlogs = Store.getLogsForVolunteer(v.id).slice(0, 10);

    return `
<div class="page-head">
  <h2>${v.name}</h2>
  <div class="head-actions">
    <button class="btn btn-outline" id="btn-edit-vol" data-id="${v.id}">Edit</button>
    <button class="btn btn-danger"  id="btn-del-vol"  data-id="${v.id}">Delete</button>
    <button class="btn btn-ghost"   id="btn-back">← Back</button>
  </div>
</div>

<div class="two-col">
  <div class="card">
    <div class="prof-head">
      <div class="prof-av">${v.name.charAt(0).toUpperCase()}</div>
      <div>
        <h3>${v.name}</h3>
        <span class="badge b-${v.status}">${v.status}</span>
      </div>
    </div>
    <dl class="dl">
      <dt>Email</dt>  <dd><a href="mailto:${v.email}">${v.email}</a></dd>
      <dt>Phone</dt>  <dd>${v.phone   || '—'}</dd>
      <dt>Role</dt>   <dd>${Store.roleName(v.role_id)}</dd>
      <dt>Skills</dt> <dd>${v.skills  || '—'}</dd>
      <dt>Joined</dt> <dd>${Utils.fmtDate(v.joined)}</dd>
      <dt>Address</dt><dd>${v.address || '—'}</dd>
    </dl>
  </div>

  <div class="card">
    <div class="card-head"><h3>Activity history</h3></div>
    ${vlogs.length === 0
      ? '<div class="empty">No activity recorded.</div>'
      : `<ul class="act-list">
          ${vlogs.map(l => `
            <li>
              <span class="act-tag act-${l.action.toLowerCase()}">${l.action}</span>
              <span class="act-detail">${l.detail}</span>
              <span class="act-time">${Utils.fmtTs(l.ts)}</span>
            </li>`).join('')}
        </ul>`}
  </div>
</div>

${Store.deleteId ? deleteModal() : ''}`;
  }

  /* ── reports ── */
  function reports() {
    const byRole   = Store.getStatsByRole();
    const byStatus = Store.getStatsByStatus();
    const byMonth  = Store.getStatsByMonth();
    const maxR = Math.max(...byRole.map(r => r.count), 1);
    const maxM = Math.max(...byMonth.map(([, c]) => c), 1);

    return `
<div class="page-head"><h2>Reports</h2></div>

<div class="two-col" style="margin-bottom:1rem">
  <div class="card">
    <div class="card-head"><h3>By role</h3></div>
    ${byRole.every(r => r.count === 0)
      ? '<div class="empty">No data yet.</div>'
      : `<table class="dt">
          <thead><tr><th>Role</th><th>Count</th><th style="width:120px"></th></tr></thead>
          <tbody>
            ${byRole.map(r => `
              <tr>
                <td>${r.name}</td>
                <td><strong>${r.count}</strong></td>
                <td>
                  <div class="bar-bg">
                    <div class="bar-fill" style="width:${Math.round(r.count / maxR * 100)}%"></div>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`}
  </div>

  <div class="card">
    <div class="card-head"><h3>By status</h3></div>
    <table class="dt">
      <thead><tr><th>Status</th><th>Count</th></tr></thead>
      <tbody>
        ${byStatus.map(s => `
          <tr>
            <td><span class="badge b-${s.status}">${s.status}</span></td>
            <td><strong>${s.count}</strong></td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

<div class="card">
  <div class="card-head"><h3>Monthly registrations</h3></div>
  ${byMonth.length === 0
    ? '<div class="empty">No data yet.</div>'
    : `<table class="dt">
        <thead><tr><th>Month</th><th>Volunteers</th><th style="width:200px"></th></tr></thead>
        <tbody>
          ${byMonth.map(([m, c]) => `
            <tr>
              <td>${m}</td>
              <td><strong>${c}</strong></td>
              <td>
                <div class="bar-bg">
                  <div class="bar-fill bt" style="width:${Math.round(c / maxM * 100)}%"></div>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`}
</div>`;
  }

  return { dashboard, volunteers, form, view, reports };
})();
