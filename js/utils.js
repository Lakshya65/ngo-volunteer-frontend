const Utils = (() => {
  function fmtDate(d) {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', {
        year: 'numeric', month: 'short', day: 'numeric',
      });
    } catch { return d; }
  }

  function fmtTs(ts) {
    if (!ts) return '';
    try {
      return new Date(ts).toLocaleString('en-IN');
    } catch { return ts; }
  }

  function highlight(text, query) {
    if (!query || !text) return text || '—';
    const i = text.toLowerCase().indexOf(query.toLowerCase());
    if (i < 0) return text;
    return (
      text.slice(0, i) +
      `<mark class="hi">${text.slice(i, i + query.length)}</mark>` +
      text.slice(i + query.length)
    );
  }

  function showToast(msg, type = 'ok') {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = `show ${type}`;
    clearTimeout(t._tid);
    t._tid = setTimeout(() => { t.className = type; }, 3500);
  }

  function showFieldError(inputId, msg) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.style.borderColor = 'var(--red)';
    let err = el.parentNode.querySelector('.field-err');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field-err';
      err.style.cssText = 'color:var(--red);font-size:12px;margin-top:2px';
      el.parentNode.appendChild(err);
    }
    err.textContent = msg;
  }

  function clearFieldErrors(ids) {
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.borderColor = '';
      const err = el.parentNode.querySelector('.field-err');
      if (err) err.remove();
    });
  }

  return { fmtDate, fmtTs, highlight, showToast, showFieldError, clearFieldErrors };
})();
