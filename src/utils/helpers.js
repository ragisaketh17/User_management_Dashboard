// ==========================================
// Helper Utilities
// ==========================================

const Helpers = {
  // Get nested value by dot-path: 'name.first'
  get(obj, path) {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
  },

  // Debounce a function
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  // Get initials from name
  initials(firstName, lastName) {
    return `${(firstName || '')[0] || ''}${(lastName || '')[0] || ''}`.toUpperCase();
  },

  // Escape HTML to prevent XSS
  escape(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str || ''));
    return div.innerHTML;
  },

  // Sort comparator
  sortComparator(a, b, col, dir) {
    const aVal = (this.get(a, col) || '').toString().toLowerCase();
    const bVal = (this.get(b, col) || '').toString().toLowerCase();
    const aNum = parseFloat(aVal);
    const bNum = parseFloat(bVal);
    let cmp;
    if (!isNaN(aNum) && !isNaN(bNum)) {
      cmp = aNum - bNum;
    } else {
      cmp = aVal.localeCompare(bVal);
    }
    return dir === 'asc' ? cmp : -cmp;
  },

  // Map API user data to flat internal structure
  normalizeUser(user) {
    const nameParts = (user.name || '').split(' ');
    return {
      id: user.id,
      name: {
        first: user.firstName || nameParts[0] || '',
        last: user.lastName || nameParts.slice(1).join(' ') || '',
      },
      email: user.email || '',
      company: { name: user.department || user.company?.name || '' },
      phone: user.phone || '',
      username: user.username || '',
      _raw: user,
    };
  },
};
