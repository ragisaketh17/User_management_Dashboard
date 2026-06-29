// ==========================================
// Filter Component
// ==========================================

const Filters = (() => {
  const overlay = document.getElementById('filterModal');
  const openBtn = document.getElementById('filterBtn');
  const closeBtn = document.getElementById('filterModalClose');
  const applyBtn = document.getElementById('filterApplyBtn');
  const clearBtn = document.getElementById('filterClearBtn');
  const badge = document.getElementById('filterBadge');
  const activeFiltersBar = document.getElementById('activeFilters');

  const inputs = {
    firstName: document.getElementById('filterFirstName'),
    lastName: document.getElementById('filterLastName'),
    email: document.getElementById('filterEmail'),
    department: document.getElementById('filterDepartment'),
  };

  const LABELS = {
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    department: 'Department',
  };

  let _active = {};
  let _onChange = null;

  function open() { overlay.classList.remove('hidden'); }
  function close() { overlay.classList.add('hidden'); }

  function getInputValues() {
    return Object.fromEntries(
      Object.entries(inputs).map(([k, el]) => [k, el.value.trim()])
    );
  }

  function apply() {
    const vals = getInputValues();
    _active = Object.fromEntries(Object.entries(vals).filter(([, v]) => v));
    updateBadge();
    renderChips();
    close();
    if (_onChange) _onChange(_active);
  }

  function clearAll() {
    Object.values(inputs).forEach((el) => (el.value = ''));
    _active = {};
    updateBadge();
    renderChips();
    if (_onChange) _onChange(_active);
  }

  function removeFilter(key) {
    delete _active[key];
    inputs[key].value = '';
    updateBadge();
    renderChips();
    if (_onChange) _onChange(_active);
  }

  function updateBadge() {
    const count = Object.keys(_active).length;
    badge.textContent = count;
    badge.classList.toggle('hidden', count === 0);
  }

  function renderChips() {
    const entries = Object.entries(_active);
    activeFiltersBar.classList.toggle('hidden', entries.length === 0);
    activeFiltersBar.innerHTML = entries
      .map(([key, val]) => `
        <div class="filter-chip">
          <span>${LABELS[key]}: <strong>${Helpers.escape(val)}</strong></span>
          <button class="filter-chip-remove" data-key="${key}" aria-label="Remove ${LABELS[key]} filter">×</button>
        </div>
      `)
      .join('');

    activeFiltersBar.querySelectorAll('.filter-chip-remove').forEach((btn) => {
      btn.addEventListener('click', () => removeFilter(btn.dataset.key));
    });
  }

  function filterUsers(users) {
    if (Object.keys(_active).length === 0) return users;
    return users.filter((u) => {
      return Object.entries(_active).every(([key, val]) => {
        const lv = val.toLowerCase();
        switch (key) {
          case 'firstName': return u.name.first.toLowerCase().includes(lv);
          case 'lastName': return u.name.last.toLowerCase().includes(lv);
          case 'email': return u.email.toLowerCase().includes(lv);
          case 'department': return u.company.name.toLowerCase().includes(lv);
          default: return true;
        }
      });
    });
  }

  // Sync modal inputs with current active filters when opening
  openBtn.addEventListener('click', () => {
    Object.entries(inputs).forEach(([key, el]) => (el.value = _active[key] || ''));
    open();
  });

  closeBtn.addEventListener('click', close);
  applyBtn.addEventListener('click', apply);
  clearBtn.addEventListener('click', clearAll);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) close();
  });

  return {
    filterUsers,
    onChange: (fn) => { _onChange = fn; },
    getActive: () => _active,
  };
})();
