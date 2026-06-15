const Auth = (() => {

  function updateSidebar(user) {
    document.getElementById('s-av').textContent    = user.name.charAt(0).toUpperCase();
    document.getElementById('s-uname').textContent = user.name;
    document.getElementById('s-urole').textContent = user.role;
  }

  function login() {
    const email = document.getElementById('l-email').value.trim();
    const pwd   = document.getElementById('l-pwd').value;
    const errEl = document.getElementById('login-err');

    errEl.style.display = 'none';

    if (!email || !pwd) {
      errEl.textContent   = 'Email and password are required.';
      errEl.style.display = 'block';
      return;
    }

    const user = Store.findUser(email, pwd);
    if (!user) {
      errEl.textContent   = 'Invalid email or password.';
      errEl.style.display = 'block';
      return;
    }

    Store.login(user);
    updateSidebar(user);

    document.getElementById('login-page').style.display = 'none';
    document.getElementById('app').style.display        = 'flex';

    Router.go('dashboard');
    Events.bind();
  }

  function logout() {
    Store.logout();
    document.getElementById('app').style.display        = 'none';
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('l-email').value = '';
    document.getElementById('l-pwd').value   = '';
  }

  function init() {
    document.getElementById('btn-login').addEventListener('click', login);
    document.getElementById('s-logout-btn').addEventListener('click', logout);

    document.getElementById('l-pwd').addEventListener('keydown', e => {
      if (e.key === 'Enter') login();
    });
  }

  return { init };
})();
