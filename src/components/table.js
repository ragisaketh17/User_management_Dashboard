// ==========================================
// Table Component
// ==========================================

const Table = (() => {
  const tbody = document.getElementById('userTableBody');
  const table = document.getElementById('userTable');
  const loadingState = document.getElementById('loadingState');
  const errorState = document.getElementById('errorState');
  const emptyState = document.getElementById('emptyState');

  let _onEdit = null;
  let _onDelete = null;

  function showState(name) {
    loadingState.classList.toggle('hidden', name !== 'loading');
    errorState.classList.toggle('hidden', name !== 'error');
    emptyState.classList.toggle('hidden', name !== 'empty');
    table.style.visibility = name === 'data' ? 'visible' : 'hidden';
  }

  function render(users, { onEdit, onDelete }) {
    _onEdit = onEdit;
    _onDelete = onDelete;

    if (!users || users.length === 0) {
      showState('empty');
      return;
    }

    showState('data');
    tbody.innerHTML = users.map((u) => renderRow(u)).join('');

    // Attach action listeners
    tbody.querySelectorAll('[data-action="edit"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        onEdit(id);
      });
    });

    tbody.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        onDelete(id);
      });
    });
  }

  function renderRow(u) {
    const firstName = Helpers.escape(u.name.first);
    const lastName = Helpers.escape(u.name.last);
    const email = Helpers.escape(u.email);
    const dept = Helpers.escape(u.company.name);
    const initials = Helpers.initials(u.name.first, u.name.last);

    return `
      <tr>
        <td><span class="user-id">#${u.id}</span></td>
        <td>
          <div class="user-name-cell">
            <div class="avatar">${initials}</div>
            <span>${firstName}</span>
          </div>
        </td>
        <td>${lastName}</td>
        <td><span class="email-cell">${email}</span></td>
        <td><span class="dept-badge">${dept}</span></td>
        <td>
          <div class="actions-cell">
            <button class="btn-icon edit" data-action="edit" data-id="${u.id}" title="Edit user" aria-label="Edit ${firstName} ${lastName}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon danger" data-action="delete" data-id="${u.id}" title="Delete user" aria-label="Delete ${firstName} ${lastName}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  function setLoading() { showState('loading'); }
  function setError() { showState('error'); }

  return { render, setLoading, setError };
})();
