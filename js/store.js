const USERS = [
  { id: 1, name: 'Admin',      email: 'admin@ngo.org',  password: 'Admin@123', role: 'admin' },
  { id: 2, name: 'Staff User', email: 'staff@ngo.org',  password: 'Staff@123', role: 'staff' },
];

const ROLES = [
  { id: 1, name: 'Field Worker' },
  { id: 2, name: 'Coordinator'  },
  { id: 3, name: 'Data Entry'   },
  { id: 4, name: 'Fundraiser'   },
  { id: 5, name: 'Trainer'      },
];

const VOLUNTEERS_SEED = [
  { id: 1, name: 'Priya Sharma',  email: 'priya@example.com',  phone: '9876543210', skills: 'Teaching, Communication',        role_id: 1, status: 'active',   joined: '2024-01-15', address: 'Jaipur, Rajasthan' },
  { id: 2, name: 'Rahul Mehta',   email: 'rahul@example.com',  phone: '9876543211', skills: 'Logistics, Driving',             role_id: 2, status: 'active',   joined: '2024-02-20', address: 'Delhi' },
  { id: 3, name: 'Anjali Singh',  email: 'anjali@example.com', phone: '9876543212', skills: 'Data Entry, MS Office',          role_id: 3, status: 'active',   joined: '2024-03-10', address: 'Mumbai' },
  { id: 4, name: 'Vikram Patel',  email: 'vikram@example.com', phone: '9876543213', skills: 'Fundraising, Public Speaking',   role_id: 4, status: 'inactive', joined: '2024-04-05', address: 'Ahmedabad' },
  { id: 5, name: 'Neha Verma',    email: 'neha@example.com',   phone: '9876543214', skills: 'Training, Leadership',           role_id: 5, status: 'pending',  joined: '2024-09-01', address: 'Pune' },
];

const Store = (() => {
  let volunteers = JSON.parse(localStorage.getItem('vh_vols') || 'null')
    || JSON.parse(JSON.stringify(VOLUNTEERS_SEED));

  let logs    = JSON.parse(localStorage.getItem('vh_logs')   || '[]');
  let nextId  = JSON.parse(localStorage.getItem('vh_nextId') || '6');
  let session = null;
  let filters = { search: '', status: '', role: '' };
  let deleteId = null;
  let editId   = null;
  let viewId   = null;

  function persist() {
    localStorage.setItem('vh_vols',   JSON.stringify(volunteers));
    localStorage.setItem('vh_logs',   JSON.stringify(logs.slice(0, 100)));
    localStorage.setItem('vh_nextId', JSON.stringify(nextId));
  }

  function addLog(action, detail, volId = null) {
    logs.unshift({
      action, detail, volId,
      user: session ? session.name : 'System',
      ts: new Date().toISOString(),
    });
    persist();
  }

  return {
    get volunteers() { return volunteers; },
    get logs()       { return logs; },
    get roles()      { return ROLES; },
    get session()    { return session; },
    get filters()    { return filters; },
    get deleteId()   { return deleteId; },
    get editId()     { return editId; },
    get viewId()     { return viewId; },

    login(user)  { session = user; addLog('LOGIN', `${user.name} signed in`); },
    logout()     { session = null; },

    setFilters(f) { filters = { ...filters, ...f }; },
    clearFilters() { filters = { search: '', status: '', role: '' }; },

    setDeleteId(id) { deleteId = id; },
    setEditId(id)   { editId = id; },
    setViewId(id)   { viewId = id; },

    findUser(email, password) {
      return USERS.find(u => u.email === email && u.password === password) || null;
    },

    getVolunteer(id) {
      return volunteers.find(v => v.id === id) || null;
    },

    getVolunteersFiltered() {
      const { search, status, role } = filters;
      let vs = [...volunteers];
      if (search) {
        const q = search.toLowerCase();
        vs = vs.filter(v => [v.name, v.email, v.phone || ''].join(' ').toLowerCase().includes(q));
      }
      if (status) vs = vs.filter(v => v.status === status);
      if (role)   vs = vs.filter(v => v.role_id == role);
      return vs;
    },

    addVolunteer(data) {
      const v = { ...data, id: nextId++ };
      volunteers.push(v);
      addLog('CREATE', `Added volunteer: ${v.name}`, v.id);
      persist();
      return v;
    },

    updateVolunteer(id, data) {
      const idx = volunteers.findIndex(v => v.id === id);
      if (idx === -1) return null;
      volunteers[idx] = { ...volunteers[idx], ...data };
      addLog('UPDATE', `Updated volunteer: ${volunteers[idx].name}`, id);
      persist();
      return volunteers[idx];
    },

    deleteVolunteer(id) {
      const v = volunteers.find(v => v.id === id);
      volunteers = volunteers.filter(v => v.id !== id);
      addLog('DELETE', `Deleted volunteer: ${v ? v.name : id}`);
      persist();
      return v;
    },

    emailExists(email, excludeId = null) {
      return volunteers.some(v => v.email.toLowerCase() === email.toLowerCase() && v.id !== excludeId);
    },

    getLogsForVolunteer(id) {
      return logs.filter(l => l.volId === id);
    },

    getStatsByRole() {
      return ROLES.map(r => ({
        name: r.name,
        count: volunteers.filter(v => v.role_id == r.id).length,
      })).sort((a, b) => b.count - a.count);
    },

    getStatsByStatus() {
      return ['active', 'pending', 'inactive'].map(s => ({
        status: s,
        count: volunteers.filter(v => v.status === s).length,
      }));
    },

    getStatsByMonth() {
      const map = {};
      volunteers.forEach(v => {
        if (v.joined) {
          const m = v.joined.slice(0, 7);
          map[m] = (map[m] || 0) + 1;
        }
      });
      return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);
    },

    roleName(rid) {
      return (ROLES.find(r => r.id == rid) || { name: '—' }).name;
    },
  };
})();
