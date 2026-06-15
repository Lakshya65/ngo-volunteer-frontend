document.addEventListener('DOMContentLoaded', () => {

  /* sidebar nav click handlers */
  document.getElementById('nav-dashboard').addEventListener('click',  () => { Router.go('dashboard');  Events.bind(); });
  document.getElementById('nav-volunteers').addEventListener('click', () => { Router.go('volunteers'); Events.bind(); });
  document.getElementById('nav-add').addEventListener('click',        () => { Router.go('add');        Events.bind(); });
  document.getElementById('nav-reports').addEventListener('click',    () => { Router.go('reports');    Events.bind(); });

  /* patch Router.go to always call Events.bind after render */
  const _go = Router.go.bind(Router);
  Router.go = function(page, opts) {
    _go(page, opts);
    Events.bind();
  };

  /* auth */
  Auth.init();

});
