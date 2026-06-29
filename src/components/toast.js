// ==========================================
// Toast Notification Component
// ==========================================

const Toast = (() => {
  const container = document.getElementById('toastContainer');

  const icons = {
    success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  function show(message, type = 'info', duration = 3500) {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      ${icons[type] || icons.info}
      <span class="toast-msg">${Helpers.escape(message)}</span>
      <button class="toast-dismiss" aria-label="Dismiss">×</button>
    `;

    el.querySelector('.toast-dismiss').addEventListener('click', () => dismiss(el));
    container.appendChild(el);

    const timer = setTimeout(() => dismiss(el), duration);
    el._timer = timer;
  }

  function dismiss(el) {
    clearTimeout(el._timer);
    el.classList.add('toast-leaving');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }

  return { show, success: (msg) => show(msg, 'success'), error: (msg) => show(msg, 'error'), info: (msg) => show(msg, 'info') };
})();
