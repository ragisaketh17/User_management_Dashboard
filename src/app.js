// ==========================================
// App Controller — User Management Dashboard
// ==========================================

const App = (() => {
  // ---- State ----
  let allUsers = [];       // full normalized data from API
  let localUsers = [];     // with local add/edit/delete applied
  let currentPage = 1;
  let pageSize = 10;
  let sortCol = 'id';
  let sortDir = 'asc';
  let searchQuery = '';

  // ---- DOM refs ----
  const addUserBtn = document.getElementById('addUserBtn');
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  const pageLimitSelect = document.getElementById('pageLimitSelect');
  const resultsCount = document.getElementById('resultsCount');
  const retryBtn = document.getElementById('retryBtn');
  const errorMessage = document.getElementById('errorMessage');

  // ---- Lifecycle ----
  async function init() {
    bindEvents();
    await loadUsers();
  }

  async function loadUsers() {
    Table.setLoading();
    try {
      const raw = await API.getUsers();
      allUsers = raw.map(Helpers.normalizeUser);
      localUsers = [...allUsers];
      render();
    } catch (err) {
      document.getElementById('errorState').classList.remove('hidden');
      document.getElementById('loadingState').classList.add('hidden');
      errorMessage.textContent = err.message || 'Failed to load users from the API.';
    }
  }

  // ---- Derived data pipeline ----
  function getProcessedUsers() {
    let users = [...localUsers];

    // 1. Filter
    users = Filters.filterUsers(users);

    // 2. Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      users = users.filter((u) =>
        u.name.first.toLowerCase().includes(q) ||
        u.name.last.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.company.name.toLowerCase().includes(q) ||
        String(u.id).includes(q)
      );
    }

    // 3. Sort
    users.sort((a, b) => Helpers.sortComparator(a, b, sortCol, sortDir));

    return users;
  }

  function getPageSlice(users) {
    const start = (currentPage - 1) * pageSize;
    return users.slice(start, start + pageSize);
  }

  // ---- Render ----
  function render() {
    const processed = getProcessedUsers();
    const paged = getPageSlice(processed);

    // Update results count
    resultsCount.textContent = `${processed.length} user${processed.length !== 1 ? 's' : ''}`;

    // Table
    Table.render(paged, { onEdit: openEditModal, onDelete: openDeleteModal });

    // Pagination
    Pagination.render({
      totalItems: processed.length,
      currentPage,
      pageSize,
      onPageChange: (page) => { currentPage = page; render(); },
    });

    // Sort indicators
    document.querySelectorAll('.user-table th.sortable').forEach((th) => {
      const col = th.dataset.col;
      th.classList.remove('sort-asc', 'sort-desc');
      const icon = th.querySelector('.sort-icon');
      if (col === sortCol) {
        th.classList.add(sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
        icon.textContent = sortDir === 'asc' ? '↑' : '↓';
      } else {
        icon.textContent = '↕';
      }
    });
  }

  // ---- CRUD Handlers ----
  function openAddModal() {
    UserModal.open(null, async (data) => {
      const payload = {
        name: `${data.firstName} ${data.lastName}`,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        department: data.department,
        phone: data.phone,
        username: data.username,
        company: { name: data.department },
      };
      const res = await API.createUser(payload);
      // JSONPlaceholder returns id: 11 for all creates
      const newUser = Helpers.normalizeUser({
        ...payload,
        id: res.id || Date.now(), // fallback for local uniqueness
      });
      localUsers = [newUser, ...localUsers];
      currentPage = 1;
      render();
      Toast.success(`${data.firstName} ${data.lastName} added successfully.`);
    });
  }

  function openEditModal(id) {
    const user = localUsers.find((u) => u.id === id);
    if (!user) return;

    UserModal.open(user, async (data) => {
      const payload = {
        id: user.id,
        name: `${data.firstName} ${data.lastName}`,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        department: data.department,
        phone: data.phone,
        username: data.username,
        company: { name: data.department },
      };
      await API.updateUser(user.id, payload);
      const updated = Helpers.normalizeUser(payload);
      localUsers = localUsers.map((u) => (u.id === id ? updated : u));
      render();
      Toast.success(`${data.firstName} ${data.lastName} updated successfully.`);
    });
  }

  function openDeleteModal(id) {
    const user = localUsers.find((u) => u.id === id);
    if (!user) return;
    const fullName = `${user.name.first} ${user.name.last}`;
    DeleteModal.open(fullName, async () => {
      await API.deleteUser(id);
      localUsers = localUsers.filter((u) => u.id !== id);
      // Correct page if we deleted last item on page
      const processed = getProcessedUsers();
      const maxPage = Math.max(1, Math.ceil(processed.length / pageSize));
      if (currentPage > maxPage) currentPage = maxPage;
      render();
      Toast.success(`${fullName} deleted.`);
    });
  }

  // ---- Event Bindings ----
  function bindEvents() {
    // Add user
    addUserBtn.addEventListener('click', openAddModal);

    // Search with debounce
    const debouncedSearch = Helpers.debounce((val) => {
      searchQuery = val;
      currentPage = 1;
      render();
    }, 300);

    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      searchClear.classList.toggle('hidden', !val);
      debouncedSearch(val);
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.classList.add('hidden');
      searchQuery = '';
      currentPage = 1;
      render();
    });

    // Page limit
    pageLimitSelect.addEventListener('change', (e) => {
      pageSize = parseInt(e.target.value);
      currentPage = 1;
      render();
    });

    // Sort on column header click
    document.querySelectorAll('.user-table th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const col = th.dataset.col;
        if (sortCol === col) {
          sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          sortCol = col;
          sortDir = 'asc';
        }
        currentPage = 1;
        render();
      });
    });

    // Retry on error
    retryBtn.addEventListener('click', () => {
      document.getElementById('errorState').classList.add('hidden');
      loadUsers();
    });

    // Filter changes
    Filters.onChange(() => {
      currentPage = 1;
      render();
    });
  }

  return { init };
})();

// Start the app
document.addEventListener('DOMContentLoaded', App.init);
